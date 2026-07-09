"""
agents/roadmap_90day_agent.py
On-demand agent: generates a week-by-week 90-day (13-week) execution roadmap.
"""
import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class Roadmap90DayAgent(BaseAgent):
    name = "90-Day Roadmap"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get("research_summary", {})
            startup_type = context.get("startup_type", "SaaS")
            founder_stage = context.get("founder_stage", "early_startup")
            budget = context.get("budget", 50000)
            target_countries = context.get("target_countries", ["Global"])
            countries_str = ", ".join(target_countries)

            realism = self._realism_context(founder_stage, budget)

            prompt = f"""{realism}

You are a world-class startup execution coach. Generate a detailed week-by-week 90-day (13-week) execution roadmap.

IDEA: {idea}
STARTUP TYPE: {startup_type}
TARGET MARKETS: {countries_str}
RESEARCH CONTEXT: {json.dumps(research_summary)}

Return a JSON object with EXACTLY this structure (no extra keys, no markdown):
{{
  "quarter_goal": "<one sentence overarching goal for the 90 days>",
  "phases": [
    {{
      "phase": 1,
      "name": "Foundation",
      "weeks": "1–3",
      "theme": "<phase theme>",
      "color": "blue"
    }},
    {{
      "phase": 2,
      "name": "Build",
      "weeks": "4–7",
      "theme": "<phase theme>",
      "color": "purple"
    }},
    {{
      "phase": 3,
      "name": "Validate",
      "weeks": "8–10",
      "theme": "<phase theme>",
      "color": "orange"
    }},
    {{
      "phase": 4,
      "name": "Launch",
      "weeks": "11–13",
      "theme": "<phase theme>",
      "color": "green"
    }}
  ],
  "weeks": [
    {{
      "week": 1,
      "phase": 1,
      "theme": "<focus theme for this week>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<specific task 1>", "<specific task 2>", "<specific task 3>"],
      "milestone": "<end-of-week deliverable>",
      "kpi": "<one measurable KPI>"
    }},
    {{
      "week": 2,
      "phase": 1,
      "theme": "<focus theme for this week>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<specific task 1>", "<specific task 2>", "<specific task 3>"],
      "milestone": "<end-of-week deliverable>",
      "kpi": "<one measurable KPI>"
    }},
    {{
      "week": 3,
      "phase": 1,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 4,
      "phase": 2,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 5,
      "phase": 2,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 6,
      "phase": 2,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 7,
      "phase": 2,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 8,
      "phase": 3,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 9,
      "phase": 3,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 10,
      "phase": 3,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 11,
      "phase": 4,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 12,
      "phase": 4,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }},
    {{
      "week": 13,
      "phase": 4,
      "theme": "<focus theme>",
      "goals": ["<goal 1>", "<goal 2>"],
      "tasks": ["<task 1>", "<task 2>", "<task 3>"],
      "milestone": "<deliverable>",
      "kpi": "<KPI>"
    }}
  ]
}}

RULES:
- ALL 13 weeks must be included in the "weeks" array.
- Tasks must be specific, actionable, and relevant to {idea} — not generic startup advice.
- KPIs must be concrete and measurable (e.g. "10 user interviews done", "MVP deployed on Vercel").
- Milestones must be a tangible deliverable (e.g. "Landing page live", "Beta users onboarded").
- Phases: weeks 1-3 = phase 1, weeks 4-7 = phase 2, weeks 8-10 = phase 3, weeks 11-13 = phase 4.
- Calibrate to the founder's stage: {"student: solo/2-person, no paid hires, cheap tools" if founder_stage == "student" else "early_startup: 2-4 person team, lean budget"}.
"""
            data = await self._call_gemini(prompt, temperature=0.4)

            # Validate we got 13 weeks
            weeks = data.get("weeks", [])
            summary = (
                f"90-day roadmap generated | {len(weeks)} weeks | "
                f"{len(data.get('phases', []))} phases | "
                f"Goal: {data.get('quarter_goal', 'N/A')[:60]}..."
            )
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
