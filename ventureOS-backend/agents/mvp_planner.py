import time
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class MVPPlannerAgent(BaseAgent):
    name = "MVP Planner"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Plan an MVP roadmap based on the idea and research summary.

IDEA: {idea}
RESEARCH SUMMARY: {json.dumps(research_summary)}

Return a JSON object with EXACTLY this structure:
{{
  "month1_focus": "<string>",
  "month2_focus": "<string>",
  "month3_focus": "<string>",
  "top_tasks": ["<task1>", "<task2>", "<task3>"]
}}


GUARDRAIL:
- student stage: MVP must be achievable by 1-2 people in 4-6 weeks.
  No tasks requiring paid engineers or agencies. 
  Use no-code/low-code where possible (Bubble, Webflow, Glide).
- early_startup stage: MVP in 6-10 weeks with a team of 2-4.
  Tasks must be specific and executable, not vague strategy.
"""
            data = await self._call_gemini(prompt, temperature=0.7)
            summary = f"MVP Roadmap generated with {len(data.get('top_tasks', []))} core tasks"
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
