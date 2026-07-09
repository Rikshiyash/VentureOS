from pydantic import BaseModel
from typing import List, Optional, Literal

# These schemas can be used for parsing agent responses or standardizing outputs

class MarketData(BaseModel):
    class ValueDesc(BaseModel):
        value: float
        description: str
    
    tam: ValueDesc
    sam: ValueDesc
    som: ValueDesc
    growth_rate: float
    key_trends: List[str]
    market_stage: Literal["emerging", "growing", "mature", "declining"]
    confidence: Literal["high", "medium", "low"]
    sources: List[str]

class SourceItem(BaseModel):
    title: str
    url: str

class RiskFactor(BaseModel):
    name: str
    weight: int
    score: int
    definition: str
    confidence: Literal["grounded", "estimated"]
    source_count: int
    sources: List[SourceItem]
    category: Literal["Market", "Legal", "Technical", "Financial", "Team", "Competition"]

class RiskInterpretation(BaseModel):
    lowest_factor_text: str
    highest_factor_text: str
    overall_verdict: str

class RiskMatrixItem(BaseModel):
    specific_risk: str
    factor_link: str
    severity: Literal["High", "Medium", "Low"]
    likelihood: Literal["Likely", "Possible", "Unlikely"]
    mitigation: str

class RiskNextAction(BaseModel):
    action_text: str
    linked_factor: str

class RiskAssessment(BaseModel):
    factors: List[RiskFactor]
    interpretation: RiskInterpretation
    matrix_risks: List[RiskMatrixItem]
    next_actions: List[RiskNextAction]
    overall_risk_score: int
    benchmark_percentile: Optional[int] = None

class Slide(BaseModel):
    number: int
    title: str
    bullets: List[str]

class JuryQuestion(BaseModel):
    question: str
    suggested_answer: str

class PitchDeck(BaseModel):
    slides: List[Slide]
    elevator_pitch_30s: str
    elevator_pitch_60s: str
    jury_questions: List[JuryQuestion]
