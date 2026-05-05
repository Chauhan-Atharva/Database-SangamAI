# app/graph/ontology.py
from app.graph.client import Neo4jClient

async def initialize_schema():
    """Create constraints and indexes in Neo4j."""
    client = Neo4jClient()
    queries = [
        "CREATE CONSTRAINT IF NOT EXISTS FOR (p:Person) REQUIRE p.id IS UNIQUE",
        "CREATE CONSTRAINT IF NOT EXISTS FOR (e:Event) REQUIRE e.id IS UNIQUE",
        "CREATE CONSTRAINT IF NOT EXISTS FOR (l:Location) REQUIRE l.h3_index IS UNIQUE",
        "CREATE INDEX IF NOT EXISTS FOR (e:Event) ON (e.timestamp)",
    ]
    for query in queries:
        try:
            await client.execute_query(query)
        except Exception as e:
            print(f"⚠️ Could not create constraint: {e}")
    print("✅ Neo4j ontology initialized")
