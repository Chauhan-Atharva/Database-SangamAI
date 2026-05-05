# app/graph/client.py
from neo4j import AsyncGraphDatabase
from app.config import settings

class Neo4jClient:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(Neo4jClient, cls).__new__(cls)
            cls._instance.driver = AsyncGraphDatabase.driver(
                settings.NEO4J_URI,
                auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
            )
        return cls._instance

    async def close(self):
        await self.driver.close()

    async def execute_query(self, query: str, parameters: dict = None):
        async with self.driver.session() as session:
            result = await session.run(query, parameters)
            return await result.data()

async def get_neo4j_session():
    client = Neo4jClient()
    async with client.driver.session() as session:
        yield session
