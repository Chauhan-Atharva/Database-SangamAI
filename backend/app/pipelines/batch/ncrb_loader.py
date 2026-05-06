import asyncio
from pathlib import Path

import pandas as pd

from app.graph.client import SovereignGraphClient
from app.saf import SAFContext


async def load_ncrb(data_dir: str = "/app/data/raw/ncrb"):
    print(f"Loading NCRB data from {data_dir}...")
    context = SAFContext(
        user_id="ncrb_loader",
        tier=4,
        clearance_level=4,
        purpose_code="BATCH_INGESTION",
        session_id="ncrb-loader",
        endpoint="pipeline.ncrb_loader",
    )
    graph = SovereignGraphClient()
    for file_path in Path(data_dir).glob("*.csv"):
        df = pd.read_csv(file_path)
        for _, row in df.head(1000).iterrows():
            await graph.create_node(
                "Incident",
                {
                    "name": str(row.get("district", row.get("District", file_path.stem))),
                    "source": "NCRB",
                    "dataset": file_path.name,
                    "raw": {str(k): str(v) for k, v in row.to_dict().items()},
                },
                context,
                classification=1,
            )
    print("NCRB ingestion complete")


if __name__ == "__main__":
    asyncio.run(load_ncrb())
