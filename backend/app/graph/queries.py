# app/graph/queries.py
# All Neo4j Cypher queries centralized here

QUERY_MAP = {
    "factual": """
        MATCH (n)
        WHERE n.name IN $names OR ANY(a IN coalesce(n.aliases, []) WHERE a IN $names)
        OPTIONAL MATCH (n)-[r]-(connected)
        RETURN n, r, connected LIMIT 50
    """,

    "analytical": """
        MATCH (ta:ThreatActor)-[r*1..3]-(connected)
        WHERE ta.name IN $names
        RETURN ta, r, connected LIMIT 100
    """,

    "predictive": """
        MATCH (e:Event)-[:LOCATED_AT]->(l:Location)
        WHERE l.district IN $locations OR l.state IN $locations
        AND e.date > date() - duration('P90D')
        RETURN e, l ORDER BY e.date DESC LIMIT 100
    """,

    "governance": """
        MATCH (c:Complaint)-[:FILED_IN]->(l:Location)
        WHERE l.district IN $locations OR l.state IN $locations
        OPTIONAL MATCH (c)-[:ASSIGNED_TO]->(w:Worker)
        RETURN c, l, w ORDER BY c.created_at DESC LIMIT 50
    """
}

# Frequently used standalone queries
GET_ENTITY_NEIGHBORS = """
    MATCH (n {id: $entity_id})
    CALL apoc.path.subgraphNodes(n, {
        maxLevel: $hops,
        labelFilter: $label_filter
    }) YIELD node
    MATCH (n)-[r]-(node)
    RETURN n, r, node LIMIT 200
"""

GET_FUNDING_CHAINS = """
    MATCH (e:Event)-[:LOCATED_AT]->(l:Location {district: $district})
    MATCH (e)<-[:FUNDED_BY]-(f:FinancialEntity)<-[:CONTROLS]-(ta:ThreatActor)
    WHERE e.date > date() - duration($period)
    RETURN ta, f, e, l
"""

GET_COMMUNITY_CLUSTERS = """
    CALL gds.louvain.stream('threat_network')
    YIELD nodeId, communityId
    RETURN gds.util.asNode(nodeId).name AS actor,
           gds.util.asNode(nodeId).risk_score AS risk,
           communityId
    ORDER BY communityId, risk DESC
"""

GET_EVENT_TIMELINE = """
    MATCH (e:Event)-[:LOCATED_AT]->(l:Location)
    WHERE ($state IS NULL OR l.state = $state)
    AND e.date >= date($start_date)
    AND e.date <= date($end_date)
    RETURN e.date AS date, e.type AS type, e.casualties AS casualties,
           l.district AS district, l.state AS state, e.source AS source
    ORDER BY e.date
"""