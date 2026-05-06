import time
from typing import Any, Optional


class CacheService:
    """In-process LRU-style cache used behind the SAF boundary for local dev."""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(CacheService, cls).__new__(cls)
            cls._instance._store = {}
        return cls._instance

    @classmethod
    def get_instance(cls):
        return cls()

    async def ping(self) -> bool:
        return True

    async def get(self, key: str) -> Optional[Any]:
        item = self._store.get(key)
        if not item:
            return None
        value, expires_at = item
        if expires_at and expires_at < time.time():
            self._store.pop(key, None)
            return None
        return value

    async def set(self, key: str, value: Any, ex: int = None, ttl: int = None) -> None:
        seconds = ttl if ttl is not None else ex
        expires_at = time.time() + seconds if seconds else None
        self._store[key] = (value, expires_at)
