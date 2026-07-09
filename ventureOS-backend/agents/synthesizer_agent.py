import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult

class SynthesizerAgent(BaseAgent):
    name = "Synthesizer Agent"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            core_results = context.get('core_results', {})
            
            prompt = f"""
You are a senior VC analyst. Synthesize the findings from the core analysis pipeline into a final recommendation.

IDEA: {idea}
CORE ANALYSIS RESULTS:
{json.dumps(core_results)}

Based on the market, feasibility, and risk analysis, generate a final synthesis.

CRITICAL: Return ONLY a valid JSON object matching this exact schema:
{{
  "overall_score": <integer 1-100>,
  "market_score": <integer 1-100>,
  "risk_score": <integer 1-100>,
  "feasibility_score": <integer 1-100>,
  "summary": "<string>",
  "recommendation": "<Build|Validate Further|Pivot>"
}}
"""
            data = await self._call_gemini(prompt, temperature=0.3)
            summary = f"Overall Score: {data.get('overall_score', 0)}/100 | Recommendation: {data.get('recommendation', 'Unknown')}"
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
