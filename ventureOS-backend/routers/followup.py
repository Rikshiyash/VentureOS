from fastapi import APIRouter
from schemas.request import FollowUpRequest
from services.redis_service import redis_service
from services.gemini import gemini_service
import json

router = APIRouter()


@router.post("")
async def followup(request: FollowUpRequest):
    """
    Follow-up chat endpoint. Loads conversation history from Redis,
    appends the new user message, and calls Gemini with context.
    If context_agent is specified, optionally re-runs that agent.
    """
    session_id = request.session_id
    user_message = request.message

    # Load session context
    session = await redis_service.get_session(session_id)
    if not session:
        return {"error": "Session not found or expired. Please re-run the analysis."}

    idea = session.get("idea", "")
    context = session.get("context", {})

    # Get full conversation history
    history = await redis_service.get_history(session_id)

    # Append user message
    await redis_service.append_message(session_id, "user", user_message)

    # Build conversation prompt
    system_prompt = f"""
You are VentureOS, an expert AI startup analyst. You previously analyzed this startup idea:
IDEA: {idea}
STARTUP TYPE: {context.get('startup_type', 'N/A')}
BUDGET: ${context.get('budget', 0):,.0f}

You are now in a refinement conversation. Answer the user's questions concisely and helpfully,
referencing the prior analysis context when relevant. Be specific, data-driven, and actionable.
"""
    history_text = "\n".join([f"{msg['role'].upper()}: {msg['content']}" for msg in history[-10:]])
    full_prompt = f"{system_prompt}\n\nCONVERSATION HISTORY:\n{history_text}\n\nUSER: {user_message}\nASSISTANT:"

    # Call Gemini/Groq for text response via our service
    assistant_reply = await gemini_service.generate_text(full_prompt)

    # Save assistant reply to history
    await redis_service.append_message(session_id, "assistant", assistant_reply)

    return {
        "session_id": session_id,
        "response": assistant_reply,
        "context_agent": request.context_agent,
    }
