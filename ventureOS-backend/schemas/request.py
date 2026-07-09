from pydantic import BaseModel
from typing import Optional, Literal, List

class AnalysisRequest(BaseModel):
    idea: str
    startup_type: Literal["SaaS", "Marketplace", "Fintech", "AI", "D2C", "Deep Tech"]
    founder_stage: Literal["student", "early_startup", "growth"] = "early_startup"
    budget: Optional[float] = None
    team_size: Optional[int] = None
    team_experience: Optional[float] = None
    session_id: Optional[str] = None
    uploaded_doc_content: Optional[str] = None
    target_countries: Optional[List[str]] = ["Global"]

class FollowUpRequest(BaseModel):
    session_id: str
    message: str
    context_agent: Optional[str] = None

class OnDemandRequest(BaseModel):
    session_id: str
    agent_name: str
    # Fallback fields if Redis session is unavailable
    idea: Optional[str] = None
    founder_stage: Literal["student", "early_startup", "growth"] = "early_startup"
    startup_type: Optional[str] = "SaaS"
    budget: Optional[float] = 250000
    target_countries: Optional[List[str]] = ["Global"]

# For multipart form parsing we don't strictly use a Pydantic model for the request body,
# but we can define the schema for documentation or structured responses if needed.
