import asyncpg
from typing import Any, Iterable, Optional

from app.config import settings


class Database:
    _pool: Optional[asyncpg.Pool] = None

    @classmethod
    async def connect(cls) -> None:
        if cls._pool is None:
            cls._pool = await asyncpg.create_pool(
                dsn=settings.DATABASE_URL,
                min_size=1,
                max_size=settings.POSTGRES_POOL_SIZE,
            )

    @classmethod
    async def close(cls) -> None:
        if cls._pool is not None:
            await cls._pool.close()
            cls._pool = None

    @classmethod
    async def fetch(cls, query: str, *args: Any) -> list[asyncpg.Record]:
        await cls.connect()
        assert cls._pool is not None
        async with cls._pool.acquire() as conn:
            return await conn.fetch(query, *args)

    @classmethod
    async def fetchrow(cls, query: str, *args: Any) -> Optional[asyncpg.Record]:
        await cls.connect()
        assert cls._pool is not None
        async with cls._pool.acquire() as conn:
            return await conn.fetchrow(query, *args)

    @classmethod
    async def execute(cls, query: str, *args: Any) -> str:
        await cls.connect()
        assert cls._pool is not None
        async with cls._pool.acquire() as conn:
            return await conn.execute(query, *args)

    @classmethod
    async def execute_many(cls, statements: Iterable[str]) -> None:
        await cls.connect()
        assert cls._pool is not None
        async with cls._pool.acquire() as conn:
            async with conn.transaction():
                for statement in statements:
                    if statement.strip():
                        await conn.execute(statement)
