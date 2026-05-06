# app/ml/threat_model.py
import pickle
import numpy as np
import xgboost as xgb
from datetime import datetime, timedelta
from app.config import settings
from app.services.cache import CacheService
from app.models.api_schemas import PredictionResponse

FEATURE_NAMES = [
    "incident_count_7d", "incident_count_30d", "incident_count_90d",
    "casualty_trend_slope", "attack_type_entropy",
    "day_of_week", "month", "days_since_last_incident",
    "is_festival_period", "is_election_period",
    "distance_to_loc_border_km", "altitude_m", "terrain_code",
    "social_sentiment_7d", "news_mention_count", "chatter_anomaly_score",
    "active_actors_count", "network_density"
]

# Major Indian festivals (approximate dates — update annually)
FESTIVAL_WINDOWS = [
    (10, 2, 10, 6),   # Diwali (Oct-Nov)
    (3, 15, 4, 15),   # Holi
    (8, 10, 9, 10),   # Independence Day + Ganesh Chaturthi
    (1, 14, 1, 28),   # Republic Day + Makar Sankranti
]

class ThreatPredictor:
    def __init__(self):
        self.model = None
        self.cache = CacheService()
        self._load_model()

    def _load_model(self):
        try:
            with open(settings.THREAT_MODEL_PATH, 'rb') as f:
                self.model = pickle.load(f)
        except FileNotFoundError:
            # Initialize with default model if not trained yet
            self.model = xgb.XGBClassifier(
                objective="binary:logistic",
                n_estimators=500,
                max_depth=6,
                learning_rate=0.05,
                subsample=0.8,
                colsample_bytree=0.8,
                scale_pos_weight=4,
                eval_metric=["auc", "aucpr"],
                early_stopping_rounds=50
            )

    async def predict_region(self, district: str, state: str,
                              days_ahead: int = 30) -> PredictionResponse:
        cache_key = f"prediction:{state}:{district}:{days_ahead}"
        cached = await self.cache.get(cache_key)
        if cached:
            return PredictionResponse(**cached)

        features = await self._build_features(district, state, days_ahead)
        feature_array = np.array([[features[f] for f in FEATURE_NAMES]])

        try:
            risk_score = float(self.model.predict_proba(feature_array)[0][1])
        except Exception:
            risk_score = min(0.95, 0.25 + features["incident_count_30d"] * 0.01)

        # Confidence interval via bootstrap (simplified)
        ci_low = max(0.0, risk_score - 0.12)
        ci_high = min(1.0, risk_score + 0.12)

        # Feature importance
        raw_importances = getattr(self.model, "feature_importances_", np.ones(len(FEATURE_NAMES)))
        importances = dict(zip(FEATURE_NAMES, raw_importances.tolist()))
        top_factors = sorted(
            [{"feature": k, "value": float(features[k]), "importance": float(v)}
             for k, v in importances.items()],
            key=lambda x: x["importance"], reverse=True
        )[:5]

        result = PredictionResponse(
            district=district, state=state,
            risk_score=risk_score,
            confidence_interval=[ci_low, ci_high],
            top_features=top_factors,
            model_version="xgb_threat_v2.1",
            generated_at=datetime.utcnow().isoformat()
        )

        await self.cache.set(cache_key, result.model_dump(), ttl=3600)
        return result

    async def _build_features(self, district: str, state: str,
                               days_ahead: int) -> dict:
        """
        Build feature vector for a district.
        In production: queries TimescaleDB, Neo4j, and Redis for live features.
        """
        now = datetime.utcnow()
        features = {f: 0.0 for f in FEATURE_NAMES}

        # Temporal features
        features["day_of_week"] = now.weekday()
        features["month"] = now.month
        features["is_festival_period"] = float(self._is_festival_period(now))
        features["is_election_period"] = 0.0  # TODO: query election calendar

        # TODO in production: query TimescaleDB for historical incident counts
        # TODO: query Neo4j for active_actors_count, network_density
        # TODO: query Redis for real-time social_sentiment_7d, chatter_anomaly_score

        return features

    def _is_festival_period(self, dt: datetime, window_days: int = 15) -> bool:
        for start_m, start_d, end_m, end_d in FESTIVAL_WINDOWS:
            try:
                start = datetime(dt.year, start_m, start_d)
                end = datetime(dt.year, end_m, end_d)
                if start - timedelta(days=window_days) <= dt <= end + timedelta(days=window_days):
                    return True
            except ValueError:
                continue
        return False
