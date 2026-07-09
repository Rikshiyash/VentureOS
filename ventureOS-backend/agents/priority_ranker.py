import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class PriorityRankerAgent(BaseAgent):
    name = "Priority Ranker"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Plan a priority execution roadmap based on the idea and research summary.

IDEA: {idea}
RESEARCH SUMMARY: {json.dumps(research_summary)}

Return a JSON object with EXACTLY this structure:
{{
  "top_priorities": ["<task1>", "<task2>", "<task3>"],
  "top_bottleneck": "<string>"
}}


GUARDRAIL: 
- student stage CRITICAL priorities must only be: 
  talk to 10 potential users, build a waitlist, 
  make a prototype (even Figma counts), find a co-founder.
  NOT: hire a team, raise funding, file patents.
- Rank 'raise funding' as MEDIUM or LOW until 
  basic validation is done.
"""
            data = await self._call_gemini(prompt, temperature=0.7)
            summary = f"{len(data.get('top_priorities', []))} Priorities mapped"
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
