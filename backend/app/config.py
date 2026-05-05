# app/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List, Optional, Any
from pydantic import field_validator

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "BharatSangam AI"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str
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
    DATABASE_URL: str
    NEO4J_URI: str
    NEO4J_USER: str
    NEO4J_PASSWORD: str
    QDRANT_HOST: str = "localhost"
    QDRANT_PORT: int = 6333
    QDRANT_COLLECTION_DOCS: str = "bharatsangam_documents" # Required by VectorStore init
    QDRANT_COLLECTION_ENTITIES: str = "bharatsangam_entities" # Required by VectorStore init
    REDIS_URL: str

    # AI
    ANTHROPIC_API_KEY: str
    ANTHROPIC_MODEL: str = "claude-sonnet-4-20250514"
    EMBEDDING_MODEL: str = "intfloat/multilingual-e5-large"
    EMBEDDING_DIM: int = 1024
    THREAT_MODEL_PATH: str = "/app/models/threat_xgboost.json"

    # Data Sources
    TWITTER_BEARER_TOKEN: str = ""
    NEWS_API_KEY: str = ""

    # Privacy
    DP_EPSILON: float = 1.0
    PSEUDONYM_SALT: str

    # JWT
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRY_MINUTES: int = 15

settings = Settings()
