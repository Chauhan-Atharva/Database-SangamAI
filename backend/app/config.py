# app/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional, Any
from pydantic import field_validator

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "BharatSangam AI"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "dev-secret-change-me"
    ALLOWED_ORIGINS: Any = ["http://localhost:3000"]

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def parse_allowed_origins(cls, v: Any) -> List[str]:
        if isinstance(v, str):
            import json
            try:
                return json.loads(v)
            except:
                return [i.strip() for i in v.split(",") if i.strip()]
        return v

    # Databases
    DATABASE_URL: str = "postgresql://sangam:sangam@localhost:5432/sangam"
    POSTGRES_POOL_SIZE: int = 10
    KAFKA_BOOTSTRAP_SERVERS: str = "localhost:29092"

    # Sovereign Access Fabric keys. Replace both in production/HSM.
    SAF_ENCRYPTION_KEY: str = "dev-saf-encryption-key-change-me"
    SAF_HMAC_KEY: str = "dev-saf-hmac-key-change-me"

    # Legacy values remain optional so old .env files continue to load, but
    # core graph/vector/cache paths no longer require Neo4j, Qdrant, or Redis.
    NEO4J_URI: str = ""
    NEO4J_USER: str = ""
    NEO4J_PASSWORD: str = ""
    QDRANT_HOST: str = "localhost"
    QDRANT_PORT: int = 6333
    QDRANT_COLLECTION_DOCS: str = "bharatsangam_documents"
    QDRANT_COLLECTION_ENTITIES: str = "bharatsangam_entities"
    REDIS_URL: str = ""

    # AI
    ANTHROPIC_API_KEY: str = ""
    ANTHROPIC_MODEL: str = "claude-sonnet-4-20250514"
    EMBEDDING_MODEL: str = "intfloat/multilingual-e5-large"
    EMBEDDING_DIM: int = 1024
    THREAT_MODEL_PATH: str = "/app/models/threat_xgboost.json"

    # Data Sources
    TWITTER_BEARER_TOKEN: str = ""
    NEWS_API_KEY: str = ""

    # Privacy
    DP_EPSILON: float = 1.0
    PSEUDONYM_SALT: str = "dev-pseudonym-salt-change-me"

    # JWT
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRY_MINUTES: int = 15

settings = Settings()
