# app/models/api_schemas.py
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Any

class RAGRequest(BaseModel):
    query: str
    lang: str = "en"
    turbo: bool = False

class Citation(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    sourceId: str = Field(alias="source_id")
    text: str
    confidence: float = 0.0

class RAGResponse(BaseModel):
    answer: str
    citations: List[Citation] = []
    confidence: float
    agent_trace: List[str] = []
    quantum_comparison: Optional[Any] = None

class HeatmapItem(BaseModel):
    h3Index: str
    threatScore: float
    incidentCount30d: int
    confidence: float
    region: str

class HeatmapResponse(BaseModel):
    hexagons: List[HeatmapItem]

class GraphNodeSchema(BaseModel):
    id: str
    type: str
    name: str
    riskScore: Optional[float] = None
    properties: dict = {}

class GraphEdgeSchema(BaseModel):
    source: str
    target: str
    type: str
    weight: float

class GraphNeighborsResponse(BaseModel):
    nodes: List[GraphNodeSchema]
    edges: List[GraphEdgeSchema]

class PredictionResponse(BaseModel):
    district: str
    state: str
    risk_score: float
    confidence_interval: List[float]
    top_features: List[dict]
    model_version: str = "xgb_threat_v2.1"
    generated_at: Optional[str] = None

class AlertResponse(BaseModel):
    id: str
    severity: str
    region: str
    message: str
    anomalyScore: float
    timestamp: str
    dismissed: bool = False

class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    user: dict
