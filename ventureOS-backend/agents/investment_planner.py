import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class InvestmentPlannerAgent(BaseAgent):
    name = "Investment Planner"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Plan an investment strategy based on the idea and research summary.

IDEA: {idea}
RESEARCH SUMMARY: {json.dumps(research_summary)}

Return a JSON object with EXACTLY this structure:
{{
  "recommended_funding_stage": "<string>",
  "target_valuation": <float>,
  "key_investor_types": ["<type1>", "<type2>"]
}}


GUARDRAIL: Total budget passed in is the REAL budget. 
Never suggest spending more than what is provided.
- student stage: prioritize Product (50%), Marketing (20%), 
  Tools (20%), Legal (10%). No office, no PR agencies.
- early_startup stage: Product (40%), Team (25%), 
  Marketing (20%), Legal (10%), Ops (5%).
"""
            data = await self._call_gemini(prompt, temperature=0.3)
            summary = f"Stage: {data.get('recommended_funding_stage', 'Unknown')} | Target Valuation: ${data.get('target_valuation', 0)}M"
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
