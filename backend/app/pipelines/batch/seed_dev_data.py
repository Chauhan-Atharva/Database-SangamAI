import asyncio

from app.graph.client import SovereignGraphClient
from app.graph.ontology import initialize_schema
from app.saf import SAFContext
from app.services.vector_store import VectorStoreService


async def seed():
    print("Seeding BharatSangam AI sovereign data layer...")
    await initialize_schema()
    context = SAFContext(
        user_id="seed_dev_data",
        tier=4,
        clearance_level=4,
        purpose_code="DEV_SEED",
        session_id="dev-seed",
        endpoint="pipeline.seed_dev_data",
    )
    graph = SovereignGraphClient()
    vector = VectorStoreService()

    location = await graph.create_node(
        "Location",
        {"name": "Kupwara", "district": "Kupwara", "state": "Jammu and Kashmir", "h3_hex": "8828308281fffff"},
        context,
        classification=1,
    )
    incident = await graph.create_node(
        "Incident",
        {
            "name": "Border North suspicious movement",
            "type": "surveillance_alert",
            "severity": 3,
            "risk_score": 0.82,
            "source_document_id": "seed_doc_001",
        },
        context,
        classification=2,
    )
    actor = await graph.create_node(
        "Actor",
        {"name": "Target Entity", "risk_score": 0.76, "source_document_id": "seed_doc_001"},
        context,
        classification=2,
    )
    await graph.create_edge(incident["node_id"], location["node_id"], "OCCURRED_AT", {}, context, classification=2)
    await graph.create_edge(actor["node_id"], incident["node_id"], "INVOLVED_IN", {"confidence": 0.64}, context, classification=2)
    await vector.upsert(
        "bharatsangam_documents",
        "seed_doc_001",
        "Seed intelligence document: suspicious movement near Kupwara linked to a target entity.",
        None,
        {"region": "Kupwara", "tier_required": 2},
        context,
        classification=2,
    )
    print("Seeding complete.")


if __name__ == "__main__":
    asyncio.run(seed())
