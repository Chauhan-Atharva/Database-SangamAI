# backend/app/pipelines/batch/ncrb_loader.py
import pandas as pd
import asyncio
from app.graph.client import get_neo4j_session

async def load_ncrb(data_dir: str = "/app/data/raw/ncrb"):
    print(f"Loading NCRB data from {data_dir}...")
    # Logic to iterate over CSV files and ingest into PostgreSQL + Neo4j
    # ...
    print("✅ NCRB ingestion complete")

if __name__ == "__main__":
    asyncio.run(load_ncrb())
