from fastapi import APIRouter, Depends, Query

from app.dependencies import require_tier
from app.ml.threat_model import ThreatPredictor
from app.saf import SAFContext, saf
from app.utils.privacy import add_laplace_noise

router = APIRouter()
predictor = ThreatPredictor()


@router.get("/risk/region")
async def get_enterprise_region_risk(
    district: str,
    state: str,
    days_ahead: int = Query(30, ge=7, le=90),
    user=Depends(require_tier(3)),
):
    context = SAFContext.from_user(
        user,
        purpose_code="RISK_SCORING",
        endpoint="/api/v1/commercial/risk/region",
    )
    await saf.authorize(context, required_tier=3, operation="commercial.risk.region")
    result = await predictor.predict_region(district, state, days_ahead)
    noisy_score = max(0.0, min(1.0, add_laplace_noise(result.risk_score, sensitivity=0.1)))
    return {
        "district": district,
        "state": state,
        "risk_score": round(noisy_score, 3),
        "confidence_interval": result.confidence_interval,
        "dominant_factors": [item["feature"] for item in result.top_features[:3]],
        "privacy": {"differential_privacy": True, "epsilon": 1.0},
    }
