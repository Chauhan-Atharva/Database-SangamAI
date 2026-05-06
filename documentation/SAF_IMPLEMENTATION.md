# SAF Implementation Notes

## What Changed

The backend now follows the Phase-1 sovereign data-layer design:

- All graph reads and writes go through `app.saf.fabric.SangamAccessFabric`.
- The graph is stored in PostgreSQL tables `sg_nodes` and `sg_edges`.
- Node and edge properties are AES-256-GCM encrypted before storage.
- Properties are HMAC checked on read through `checksum`.
- Ontology object types, link types, property definitions, and action governance live in SOS tables.
- RAG retrieval, graph explorer, Kafka ingestion, and batch loaders use `SovereignGraphClient`.
- Qdrant and Redis are no longer required for the core path. The vector facade writes to `vector_embeddings`; cache is in-process for local development.

## SAF Request Flow

1. API dependency resolves the user tier and clearance.
2. Route creates a `SAFContext` with `user_id`, `tier`, `clearance_level`, `purpose_code`, `session_id`, and endpoint.
3. SAF authorizes tier, clearance, and enterprise purpose limitations.
4. SAF writes an immutable audit row into `saf_audit_log` before the storage query.
5. Storage query injects classification filters such as `classification <= user_clearance`.
6. Encrypted properties are decrypted inside the backend and declassified field-by-field before response.

## Important Files

- `backend/app/saf/fabric.py` - SAF context, authorization, audit, and declassification.
- `backend/app/security/crypto.py` - AES-GCM property encryption and HMAC checksums.
- `backend/app/graph/client.py` - PostgreSQL graph operations and recursive traversal.
- `backend/app/graph/ontology.py` - SOS schema/bootstrap.
- `backend/alembic/versions/001_initial_schema.sql` - SQL schema for SAF, SOS, graph, vectors, and feature store.
- `backend/app/rag/pipeline.py` - RAG retrieval through SAF graph/vector paths.
- `backend/app/services/vector_store.py` - embedded PostgreSQL-backed vector facade.
- `backend/app/services/cache.py` - local in-process cache replacing Redis in core dev path.

## SAF vs Neo4j

Previously, `get_neo4j_session()` exposed a direct Bolt/Cypher path from application code into graph storage. That function is now intentionally disabled. The supported path is:

`API/RAG/Ingestion -> SAFContext -> SangamAccessFabric -> SovereignGraphClient -> PostgreSQL sg_nodes/sg_edges`

This gives the project the ontology behavior from the reference document while removing the public Neo4j/Qdrant/Redis network dependency from the default stack.
