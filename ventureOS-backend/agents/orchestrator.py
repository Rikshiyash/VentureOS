import asyncio
from typing import Callable
from agents.base_agent import BaseAgent
from agents.research_agent import ResearchAgent
from agents.market_analysis import MarketAnalysisAgent
from agents.feasibility import FeasibilityAgent
from agents.risk_agent import RiskAgent
from agents.synthesizer_agent import SynthesizerAgent

from agents.pitch_coach import PitchCoachAgent
from agents.investment_planner import InvestmentPlannerAgent
from agents.team_recommender import TeamRecommenderAgent
from agents.priority_ranker import PriorityRankerAgent
from agents.burn_rate import BurnRateAgent
from agents.mvp_planner import MVPPlannerAgent
from agents.roadmap_90day_agent import Roadmap90DayAgent

from schemas.request import AnalysisRequest
from schemas.response import AgentResult, AnalysisResponse


class AgentOrchestrator:
    def __init__(self):
        # Core pipeline agents
        self.research_agent = ResearchAgent()
        self.market_agent = MarketAnalysisAgent()
        self.feasibility_agent = FeasibilityAgent()
        self.risk_agent = RiskAgent()
        self.synthesizer_agent = SynthesizerAgent()
        
        self.core_agents = [
            self.research_agent, 
            self.market_agent, 
            self.feasibility_agent, 
            self.risk_agent, 
            self.synthesizer_agent
        ]
        self.total_core_agents = len(self.core_agents)

        # On-Demand agents
        self.on_demand_agents: dict[str, BaseAgent] = {
            "pitch_coach": PitchCoachAgent(),
            "investment_planner": InvestmentPlannerAgent(),
            "team_recommender": TeamRecommenderAgent(),
            "priority_ranker": PriorityRankerAgent(),
            "burn_rate": BurnRateAgent(),
            "mvp_planner": MVPPlannerAgent(),
            "roadmap_90day": Roadmap90DayAgent(),
        }

    async def run_all(self, request: AnalysisRequest, progress_callback: Callable) -> AnalysisResponse:
        """
        Run core agents in a batched DAG to prevent TPM limits and share context.
        """
        ctx = {
            "startup_type": request.startup_type,
            "budget": request.budget,
            "founder_stage": request.founder_stage,
            "uploaded_content": request.uploaded_doc_content,
            "target_countries": request.target_countries or ["Global"],
        }

        results: dict[str, AgentResult] = {}
        completed = 0

        async def _run_and_report(agent: BaseAgent):
            nonlocal completed
            try:
                result = await agent.run(request.idea, ctx)
                results[agent.name] = result
            except Exception as e:
                error_result = AgentResult(agent_name=agent.name, status="error", summary=str(e), elapsed_ms=0)
                results[agent.name] = error_result
            finally:
                completed += 1
                progress = round(completed / self.total_core_agents, 2)
                await progress_callback(agent.name, results[agent.name], progress)

        # BATCH 1: Research
        await _run_and_report(self.research_agent)
        
        # Inject research summary into context for downstream agents
        if results[self.research_agent.name].status == "done":
            ctx["research_summary"] = results[self.research_agent.name].data

        # BATCH 2: Market & Feasibility (parallel, max 2)
        await asyncio.gather(
            _run_and_report(self.market_agent),
            _run_and_report(self.feasibility_agent)
        )

        # BATCH 3: Risk
        await _run_and_report(self.risk_agent)

        # Inject all core results into context for Synthesizer
        ctx["core_results"] = {
            "market": results[self.market_agent.name].data if self.market_agent.name in results else None,
            "feasibility": results[self.feasibility_agent.name].data if self.feasibility_agent.name in results else None,
            "risk": results[self.risk_agent.name].data if self.risk_agent.name in results else None
        }

        # BATCH 4: Synthesizer
        await _run_and_report(self.synthesizer_agent)
        
        return self._assemble_response(request, results)

    async def execute_on_demand(self, agent_id: str, idea: str, context: dict) -> AgentResult:
        """Execute a single agent on-demand using saved session context."""
        agent = self.on_demand_agents.get(agent_id)
        if not agent:
            return AgentResult(agent_name=agent_id, status="error", summary="Agent not found", elapsed_ms=0)
        
        return await agent.run(idea, context)

    def _assemble_response(self, request: AnalysisRequest, results: dict[str, AgentResult]) -> AnalysisResponse:
        """Merge all core agent outputs into one unified AnalysisResponse"""
        session_id = request.session_id or "session_orchestrated"

        return AnalysisResponse(
            session_id=session_id,
            idea=request.idea,
            startup_type=request.startup_type,
            budget=request.budget,
            research=results.get("Research Agent").data if "Research Agent" in results else None,
            market_data=results.get("Market Analysis Agent").data if "Market Analysis Agent" in results else None,
            feasibility=results.get("Feasibility Analyst").data if "Feasibility Analyst" in results else None,
            risks=results.get("Risk Agent").data if "Risk Agent" in results else None,
            synthesis=results.get("Synthesizer Agent").data if "Synthesizer Agent" in results else None,
        )
