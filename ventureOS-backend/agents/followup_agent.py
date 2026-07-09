import json
from services.gemini import gemini_service
from services.redis_service import redis_service
from services.mongo_service import mongo_service

class FollowUpAgent:
    """
    Contextual chat agent that remembers the full session and can:
    - Answer questions about any part of the analysis
    - Re-run a specific agent with refined parameters  
    - Compare two ideas (if user uploads a second one)
    - Explain any output in plain English
    """
    
    SYSTEM_PROMPT = """
You are VentureOS Assistant — an expert startup advisor with access to the full analysis 
of the user's startup idea. You have deep knowledge of all agent outputs.

FULL ANALYSIS CONTEXT:
{analysis_json}

Rules:
- Always be specific and reference actual numbers from the analysis
- Keep answers concise (3-5 sentences) unless asked for detail
- If asked something outside the analysis, say "That's outside my analysis scope, but here's my best take:"
- If the user asks to modify parameters or re-run a specific analysis, use the 'rerun_agent' action.

CRITICAL: Return ONLY a valid JSON object matching this exact schema. No markdown, no explanation. Start with {{ and end with }}.

{{
  "action": "<chat|rerun_agent>",
  "response": "<The conversational response to the user, if action is chat. Can be empty if action is rerun_agent>",
  "agent": "<The name of the agent to re-run, if action is rerun_agent>",
  "new_parameters": {{
    "<parameter_name>": "<new_value>"
  }}
}}
"""

    async def chat(self, session_id: str, message: str, history: list) -> dict:
        # Load full analysis from Redis or Mongo
        analysis = await redis_service.get_session(session_id)
        if not analysis:
            # Fallback to Mongo if expired from Redis
            analysis_doc = await mongo_service.get_analysis(session_id)
            if analysis_doc:
                analysis = {
                    "idea": analysis_doc.get("idea"),
                    "context": {
                        "startup_type": analysis_doc.get("startup_type"),
                        "budget": analysis_doc.get("budget")
                    },
                    "results": analysis_doc.get("results")
                }
            else:
                analysis = {"error": "Analysis not found"}
        
        # Build prompt with history
        history_text = ""
        if history:
            history_text = "CHAT HISTORY:\n" + "\n".join([f"{msg['role']}: {msg['content']}" for msg in history])
            
        prompt = f"""
{self.SYSTEM_PROMPT.format(analysis_json=json.dumps(analysis, indent=2))}

{history_text}

USER MESSAGE: {message}
"""
        # Call Gemini (Groq) with temperature 0.7 for conversational capability
        result = await gemini_service.generate_json(prompt, temperature=0.7)
        return result
