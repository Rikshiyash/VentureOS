from abc import ABC, abstractmethod
import json
import time
from typing import Any

from schemas.response import AgentResult
from services.gemini import gemini_service
from services.web_search import web_search_service


class BaseAgent(ABC):
    name: str = "BaseAgent"

    def _realism_context(self, stage: str, budget: float) -> str:
        if stage == "student":
            return """
      FOUNDER CONTEXT — STUDENT / HOBBYIST:
      This person is a student or first-time founder with no revenue,
      no team, and limited budget. Calibrate ALL outputs to this reality:
      - TAM focus: niche, local, or community-level market first
      - SAM: what one person can realistically reach in year 1
      - SOM: first 100-500 users, not millions
      - Build cost: solo developer or 2-person team, mostly free/cheap tools
      - Monthly burn: $500–$5,000/month max (hosting, tools, marketing)
      - Team: 1-3 people, mostly co-founders, no big hires yet
      - MVP timeline: 4–8 weeks, not 6 months
      - Risk focus: execution risk, not regulatory or enterprise risk
      - Tone: encouraging, practical, achievable
      - Funding: bootstrapped, friends & family, or micro-grants ($5K–$50K)
      DO NOT suggest enterprise sales, Fortune 500 clients, or 
      $1M+ funding rounds as near-term targets.
      """
        elif stage == "early_startup":
            return """
      FOUNDER CONTEXT — EARLY STARTUP (pre-seed):
      This is an early-stage startup with an idea or MVP, 
      0-10 early users, no significant revenue yet.
      - TAM: realistic addressable market, not the entire global industry
      - SAM: what a small team can reach in 2-3 years
      - SOM: first 1,000–10,000 users or $10K–$100K ARR in year 1
      - Build cost: small dev team (2-4 people), lean stack
      - Monthly burn: $5,000–$50,000/month
      - Team: 3-8 people, first key hires only
      - MVP timeline: 6–12 weeks
      - Funding: pre-seed $50K–$500K range
      DO NOT suggest Series A metrics or $10M+ valuations 
      as immediate next steps.
      """
        else:
            return ""  # growth stage — keep current behavior

    async def _web_search(self, query: str) -> list[dict]:
        """Search the web using Serper API."""
        try:
            return await web_search_service.search(query)
        except Exception as e:
            print(f"[WARN] Web search failed for query '{query}': {e}")
            return []

    async def _call_gemini(self, prompt: str, temperature: float = 0.3) -> dict:
        """Call Gemini Pro and return a parsed JSON dict."""
        return await gemini_service.generate_json(prompt, temperature=temperature)

    @abstractmethod
    async def run(self, idea: str, context: dict) -> AgentResult:
        """Execute the agent logic and return an AgentResult."""
        ...

    def _build_result(self, data: dict, summary: str, elapsed_ms: int, error: bool = False) -> AgentResult:
        return AgentResult(
            agent_name=self.name,
            status="error" if error else "done",
            data=data,
            summary=summary,
            elapsed_ms=elapsed_ms,
        )
