import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class TeamRecommenderAgent(BaseAgent):
    name = "Team Recommender"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            target_countries = context.get('target_countries', ['Global'])
            countries_str = ", ".join(target_countries)

            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Plan a hiring strategy based on the idea and research summary.

IDEA: {idea}
RESEARCH SUMMARY: {json.dumps(research_summary)}
TARGET MARKETS: {countries_str}

Return a JSON object with EXACTLY this structure:
{{
  "roles": [
    {{
      "title": "<string role title>",
      "salary_range": "<string — use local market rates for {countries_str}, e.g. ₹60k-₹90k/mo for India or $6k-$10k/mo for USA>",
      "timeframe": "<string e.g., Month 2>",
      "department": "<string e.g., Engineering>",
      "description": "<short description>"
    }}
  ],
  "first_hire": "<string title>"
}}


GUARDRAIL:
- student stage: recommend 1-2 co-founders only. No paid hires in 
  month 1. First paid hire (part-time contractor) at month 3 earliest.
  Salary ranges: co-founder equity only, contractor $500–$2,000/month.
- early_startup stage: first 3-5 hires only. No C-suite titles yet.
- CRITICAL: salary_range MUST reflect actual local compensation for {countries_str}.
  - India / SE Asia: engineer ₹50k–₹1.5L/month (~$600–$1,800). Use INR for India.
  - USA / Canada: engineer $6,000–$15,000/month. Use USD.
  - UK / EU: engineer £3,000–£8,000/month. Use GBP/EUR.
  - UAE / Singapore: engineer $3,000–$10,000/month. Use USD.
  Do NOT use US salary ranges for non-US markets.
"""
            data = await self._call_gemini(prompt, temperature=0.3)
            summary = f"Identified {len(data.get('roles', []))} roles | First Hire: {data.get('first_hire', 'Unknown')}"
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
