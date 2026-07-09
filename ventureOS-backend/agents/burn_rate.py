import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class BurnRateAgent(BaseAgent):
    name = "Burn Rate Agent"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            target_countries = context.get('target_countries', ['Global'])
            countries_str = ", ".join(target_countries)

            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Plan a financial burn rate model based on the idea and research summary.

IDEA: {idea}
RESEARCH SUMMARY: {json.dumps(research_summary)}
BUDGET: ${context.get('budget', 100000):,.0f}
TARGET MARKETS: {countries_str}

Return a JSON object with EXACTLY this structure:
{{
  "runway_months": <integer>,
  "monthly_burn": <float>,
  "break_even_estimate": <integer>,
  "allocations": [
    {{
      "category": "<string (e.g., Engineering & Product, Marketing & GTM, Operations, Legal, Buffer)>",
      "percentage": <integer (must sum to 100)>
    }}
  ],
  "rationale": "<string (1-2 sentences explaining the rationale behind this allocation based on the specific idea and target market costs)>"
}}


GUARDRAIL: 
- student stage: monthly burn $300–$3,000. Runway minimum 12 months.
- early_startup stage: monthly burn $3,000–$40,000. Runway 8–18 months.
Break down costs realistically: hosting ($20–$200), 
tools/SaaS ($100–$500), marketing ($200–$2,000), 
contractor help ($500–$5,000). No office rent unless asked.
- CRITICAL: Salary and contractor costs MUST reflect local market rates for {countries_str}.
  India/SE Asia salaries are typically 3-5x lower than US/EU.
  Example: an engineer in India costs $800–$2,500/month; in the USA costs $6,000–$15,000/month.
  Adjust monthly_burn accordingly based on whether the team is hiring in {countries_str}.
"""
            data = await self._call_gemini(prompt, temperature=0.3)
            summary = f"Runway: {data.get('runway_months', 0)} months | Burn: ${data.get('monthly_burn', 0):,.0f}/mo"
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
