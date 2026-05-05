# app/services/vector_store.py
from qdrant_client import AsyncQdrantClient
from app.config import settings

class VectorStoreService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(VectorStoreService, cls).__new__(cls)
            cls._instance.client = AsyncQdrantClient(
                host=settings.QDRANT_HOST,
                port=settings.QDRANT_PORT
            )
        return cls._instance

    async def search(self, collection: str, query_vector: list, limit: int = 5):
        return await self.client.search(
            collection_name=collection,
            query_vector=query_vector,
            limit=limit
        )

    async def initialize_collections(self):
        """Create collections if they don't exist."""
        collections = [
            settings.QDRANT_COLLECTION_DOCS,
            settings.QDRANT_COLLECTION_ENTITIES
        ]
        for coll in collections:
            exists = await self.client.collection_exists(coll)
            if not exists:
                await self.client.create_collection(
                    collection_name=coll,
                    vectors_config={"size": settings.EMBEDDING_DIM, "distance": "Cosine"}
                )
        print("✅ Qdrant collections initialized")
