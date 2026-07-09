import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class PitchCoachAgent(BaseAgent):
    name = "Pitch Coach"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Generate an investor pitch based on the idea and research summary.

IDEA: {idea}
RESEARCH SUMMARY: {json.dumps(research_summary)}

Return a JSON object with EXACTLY this structure:
{{
  "pitch_score": <integer 1-100>,
  "elevator_pitch": "<string>",
  "top_strengths": ["<string>", "<string>"],
  "top_weaknesses": ["<string>", "<string>"]
}}


GUARDRAIL: Pitch must be calibrated for the founder's stage.
- student stage: pitch for hackathons, university grants, 
  angel investors, and accelerator programs (YC, Antler, campus funds).
  Ask slide should target $10K–$100K, not millions.
- early_startup stage: pitch for pre-seed angels and micro-VCs.
  Ask slide should target $50K–$500K.
"""
            data = await self._call_gemini(prompt, temperature=0.7)
            summary = f"Pitch generated | Score: {data.get('pitch_score', 0)}/100"
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
