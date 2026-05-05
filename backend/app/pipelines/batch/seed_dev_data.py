# app/pipelines/batch/seed_dev_data.py
import asyncio
from app.graph.client import Neo4jClient
from app.services.vector_store import VectorStore

async def seed():
    print("🌱 Seeding BharatSangam AI development data...")
    # Graph seeding
    # Vector seeding
    print("✅ Seeding complete.")

if __name__ == "__main__":
    asyncio.run(seed())
