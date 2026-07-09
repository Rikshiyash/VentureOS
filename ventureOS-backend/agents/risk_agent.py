import time
import json
from agents.base_agent import BaseAgent
from schemas.response import AgentResult


class RiskAgent(BaseAgent):
    name = "Risk Agent"

    async def run(self, idea: str, context: dict) -> AgentResult:
        start = time.monotonic()
        try:
            research_summary = context.get('research_summary', {})
            
            # Fetch real-world metrics for risk assessment
            search_query = f"competitors, market size, regulatory risks for {idea}"
            search_results = await self._web_search(search_query)

            prompt = f"""\n{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}\n
Analyze the top risks for the startup idea using the provided research summary and REAL web search results.

IDEA: {idea}
WEB SEARCH RESULTS: {json.dumps(search_results)}
RESEARCH SUMMARY: {json.dumps(research_summary)}

Return a JSON object with EXACTLY this structure:
{{
  "factors": [
    // 10 required factors. For each, you must provide:
    // name, weight, score (1-10), definition, confidence, source_count, sources, category
    {{
      "name": "Problem Validity",
      "weight": 10,
      "score": <1-10 integer, 10=safest/lowest risk>,
      "definition": "Is this solving a real, evidenced problem?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [{{"title": "...", "url": "..."}}],
      "category": "Market" | "Legal" | "Technical" | "Financial" | "Team" | "Competition"
    }},
    {{
      "name": "Market Size / TAM-SAM-SOM",
      "weight": 10,
      "score": <1-10 integer>,
      "definition": "Is the addressable market large enough to matter?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Market"
    }},
    {{
      "name": "Competitive Intensity",
      "weight": 15,
      "score": <1-10 integer>,
      "definition": "How many funded/active competitors exist?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Competition"
    }},
    {{
      "name": "Differentiation / Moat Potential",
      "weight": 15,
      "score": <1-10 integer>,
      "definition": "Is there a defensible wedge?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Competition"
    }},
    {{
      "name": "Monetization / Willingness to Pay",
      "weight": 10,
      "score": <1-10 integer>,
      "definition": "Will the target user actually pay, and how much?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Financial"
    }},
    {{
      "name": "Technical Moat",
      "weight": 10,
      "score": <1-10 integer>,
      "definition": "How hard is this to replicate technically?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Technical"
    }},
    {{
      "name": "Retention / Repeat Usage",
      "weight": 10,
      "score": <1-10 integer>,
      "definition": "Does the product have a natural reason for repeat use?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Market"
    }},
    {{
      "name": "Regulatory Complexity",
      "weight": 5,
      "score": <1-10 integer>,
      "definition": "Legal/compliance exposure.",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Legal"
    }},
    {{
      "name": "Distribution Feasibility",
      "weight": 5,
      "score": <1-10 integer>,
      "definition": "How realistic and low-cost is customer acquisition?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Market"
    }},
    {{
      "name": "Team / Founder Fit",
      "weight": 10,
      "score": <1-10 integer>,
      "definition": "Is the team well-suited to solve this problem?",
      "confidence": "grounded" | "estimated",
      "source_count": <integer>,
      "sources": [],
      "category": "Team"
    }}
  ],
  "interpretation": {{
    "lowest_factor_text": "<One sentence explaining the lowest-scoring factor as the biggest risk>",
    "highest_factor_text": "<One sentence explaining the highest-scoring factor as a strength>",
    "overall_verdict": "<One closing sentence with an overall verdict framed constructively>"
  }},
  "matrix_risks": [
    {{
      "specific_risk": "<Short description of specific risk, e.g. Failure to secure licenses>",
      "factor_link": "<Name of one of the 10 factors above>",
      "severity": "High" | "Medium" | "Low",
      "likelihood": "Likely" | "Possible" | "Unlikely",
      "mitigation": "<One-line actionable next step to mitigate this risk>"
    }}
  ],
  "next_actions": [
    {{
      "action_text": "<Clear, concise next action to reduce risk>",
      "linked_factor": "<Name of the lowest scoring factor it mitigates>"
    }}
  ],
  "overall_risk_score": <Calculate sum(weight * score / 10) resulting in integer 1-100 (100 being safest/best)>,
  "benchmark_percentile": 50 // Provide a sensible default or estimate based on typical ideas, can be mocked for now.
}}

GUARDRAIL: 
- Base market size, competitor names, and regulatory factors on the REAL web search results provided. Do not invent metrics.
- Keep to the requested JSON format exactly.
- Ensure all 10 factors are returned.
"""
            data = await self._call_gemini(prompt, temperature=0.3)
            summary = f"Risk Score: {data.get('overall_risk_score', 0)}/100 | Generated detailed factor model based on real search metrics."
            return self._build_result(data, summary, int((time.monotonic() - start) * 1000))
        except Exception as e:
            return self._build_result({}, str(e), int((time.monotonic() - start) * 1000), error=True)
