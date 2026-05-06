import asyncio

import pandas as pd

from app.graph.client import SovereignGraphClient
from app.saf import SAFContext
from app.services.vector_store import VectorStoreService


async def load_gtd(file_path: str, india_only: bool = True):
    print(f"Loading GTD data from {file_path}...")
    try:
        df = pd.read_csv(file_path, encoding="ISO-8859-1")
    except FileNotFoundError:
        print(f"Error: {file_path} not found. Please download it and place it in the raw data directory.")
        return

    if india_only:
        df = df[df["country_txt"] == "India"]

    print(f"Filtered records: {len(df)}")
    print("Processing batches through SAF...")
    context = SAFContext(
        user_id="gtd_loader",
        tier=4,
        clearance_level=4,
        purpose_code="BATCH_INGESTION",
        session_id="gtd-loader",
        endpoint="pipeline.gtd_loader",
    )
    graph = SovereignGraphClient()
    vector = VectorStoreService()
    for _, row in df.head(1000).iterrows():
        props = {
            "name": str(row.get("eventid", "")),
            "date": f"{int(row.get('iyear', 1970))}-{int(row.get('imonth', 1) or 1):02d}-{int(row.get('iday', 1) or 1):02d}",
            "type": str(row.get("attacktype1_txt", "unknown")),
            "country": str(row.get("country_txt", "India")),
            "region": str(row.get("region_txt", "")),
            "district": str(row.get("provstate", "")),
            "lat": float(row.get("latitude", 0) or 0),
            "lon": float(row.get("longitude", 0) or 0),
            "casualties": float(row.get("nkill", 0) or 0),
            "source": "GTD",
        }
        node = await graph.create_node("Incident", props, context, classification=1)
        await vector.upsert(
            "bharatsangam_documents",
            f"gtd:{row.get('eventid')}",
            " ".join(str(v) for v in props.values()),
            None,
            {"source": "GTD", "node_id": node["id"]},
            context,
            classification=1,
        )

    print("GTD ingestion complete")


if __name__ == "__main__":
    import sys

    path = sys.argv[1] if len(sys.argv) > 1 else "/app/data/raw/gtd.csv"
    asyncio.run(load_gtd(path))
