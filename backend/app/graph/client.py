from typing import Any, Optional
from uuid import UUID

from app.db import Database
from app.saf import SAFContext, saf
from app.security.crypto import checksum, decrypt_json, encrypt_json, verify_checksum


class SovereignGraphClient:
    """PostgreSQL-backed property graph guarded by the Sangam Access Fabric."""

    async def create_node(
        self,
        label: str,
        properties: dict[str, Any],
        context: SAFContext,
        classification: int = 1,
        embedding_ref: Optional[UUID] = None,
    ) -> dict[str, Any]:
        await saf.authorize(context, required_tier=2, min_clearance=classification, operation="graph.create_node")
        await saf.audit(context, "graph.create_node", {"label": label, "classification": classification})
        row = await Database.fetchrow(
            """
            INSERT INTO sg_nodes (label, properties, embedding_ref, classification, checksum, search_text)
            VALUES ($1,$2,$3,$4,$5,$6)
            RETURNING node_id, node_uuid, label, properties, classification, created_at, updated_at, checksum
            """,
            label,
            encrypt_json(properties),
            embedding_ref,
            classification,
            checksum(properties),
            " ".join(str(v) for v in properties.values() if isinstance(v, (str, int, float))),
        )
        assert row is not None
        return self._node_to_dict(row, context)

    async def create_edge(
        self,
        src_node: int,
        dst_node: int,
        edge_type: str,
        properties: dict[str, Any],
        context: SAFContext,
        classification: int = 1,
        weight: float = 1.0,
    ) -> dict[str, Any]:
        await saf.authorize(context, required_tier=2, min_clearance=classification, operation="graph.create_edge")
        await saf.audit(
            context,
            "graph.create_edge",
            {"src_node": src_node, "dst_node": dst_node, "edge_type": edge_type, "classification": classification},
        )
        row = await Database.fetchrow(
            """
            INSERT INTO sg_edges (src_node, dst_node, edge_type, properties, weight, classification)
            VALUES ($1,$2,$3,$4,$5,$6)
            RETURNING edge_id, edge_uuid, src_node, dst_node, edge_type, properties, weight, classification, created_at
            """,
            src_node,
            dst_node,
            edge_type,
            encrypt_json(properties),
            weight,
            classification,
        )
        assert row is not None
        return self._edge_to_dict(row, context)

    async def search_nodes(
        self,
        names: list[str],
        labels: Optional[list[str]],
        context: SAFContext,
        limit: int = 50,
    ) -> list[dict[str, Any]]:
        await saf.authorize(context, required_tier=2, operation="graph.search_nodes")
        await saf.audit(context, "graph.search_nodes", {"names": names, "labels": labels, "limit": limit})
        rows = await Database.fetch(
            """
            SELECT node_id, node_uuid, label, properties, classification, created_at, updated_at, checksum
            FROM sg_nodes
            WHERE classification <= $1
              AND ($2::text[] IS NULL OR label = ANY($2::text[]))
              AND (
                  cardinality($3::text[]) = 0
                  OR EXISTS (
                      SELECT 1
                      FROM unnest($3::text[]) term
                      WHERE search_text ILIKE '%' || term || '%'
                  )
              )
            ORDER BY updated_at DESC
            LIMIT $4
            """,
            context.clearance_level,
            labels,
            names,
            limit,
        )
        return [self._node_to_dict(row, context) for row in rows]

    async def traverse(
        self,
        entity_id: str,
        hops: int,
        context: SAFContext,
        labels: Optional[list[str]] = None,
    ) -> dict[str, list[dict[str, Any]]]:
        await saf.authorize(context, required_tier=2, operation="graph.traverse")
        await saf.audit(context, "graph.traverse", {"entity_id": entity_id, "hops": hops, "labels": labels})
        rows = await Database.fetch(
            """
            WITH RECURSIVE traversal AS (
                SELECT n.node_id, n.node_uuid, n.label, 0 AS depth, ARRAY[n.node_id] AS path
                FROM sg_nodes n
                WHERE n.node_uuid::text = $1 OR n.node_id::text = $1

                UNION ALL

                SELECT child.node_id, child.node_uuid, child.label, traversal.depth + 1,
                       traversal.path || child.node_id
                FROM traversal
                JOIN sg_edges e ON e.src_node = traversal.node_id
                JOIN sg_nodes child ON child.node_id = e.dst_node
                WHERE traversal.depth < $2
                  AND child.classification <= $3
                  AND e.classification <= $3
                  AND NOT child.node_id = ANY(traversal.path)
                  AND ($4::text[] IS NULL OR child.label = ANY($4::text[]))
            )
            SELECT n.node_id, n.node_uuid, n.label, n.properties, n.classification,
                   n.created_at, n.updated_at, n.checksum, traversal.depth
            FROM traversal
            JOIN sg_nodes n ON n.node_id = traversal.node_id
            ORDER BY traversal.depth, n.updated_at DESC
            LIMIT 200
            """,
            entity_id,
            hops,
            context.clearance_level,
            labels,
        )
        edge_rows = await Database.fetch(
            """
            SELECT e.edge_id, e.edge_uuid, e.src_node, e.dst_node, e.edge_type,
                   e.properties, e.weight, e.classification, e.created_at
            FROM sg_edges e
            WHERE e.classification <= $1
              AND e.src_node = ANY($2::bigint[])
              AND e.dst_node = ANY($2::bigint[])
            LIMIT 300
            """,
            context.clearance_level,
            [row["node_id"] for row in rows] or [0],
        )
        return {
            "nodes": [self._node_to_dict(row, context) for row in rows],
            "edges": [self._edge_to_dict(row, context) for row in edge_rows],
        }

    async def ontology_query(
        self,
        object_type: str,
        context: SAFContext,
        filters: Optional[list[dict[str, Any]]] = None,
        limit: int = 50,
    ) -> list[dict[str, Any]]:
        await saf.authorize(context, required_tier=2, operation="ontology.query")
        await saf.audit(context, "ontology.query", {"object_type": object_type, "filters": filters, "limit": limit})
        rows = await Database.fetch(
            """
            SELECT node_id, node_uuid, label, properties, classification, created_at, updated_at, checksum
            FROM sg_nodes
            WHERE label = $1 AND classification <= $2
            ORDER BY updated_at DESC
            LIMIT $3
            """,
            object_type,
            context.clearance_level,
            limit,
        )
        objects = [self._node_to_dict(row, context) for row in rows]
        return self._apply_property_filters(objects, filters or [])

    def _node_to_dict(self, row: Any, context: SAFContext) -> dict[str, Any]:
        properties = decrypt_json(row["properties"])
        return {
            "id": str(row["node_uuid"]),
            "node_id": row["node_id"],
            "type": row["label"],
            "label": row["label"],
            "properties": saf.declassify_properties(properties, context),
            "classification": row["classification"],
            "integrity_ok": verify_checksum(properties, row["checksum"]),
            "created_at": row["created_at"].isoformat() if row["created_at"] else None,
            "updated_at": row["updated_at"].isoformat() if row["updated_at"] else None,
        }

    def _edge_to_dict(self, row: Any, context: SAFContext) -> dict[str, Any]:
        return {
            "id": str(row["edge_uuid"]),
            "source": str(row["src_node"]),
            "target": str(row["dst_node"]),
            "type": row["edge_type"],
            "weight": float(row["weight"] or 1.0),
            "properties": saf.declassify_properties(decrypt_json(row["properties"]), context),
            "classification": row["classification"],
            "created_at": row["created_at"].isoformat() if row["created_at"] else None,
        }

    def _apply_property_filters(
        self,
        objects: list[dict[str, Any]],
        filters: list[dict[str, Any]],
    ) -> list[dict[str, Any]]:
        if not filters:
            return objects
        filtered = objects
        for item in filters:
            prop, op, value = item.get("property"), item.get("op"), item.get("value")
            if op == "gte":
                filtered = [obj for obj in filtered if obj["properties"].get(prop, 0) >= value]
            elif op == "lte":
                filtered = [obj for obj in filtered if obj["properties"].get(prop, 0) <= value]
            elif op == "eq":
                filtered = [obj for obj in filtered if obj["properties"].get(prop) == value]
        return filtered


async def get_graph_client() -> SovereignGraphClient:
    return SovereignGraphClient()


async def get_neo4j_session():
    raise RuntimeError("Neo4j direct sessions are disabled. Use SovereignGraphClient through SAF.")


Neo4jClient = SovereignGraphClient
