# app/utils/privacy.py
import numpy as np
import hashlib
from app.config import settings

def add_laplace_noise(value: float, sensitivity: float,
                      epsilon: float = None) -> float:
    """
    Add Laplace noise for differential privacy.
    Default epsilon=1.0 per BharatSangam AI policy.
    """
    eps = epsilon or settings.DP_EPSILON
    scale = sensitivity / eps
    noise = np.random.laplace(0, scale)
    return float(value + noise)

def pseudonymize(entity_id: str) -> str:
    """One-way pseudonymization for PII in knowledge graph."""
    return hashlib.sha256(
        f"{entity_id}{settings.PSEUDONYM_SALT}".encode()
    ).hexdigest()[:16]

def apply_dp_to_risk_score(raw_score: float) -> float:
    """Apply DP before exposing risk scores via commercial API."""
    noisy = add_laplace_noise(raw_score, sensitivity=0.1)
    return float(min(1.0, max(0.0, noisy)))

def apply_dp_to_count(count: int, sensitivity: int = 1) -> int:
    """Apply DP to event counts."""
    noisy = add_laplace_noise(float(count), sensitivity=float(sensitivity))
    return max(0, int(round(noisy)))