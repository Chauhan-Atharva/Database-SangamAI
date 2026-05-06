"""Ontology query presets used by the SAF-backed RAG pipeline.

The backend no longer exposes Cypher or Bolt. Query intent is represented as
ontology labels and property filters; SovereignGraphClient translates that into
PostgreSQL graph access with classification filters and audit logging.
"""

QUERY_MAP = {
    "factual": {"labels": None, "limit": 50},
    "analytical": {"labels": ["Actor", "Organization", "Incident"], "limit": 100},
    "predictive": {"labels": ["Incident", "Location"], "limit": 100},
    "governance": {"labels": ["Complaint", "Scheme", "Location"], "limit": 50},
}

GET_ENTITY_NEIGHBORS = {
    "operation": "graph.traverse",
    "max_hops": 3,
}

GET_FUNDING_CHAINS = {
    "operation": "ontology.query",
    "object_type": "Transaction",
    "required_clearance": 3,
}

GET_COMMUNITY_CLUSTERS = {
    "operation": "feature_store.read",
    "feature_name": "graph_community_id",
}

GET_EVENT_TIMELINE = {
    "operation": "ontology.query",
    "object_type": "Incident",
}
