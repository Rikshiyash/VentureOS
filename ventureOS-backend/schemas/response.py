from pydantic import BaseModel
from typing import Optional, Literal, Any

class AgentResult(BaseModel):
    agent_name: str
    status: Literal["running", "done", "error"]
    data: Optional[dict[str, Any]] = None
    summary: Optional[str] = None
    elapsed_ms: int

class StreamEvent(BaseModel):
    event: Literal["agent_start", "agent_done", "agent_error", "analysis_complete"]
    agent: str
    result: Optional[AgentResult] = None
    progress: float  # 0.0 to 1.0

class AnalysisResponse(BaseModel):
    session_id: str
    idea: str
    startup_type: str
    budget: float
    team_size: Optional[int] = None
    team_experience: Optional[float] = None
    research: Optional[dict[str, Any]] = None
    market_data: Optional[dict[str, Any]] = None
    feasibility: Optional[dict[str, Any]] = None
    risks: Optional[dict[str, Any]] = None
    synthesis: Optional[dict[str, Any]] = None

class OnDemandResponse(BaseModel):
    session_id: str
    agent_name: str
    result: AgentResult
