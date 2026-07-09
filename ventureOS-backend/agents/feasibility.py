import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class FeasibilityAgent(BaseAgent):
    name = "Feasibility Analyst"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            target_countries = context.get('target_countries', ['Global'])
            countries_str = ", ".join(target_countries)
            
            # Fetch real-world technical feasibility metrics (geo-scoped)
            search_query = f"technical feasibility, tech stack, development timeline, technical challenges for {idea} in {countries_str}"
            search_results = await self._web_search(search_query)

            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Analyze the technical feasibility based on the research summary and REAL web search results.

IDEA: {idea}
TARGET MARKETS: {countries_str}
WEB SEARCH RESULTS: {json.dumps(search_results)}
RESEARCH SUMMARY: {json.dumps(research_summary)}

Return a JSON object with EXACTLY this structure:
{{
  "feasibility_score": <integer 1-100>,
  "risk_level": "<Low|Medium|High> — derived from the feasibility score and technical challenges: Low if score >= 70, Medium if 40-69, High if < 40",
  "recommended_stack": ["<tech1>", "<tech2>", "<tech3>"],
  "development_timeline_months": <integer>,
  "estimated_cost_usd": <float>,
  "tech_complexity": "<Simple|Moderate|Complex>",
  "key_challenges": [
    "<Specific technical or execution challenge grounded in the web search results>",
    "<Another challenge>",
    "<A third challenge>"
  ]
}}

GUARDRAIL:
- student stage: build cost $0–$5,000. Use free tiers of everything.
  Tech stack must prioritize free/cheap: Vercel, Supabase, Railway.
  Timeline: 4–8 weeks for MVP. risk_level for students is rarely Low unless the idea is very simple.
- early_startup stage: build cost $5,000–$50,000. 
  Timeline: 6–14 weeks for MVP.
- Base key_challenges and risk_level on REAL findings from the web search results — do not invent generic risks.
- risk_level MUST match feasibility_score: if score >= 70, risk_level = "Low"; if 40-69 = "Medium"; if < 40 = "High".
- Include country-specific challenges for {countries_str}: e.g., payment gateway availability,
  internet penetration, local regulation, data localisation laws, cloud region availability.
"""
            data = await self._call_gemini(prompt, temperature=0.3)
            risk_level = data.get('risk_level', 'Medium')
            summary = (
                f"Feasibility Score: {data.get('feasibility_score', 0)}/100 | "
                f"Risk: {risk_level} | "
                f"Timeline: {data.get('development_timeline_months', 0)} months | "
                f"Complexity: {data.get('tech_complexity', 'Unknown')}"
            )
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
