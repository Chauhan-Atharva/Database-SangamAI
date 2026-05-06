import math
import json
from typing import Any, Optional

from app.config import settings
from app.db import Database
from app.saf import SAFContext, saf


class VectorStoreService:
    """Embedded vector facade backed by PostgreSQL, not a networked Qdrant service."""

    async def initialize_collections(self) -> None:
        # Tables are created by initialize_schema. Kept for lifespan compatibility.
        print("Embedded SAF vector store ready")

    async def upsert(
        self,
        collection_name: str,
        source_id: str,
        content: str,
        vector: Optional[list[float]],
        payload: Optional[dict[str, Any]],
        context: SAFContext,
        classification: int = 1,
    ) -> str:
        await saf.authorize(context, required_tier=2, min_clearance=classification, operation="vector.upsert")
        await saf.audit(context, "vector.upsert", {"collection_name": collection_name, "source_id": source_id})
        row = await Database.fetchrow(
            """
            INSERT INTO vector_embeddings (collection_name, source_id, content, vector, payload, classification)
            VALUES ($1,$2,$3,$4,$5::jsonb,$6)
            RETURNING embedding_id
            """,
            collection_name,
            source_id,
            content,
            vector,
            json.dumps(payload or {}),
            classification,
        )
        assert row is not None
        return str(row["embedding_id"])

    async def search(
        self,
        collection_name: Optional[str] = None,
        query: Optional[str] = None,
        query_vector: Optional[list[float]] = None,
        top_k: int = 10,
        context: Optional[SAFContext] = None,
        **legacy_kwargs: Any,
    ) -> list[dict[str, Any]]:
        if collection_name is None:
            collection_name = legacy_kwargs.get("collection") or settings.QDRANT_COLLECTION_DOCS
        limit = legacy_kwargs.get("limit") or top_k
        context = context or SAFContext(
            user_id="system",
            tier=4,
            clearance_level=4,
            purpose_code="SYSTEM_VECTOR_SEARCH",
            session_id="system",
        )
        await saf.authorize(context, required_tier=2, operation="vector.search")
        await saf.audit(context, "vector.search", {"collection_name": collection_name, "query": query, "limit": limit})
        rows = await Database.fetch(
            """
            SELECT embedding_id, source_id, content, vector, payload, classification, created_at
            FROM vector_embeddings
            WHERE collection_name = $1
              AND classification <= $2
              AND ($3::text IS NULL OR content ILIKE '%' || $3 || '%')
            ORDER BY created_at DESC
            LIMIT $4
            """,
            collection_name,
            context.clearance_level,
            query,
            limit * 3,
        )
        scored = []
        for row in rows:
            score = self._cosine(query_vector, row["vector"]) if query_vector and row["vector"] else 0.5
            raw_payload = row["payload"]
            parsed_payload = json.loads(raw_payload) if isinstance(raw_payload, str) else dict(raw_payload or {})
            scored.append(
                {
                    "id": str(row["embedding_id"]),
                    "source_id": row["source_id"],
                    "text": row["content"],
                    "payload": parsed_payload,
                    "score": score,
                    "classification": row["classification"],
                }
            )
        return sorted(scored, key=lambda item: item["score"], reverse=True)[:limit]

    def _cosine(self, left: list[float], right: list[float]) -> float:
        dot = sum(a * b for a, b in zip(left, right))
        left_norm = math.sqrt(sum(a * a for a in left))
        right_norm = math.sqrt(sum(b * b for b in right))
        if not left_norm or not right_norm:
            return 0.0
        return dot / (left_norm * right_norm)
