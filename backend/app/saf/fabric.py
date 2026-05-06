import hashlib
import json
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Optional
from uuid import uuid4

from fastapi import HTTPException

from app.db import Database


PUBLIC = 1
INTERNAL = 2
CONFIDENTIAL = 3
RESTRICTED = 4


@dataclass(frozen=True)
class SAFContext:
    user_id: str
    tier: int
    clearance_level: int
    purpose_code: str
    session_id: str
    endpoint: str = "internal"

    @classmethod
    def from_user(
        cls,
        user: Any,
        purpose_code: str,
        endpoint: str = "internal",
        session_id: Optional[str] = None,
    ) -> "SAFContext":
        clearance = getattr(user, "clearance_level", getattr(user, "tier", PUBLIC))
        return cls(
            user_id=getattr(user, "id", "anonymous"),
            tier=getattr(user, "tier", PUBLIC),
            clearance_level=min(int(clearance), RESTRICTED),
            purpose_code=purpose_code,
            session_id=session_id or str(uuid4()),
            endpoint=endpoint,
        )


class SangamAccessFabric:
    ENTERPRISE_PURPOSES = {"RISK_SCORING", "SENTIMENT_AGGREGATE", "SUPPLY_CHAIN_RISK"}

    async def authorize(
        self,
        context: SAFContext,
        required_tier: int,
        min_clearance: int = PUBLIC,
        operation: str = "read",
    ) -> None:
        if context.tier < required_tier:
            await self.audit(context, operation, {"required_tier": required_tier}, "denied")
            raise HTTPException(status_code=403, detail="Insufficient tier for SAF operation")
        if context.clearance_level < min_clearance:
            await self.audit(context, operation, {"min_clearance": min_clearance}, "denied")
            raise HTTPException(status_code=403, detail="Insufficient clearance for SAF operation")
        if context.tier == 3 and context.purpose_code not in self.ENTERPRISE_PURPOSES:
            await self.audit(context, operation, {"purpose": context.purpose_code}, "denied")
            raise HTTPException(status_code=403, detail="Purpose code is not allowed for enterprise access")

    async def audit(
        self,
        context: SAFContext,
        operation: str,
        query: dict[str, Any],
        outcome: str = "started",
        response_time_ms: Optional[float] = None,
    ) -> None:
        query_hash = hashlib.sha256(
            json.dumps(query, sort_keys=True, default=str).encode("utf-8")
        ).hexdigest()
        await Database.execute(
            """
            INSERT INTO saf_audit_log (
                user_id, tier, clearance_level, purpose_code, session_id,
                endpoint, operation, query_hash, outcome, response_time_ms, created_at
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
            """,
            context.user_id,
            context.tier,
            context.clearance_level,
            context.purpose_code,
            context.session_id,
            context.endpoint,
            operation,
            query_hash,
            outcome,
            response_time_ms,
            datetime.now(timezone.utc),
        )

    def declassify_properties(
        self,
        properties: dict[str, Any],
        context: SAFContext,
        property_clearance: Optional[dict[str, int]] = None,
    ) -> dict[str, Any]:
        property_clearance = property_clearance or {}
        allowed: dict[str, Any] = {}
        for key, value in properties.items():
            required = property_clearance.get(key, PUBLIC)
            if required <= context.clearance_level:
                allowed[key] = value
        return allowed


saf = SangamAccessFabric()
