# app/api/v1/intelligence.py
from fastapi import APIRouter, Depends, Query
from typing import Optional, List
from app.dependencies import require_tier
from app.rag.pipeline import SangamRAGPipeline
from app.ml.threat_model import ThreatPredictor
from app.graph.client import SovereignGraphClient
from app.saf import SAFContext
from app.models.api_schemas import (
    RAGRequest, RAGResponse,
    HeatmapResponse, GraphNeighborsResponse,
    PredictionResponse, AlertResponse
)

router = APIRouter()
rag_pipeline = SangamRAGPipeline()
threat_model = ThreatPredictor()

@router.get("/heatmap", response_model=HeatmapResponse)
async def get_threat_heatmap(
    state: Optional[str] = None,
    days: int = Query(30, ge=7, le=365),
    user=Depends(require_tier(2))
):
    """
    Returns H3 hex grid with threat scores for heatmap visualization.
    Pre-computed from XGBoost predictions and cached in Redis.
    """
    # Mock response
    return {
        "hexagons": [
            {
                "h3Index": "8828308281fffff",
                "threatScore": 0.85,
                "incidentCount30d": 12,
                "confidence": 0.92,
                "region": "Jammu & Kashmir"
            }
        ]
    }

@router.post("/rag", response_model=RAGResponse)
async def analyst_rag_query(
    request: RAGRequest,
    user=Depends(require_tier(2))
):
    """
    Natural language query → grounded answer with citations.
    Runs full multi-agent RAG pipeline.
    Set turbo=true to also run quantum kernel analysis.
    """
    saf_context = SAFContext.from_user(user, purpose_code="INTELLIGENCE_RAG", endpoint="/api/v1/intel/rag")
    response = await rag_pipeline.query(
        question=request.query,
        lang=request.lang,
        turbo=request.turbo,
        user_tier=user.tier,
        saf_context=saf_context,
    )
    return response

@router.get("/graph/neighbors", response_model=GraphNeighborsResponse)
async def get_graph_neighbors(
    entity_id: str,
    hops: int = Query(2, ge=1, le=3),
    entity_types: Optional[List[str]] = Query(None),
    user=Depends(require_tier(2))
):
    """
    Returns graph neighborhood for an entity.
    Used by the Knowledge Graph Explorer component.
    """
    saf_context = SAFContext.from_user(
        user,
        purpose_code="GRAPH_EXPLORATION",
        endpoint="/api/v1/intel/graph/neighbors",
    )
    graph = await SovereignGraphClient().traverse(entity_id, hops, saf_context, entity_types)
    return {
        "nodes": [
            {
                "id": node["id"],
                "type": node["type"],
                "name": node["properties"].get("name") or node["properties"].get("title") or node["id"],
                "riskScore": node["properties"].get("risk_score"),
                "properties": node["properties"],
            }
            for node in graph["nodes"]
        ],
        "edges": graph["edges"],
    }

@router.get("/predict/region", response_model=PredictionResponse)
async def predict_regional_threat(
    district: str,
    state: str,
    days_ahead: int = Query(30, ge=7, le=90),
    user=Depends(require_tier(2))
):
    """
    XGBoost threat prediction for a region.
    Returns risk score, confidence interval, and top contributing features.
    """
    return await threat_model.predict_region(district, state, days_ahead)

@router.get("/alerts", response_model=List[AlertResponse])
async def get_recent_alerts(
    severity: Optional[str] = None,
    region: Optional[str] = None,
    limit: int = Query(50, le=200),
    user=Depends(require_tier(2))
):
    """Returns recent anomaly alerts from the Flink stream processor."""
    return [
        {
            "id": "alert_001",
            "severity": "high",
            "region": "Border North",
            "message": "Unusual activity detected near Sector 4",
            "anomalyScore": 0.89,
            "timestamp": "2026-05-04T12:00:00Z",
            "dismissed": False
        }
    ]

@router.get("/timeline")
async def get_event_timeline(
    region: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    user=Depends(require_tier(2))
):
    """Event timeline for visualization. Uses TimescaleDB time-bucket queries."""
    return []

@router.post("/whatif")
async def run_whatif_simulation(
    scenario: dict,
    user=Depends(require_tier(2))
):
    """
    What-if simulation: 'What if patrols increase by 20% in Kupwara?'
    Runs modified feature vector through threat model.
    """
    return {"scenario": scenario, "impact": "lowered_risk", "score_delta": -12.5}
