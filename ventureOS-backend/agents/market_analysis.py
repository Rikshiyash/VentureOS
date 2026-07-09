import json
import time
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class MarketAnalysisAgent(BaseAgent):
    name = "Market Analysis Agent"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            target_countries = context.get('target_countries', ['Global'])
            countries_str = ", ".join(target_countries)

            # Geo-scoped market search
            search_query = f"{idea} market size TAM SAM SOM {countries_str} 2024 2025"
            search_results = await self._web_search(search_query)

            # Geo-scoped competitor search
            competitor_query = f"top competitors alternatives to {idea} startup landscape funding {countries_str}"
            competitor_results = await self._web_search(competitor_query)

            all_results = search_results + competitor_results

            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Analyze the market size, maturity, and competitive landscape using the research summary and REAL web search results.

IDEA: {idea}
TARGET MARKETS: {countries_str}
MARKET WEB SEARCH RESULTS: {json.dumps(search_results)}
COMPETITOR WEB SEARCH RESULTS: {json.dumps(competitor_results)}
RESEARCH SUMMARY: {json.dumps(research_summary)}

Return a JSON object with EXACTLY this structure:
{{
  "tam_millions": <float — combined TAM for {countries_str}, NOT global>,
  "sam_millions": <float>,
  "som_millions": <float>,
  "market_maturity": "<emerging|growing|mature|declining>",
  "growth_rate_pct": <float>,
  "country_breakdown": [
    {{
      "country": "<country name>",
      "tam_millions": <float>,
      "notes": "<1-sentence insight about this specific country's market opportunity>"
    }}
  ],
  "competitors": [
    {{
      "name": "<Real company name found in search results>",
      "stage": "<Seed|Series A|Series B|Series C|Bootstrapped|Public|Unknown>",
      "revenue_estimate": "<e.g. <$1M | $1M-$10M | $10M-$50M | $50M+>",
      "weakness": "<One sentence about their key weakness or gap>",
      "threat_level": "<High|Medium|Low>"
    }}
  ]
}}

RULES:
- competitors MUST be based on REAL companies found in the web search results, not fictional names.
- Include 3-5 real competitors. Mix at least one indie/small competitor and one larger player.
- TAM/SAM/SOM MUST be specific to these target markets: {countries_str}. Do NOT use global/worldwide totals.
- country_breakdown MUST include one entry per target country from: {countries_str}.
- For student stage: TAM must not exceed $500M, SAM not exceed $50M, SOM not exceed $2M.
  Zoom into the specific niche this student can actually target first.
- threat_level for large/established companies: High. For small/early competitors: Medium or Low.
"""
            data = await self._call_gemini(prompt, temperature=0.3)
            competitors = data.get('competitors', [])
            country_breakdown = data.get('country_breakdown', [])
            summary = (
                f"TAM: ${data.get('tam_millions', 0)}M ({countries_str}) | "
                f"Stage: {data.get('market_maturity', 'unknown')} | "
                f"{len(competitors)} real competitors identified"
            )
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
