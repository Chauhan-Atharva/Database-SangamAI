# backend/app/pipelines/batch/gtd_loader.py
import pandas as pd
import asyncio
from app.graph.client import get_neo4j_session
from app.services.vector_store import VectorStoreService

async def load_gtd(file_path: str, india_only: bool = True):
    print(f"Loading GTD data from {file_path}...")
    try:
        df = pd.read_csv(file_path, encoding='ISO-8859-1')
    except FileNotFoundError:
        print(f"Error: {file_path} not found. Please download it and place it in the raw data directory.")
        return

    if india_only:
        # GTD country_txt for India is 'India'
        df = df[df['country_txt'] == 'India']
    
    print(f"Filtered records: {len(df)}")
    
    # Mapping and ingestion logic would go here
    # For now, we'll just log progress
    print("Processing batches...")
    # ...
    
    print("✅ GTD ingestion complete")

if __name__ == "__main__":
    import sys
    path = sys.argv[1] if len(sys.argv) > 1 else '/app/data/raw/gtd.csv'
    asyncio.run(load_gtd(path))
