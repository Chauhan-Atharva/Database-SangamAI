# app/services/cache.py
import redis.asyncio as redis
from app.config import settings

class CacheService:
    _instance = None

    def __init__(self):
        self.client = redis.from_url(settings.REDIS_URL, decode_responses=True)

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    async def ping(self):
        return await self.client.ping()

    async def get(self, key: str):
        return await self.client.get(key)

    async def set(self, key: str, value: str, ex: int = None):
        await self.client.set(key, value, ex=ex)
