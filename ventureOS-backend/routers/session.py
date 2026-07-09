from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from services.redis_service import redis_service

router = APIRouter()


class SessionSaveRequest(BaseModel):
    session_id: str
    data: dict


@router.get("/{session_id}")
async def get_session(session_id: str):
    """Retrieve a session by ID."""
    session = await redis_service.get_session(session_id)
    if not session:
        return {"error": "Session not found or expired."}
    history = await redis_service.get_history(session_id)
    return {"session_id": session_id, "data": session, "history": history}


@router.post("")
async def save_session(request: SessionSaveRequest):
    """Manually persist arbitrary session data."""
    await redis_service.save_session(request.session_id, request.data)
    return {"session_id": request.session_id, "status": "saved"}
