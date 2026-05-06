import json

from app.db import Database


SCHEMA_STATEMENTS = [
    "CREATE EXTENSION IF NOT EXISTS pgcrypto",
    """
    CREATE TABLE IF NOT EXISTS sg_nodes (
        node_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        node_uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
        label TEXT NOT NULL,
        properties BYTEA NOT NULL,
        embedding_ref UUID,
        classification SMALLINT NOT NULL DEFAULT 1 CHECK (classification BETWEEN 1 AND 4),
        search_text TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        checksum BYTEA NOT NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS sg_edges (
        edge_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        edge_uuid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
        src_node BIGINT NOT NULL REFERENCES sg_nodes(node_id),
        dst_node BIGINT NOT NULL REFERENCES sg_nodes(node_id),
        edge_type TEXT NOT NULL,
        properties BYTEA NOT NULL,
        weight FLOAT DEFAULT 1.0,
        valid_from TIMESTAMPTZ,
        valid_to TIMESTAMPTZ,
        classification SMALLINT NOT NULL DEFAULT 1 CHECK (classification BETWEEN 1 AND 4),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
    """,
    "CREATE INDEX IF NOT EXISTS idx_sg_edges_src ON sg_edges(src_node)",
    "CREATE INDEX IF NOT EXISTS idx_sg_edges_dst ON sg_edges(dst_node)",
    "CREATE INDEX IF NOT EXISTS idx_sg_edges_type ON sg_edges(edge_type)",
    "CREATE INDEX IF NOT EXISTS idx_sg_nodes_label ON sg_nodes(label)",
    "CREATE INDEX IF NOT EXISTS idx_sg_nodes_search_text ON sg_nodes USING GIN (to_tsvector('simple', search_text))",
    """
    CREATE TABLE IF NOT EXISTS ontology_object_types (
        type_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        type_name TEXT UNIQUE NOT NULL,
        display_name TEXT NOT NULL,
        description TEXT,
        min_clearance SMALLINT NOT NULL DEFAULT 1,
        storage_backend TEXT NOT NULL DEFAULT 'graph',
        storage_table TEXT NOT NULL DEFAULT 'sg_nodes',
        schema_version INT NOT NULL DEFAULT 1,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        deprecated_at TIMESTAMPTZ
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS ontology_link_types (
        link_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        link_name TEXT UNIQUE NOT NULL,
        src_type UUID REFERENCES ontology_object_types(type_id),
        dst_type UUID REFERENCES ontology_object_types(type_id),
        cardinality TEXT NOT NULL,
        min_clearance SMALLINT NOT NULL DEFAULT 1,
        temporal BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS ontology_property_definitions (
        prop_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        object_type UUID REFERENCES ontology_object_types(type_id),
        prop_name TEXT NOT NULL,
        data_type TEXT NOT NULL,
        is_pii BOOLEAN DEFAULT FALSE,
        min_clearance SMALLINT NOT NULL DEFAULT 1,
        is_indexed BOOLEAN DEFAULT TRUE,
        UNIQUE(object_type, prop_name)
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS ontology_actions (
        action_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        action_name TEXT UNIQUE NOT NULL,
        required_tier SMALLINT NOT NULL,
        required_clearance SMALLINT NOT NULL DEFAULT 1,
        preconditions JSONB NOT NULL DEFAULT '[]'::jsonb,
        postconditions JSONB NOT NULL DEFAULT '[]'::jsonb,
        audit_required BOOLEAN NOT NULL DEFAULT TRUE,
        requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
        soft_delete_only BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS saf_audit_log (
        audit_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        user_id TEXT NOT NULL,
        tier SMALLINT NOT NULL,
        clearance_level SMALLINT NOT NULL,
        purpose_code TEXT NOT NULL,
        session_id TEXT NOT NULL,
        endpoint TEXT NOT NULL,
        operation TEXT NOT NULL,
        query_hash TEXT NOT NULL,
        outcome TEXT NOT NULL,
        response_time_ms FLOAT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS feature_store (
        feature_name TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        value JSONB NOT NULL,
        classification SMALLINT NOT NULL DEFAULT 1,
        computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ttl_seconds INT,
        PRIMARY KEY (feature_name, entity_id)
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS vector_embeddings (
        embedding_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        collection_name TEXT NOT NULL,
        source_id TEXT NOT NULL,
        content TEXT NOT NULL,
        vector REAL[],
        payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        classification SMALLINT NOT NULL DEFAULT 1,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
    """,
    "CREATE INDEX IF NOT EXISTS idx_vector_collection ON vector_embeddings(collection_name)",
]


ONTOLOGY_TYPES = [
    ("Actor", "Actor", "Individual person, militant, official, or public figure", 2),
    ("Organization", "Organization", "Group, party, NGO, or threat organization", 2),
    ("Incident", "Incident", "Security, governance, or financial incident", 1),
    ("Location", "Location", "District, city, border crossing, or H3 cell", 1),
    ("Document", "Document", "News, PDF, social post, FIR, RTI, or source artifact", 1),
    ("Transaction", "Transaction", "Financial movement or suspicious transaction", 3),
    ("Complaint", "Complaint", "Citizen grievance or governance record", 1),
    ("Scheme", "Scheme", "Government scheme or beneficiary program", 1),
]

ONTOLOGY_ACTIONS = [
    ("CreateActorNode", 2, 2, ["source_document_id must exist", "actor_name cannot be empty"], ["entity_resolution must be run before commit"], False, False),
    ("MarkActorHighRisk", 2, 2, ["risk_score >= 0.7", "at least 2 source documents linked"], ["alert must be emitted to Tier 4 supervisor"], True, False),
    ("DeleteActorNode", 4, 4, ["no active investigations reference this actor"], [], True, True),
]


async def initialize_schema() -> None:
    """Create the sovereign graph, ontology, SAF audit, vector, and feature schemas."""
    await Database.execute_many(SCHEMA_STATEMENTS)
    for type_name, display_name, description, min_clearance in ONTOLOGY_TYPES:
        await Database.execute(
            """
            INSERT INTO ontology_object_types (
                type_name, display_name, description, min_clearance, storage_backend, storage_table
            )
            VALUES ($1,$2,$3,$4,'graph','sg_nodes')
            ON CONFLICT (type_name) DO UPDATE
            SET display_name = EXCLUDED.display_name,
                description = EXCLUDED.description,
                min_clearance = EXCLUDED.min_clearance
            """,
            type_name,
            display_name,
            description,
            min_clearance,
        )
    for action_name, tier, clearance, pre, post, approval, soft_delete in ONTOLOGY_ACTIONS:
        await Database.execute(
            """
            INSERT INTO ontology_actions (
                action_name, required_tier, required_clearance, preconditions,
                postconditions, requires_approval, soft_delete_only
            )
            VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7)
            ON CONFLICT (action_name) DO UPDATE
            SET required_tier = EXCLUDED.required_tier,
                required_clearance = EXCLUDED.required_clearance,
                preconditions = EXCLUDED.preconditions,
                postconditions = EXCLUDED.postconditions,
                requires_approval = EXCLUDED.requires_approval,
                soft_delete_only = EXCLUDED.soft_delete_only
            """,
            action_name,
            tier,
            clearance,
            json.dumps(pre),
            json.dumps(post),
            approval,
            soft_delete,
        )
    print("Sangam Ontology Server and SAF schema initialized")
