import json
import time
from agents.base_agent import BaseAgent
from schemas.response import AgentResult

class ResearchAgent(BaseAgent):
    name = "Research Agent"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            target_countries = context.get('target_countries', ['Global'])
            countries_str = ", ".join(target_countries)

            # Geo-scoped unified web search
            search_query = f"{idea} market size, competitors, and trends in {countries_str} 2024"
            search_results = await self._web_search(search_query)

            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Analyze the following idea and live data. Provide a highly concise summary.
IDEA: {idea}
TYPE: {context.get('startup_type', 'SaaS')}
TARGET MARKETS: {countries_str}
DATA: {json.dumps(search_results[:3], indent=2)}

Return a JSON object with this exact structure:
{{
  "market_summary": "<string — focus on conditions specifically in {countries_str}>",
  "competitor_summary": "<string — include local/regional competitors active in {countries_str}>",
  "regulatory_summary": "<string — cover regulations and compliance requirements in {countries_str}>",
  "technology_summary": "<string>"
}}
Keep each summary under 100 words.


GUARDRAIL: Include at least 1-2 SMALL or INDIE competitors, 
not just the top enterprise players. Students need to know 
who else is building the same thing at their level, not just 
that Salesforce exists. Threat level of big players should be 
marked as LOW for early stage (they won't notice a student project).
Prioritize local/regional market context for: {countries_str}.
"""
            data = await self._call_gemini(prompt, temperature=0.3)
            summary = "Web search and unified research summary completed."
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
