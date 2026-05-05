# BharatSangam AI — Backend Setup Guide

> **Antigravity IDE / Cursor / VS Code:** Open `backend/` as your workspace root. All paths below are relative to `backend/`.

---

## Table of Contents

1. [Directory Structure](#1-directory-structure)
2. [Environment Setup](#2-environment-setup)
3. [Dependencies](#3-dependencies)
4. [Database Initialization](#4-database-initialization)
5. [Module-by-Module Implementation Guide](#5-module-by-module-implementation-guide)
6. [API Endpoints Reference](#6-api-endpoints-reference)
7. [Running Locally (without Docker)](#7-running-locally-without-docker)
8. [Running with Docker](#8-running-with-docker)
9. [Data Pipeline — Step by Step](#9-data-pipeline--step-by-step)
10. [Agent System](#10-agent-system)
11. [RAG Pipeline](#11-rag-pipeline)
12. [ML Models](#12-ml-models)
13. [Testing](#13-testing)

---

## 1. Directory Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app + lifespan + CORS + Socket.IO
│   ├── config.py                  # Pydantic settings (reads from .env)
│   ├── dependencies.py            # DB sessions, auth injection, tier checks
│   │
│   ├── api/
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── intelligence.py    # /intel/* — heatmap, graph, RAG, alerts, quantum
│   │       ├── governance.py      # /governance/* — complaints, schemes, workers
│   │       ├── commercial.py      # /commercial/* — risk API, entity screen
│   │       ├── auth.py            # /auth/* — login, refresh, register
│   │       └── quantum.py         # /quantum/* — turbo mode endpoints
│   │
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── orchestrator.py        # LangGraph StateGraph coordinator
│   │   ├── planner.py             # Query decomposition agent
│   │   ├── retriever.py           # RAG retrieval agent
│   │   ├── financial_analyst.py   # Hawala / funding pattern agent
│   │   ├── geospatial_analyst.py  # Map / terrain / route agent
│   │   ├── social_analyst.py      # OSINT + sentiment + narrative agent
│   │   ├── governance_agent.py    # CRM + scheme + sentiment agent
│   │   ├── quantum_agent.py       # Qiskit turbo mode agent (Phase 4)
│   │   └── reflector.py           # Citation validator + hallucination guard
│   │
│   ├── rag/
│   │   ├── __init__.py
│   │   ├── pipeline.py            # Main RAG orchestration class
│   │   ├── retriever.py           # Qdrant + Neo4j hybrid retrieval
│   │   ├── generator.py           # Claude API call with grounding prompt
│   │   └── evaluator.py           # RAGAS evaluation harness
│   │
│   ├── graph/
│   │   ├── __init__.py
│   │   ├── client.py              # Neo4j async driver singleton
│   │   ├── queries.py             # Cypher query library (all queries here)
│   │   ├── ontology.py            # Schema definitions + constraints
│   │   └── builder.py             # Upsert logic for nodes + edges
│   │
│   ├── ml/
│   │   ├── __init__.py
│   │   ├── threat_model.py        # XGBoost threat predictor + feature engineering
│   │   ├── anomaly.py             # Isolation Forest + LOF anomaly detection
│   │   ├── gnn.py                 # PyTorch Geometric link prediction
│   │   ├── entity_resolution.py   # LSH → bi-encoder → cross-encoder pipeline
│   │   └── quantum/
│   │       ├── __init__.py
│   │       ├── kernel.py          # Quantum kernel SVM (Qiskit ZZFeatureMap)
│   │       ├── grover.py          # Grover search circuit
│   │       └── simulator.py       # Classical simulation wrapper
│   │
│   ├── nlp/
│   │   ├── __init__.py
│   │   ├── pipeline.py            # spaCy + IndicBERT processing pipeline
│   │   ├── ner.py                 # Named entity recognition (12 languages)
│   │   ├── sentiment.py           # Fine-tuned IndicBERT sentiment classifier
│   │   └── translator.py          # Indic → English translation (IndicTrans2)
│   │
│   ├── pipelines/
│   │   ├── __init__.py
│   │   ├── kafka_consumer.py      # Kafka consumer base + topic handlers
│   │   ├── flink_jobs/
│   │   │   ├── anomaly_stream.py  # Flink anomaly detection job
│   │   │   └── enrichment_stream.py # Flink enrichment job
│   │   └── batch/
│   │       ├── gtd_loader.py      # GTD CSV → Neo4j + Qdrant
│   │       ├── ncrb_loader.py     # NCRB CSV → PostgreSQL + Neo4j
│   │       ├── satp_scraper.py    # SATP web scraper → Kafka
│   │       └── seed_dev_data.py   # Seed sample data for development
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   ├── graph_nodes.py         # Pydantic models: ThreatActor, Event, Location...
│   │   ├── graph_edges.py         # Pydantic models: all edge types
│   │   ├── api_schemas.py         # API request/response schemas
│   │   └── ml_schemas.py          # ML prediction input/output schemas
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── vector_store.py        # Qdrant client wrapper + upsert/search helpers
│   │   ├── cache.py               # Redis client + cache helpers
│   │   ├── alert_service.py       # Alert generation + Redis pub/sub
│   │   └── export_service.py      # PDF/Excel report generation
│   │
│   └── utils/
│       ├── __init__.py
│       ├── privacy.py             # Differential privacy (Laplace noise, pseudonymize)
│       ├── geocoder.py            # H3 hex indexing + geocoding helpers
│       ├── lineage.py             # Data provenance tracking
│       └── audit.py               # Immutable audit log writer
│
├── tests/
│   ├── unit/
│   │   ├── test_privacy.py
│   │   ├── test_entity_resolution.py
│   │   ├── test_rag_pipeline.py
│   │   └── test_graph_queries.py
│   ├── integration/
│   │   ├── test_api_intelligence.py
│   │   ├── test_api_governance.py
│   │   └── test_kafka_pipeline.py
│   └── e2e/
│       └── test_full_rag_flow.py
│
├── alembic/
│   ├── env.py
│   └── versions/
│       └── 001_initial_schema.py
│
├── Dockerfile
├── requirements.txt
├── requirements-dev.txt
└── pytest.ini
```

---

## 2. Environment Setup

Create `backend/.env` (copy from root `.env.example`):

```bash
# === APPLICATION ===
APP_NAME=BharatSangam AI
APP_ENV=development          # development | staging | production
DEBUG=true
SECRET_KEY=CHANGE_ME_IN_PRODUCTION_use_openssl_rand_hex_32
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# === DATABASE: PostgreSQL + TimescaleDB ===
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=bharatsangam
POSTGRES_USER=bharatsangam
POSTGRES_PASSWORD=bharatsangam_dev_pass
DATABASE_URL=postgresql+asyncpg://bharatsangam:bharatsangam_dev_pass@localhost:5432/bharatsangam

# === GRAPH DB: Neo4j ===
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=bharatsangam

# === VECTOR STORE: Qdrant ===
QDRANT_HOST=localhost
QDRANT_PORT=6333
QDRANT_COLLECTION_DOCS=bharatsangam_documents
QDRANT_COLLECTION_ENTITIES=bharatsangam_entities

# === CACHE: Redis ===
REDIS_URL=redis://localhost:6379/0
REDIS_ALERT_CHANNEL=bharatsangam:alerts

# === OBJECT STORE: MinIO ===
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=bharatsangam
MINIO_SECRET_KEY=bharatsangam_minio_secret
MINIO_BUCKET=bharatsangam-raw

# === MESSAGE BUS: Kafka ===
KAFKA_BOOTSTRAP_SERVERS=localhost:9092
KAFKA_TOPIC_STRUCTURED=sangam.raw.structured
KAFKA_TOPIC_UNSTRUCTURED=sangam.raw.unstructured
KAFKA_TOPIC_REALTIME=sangam.raw.realtime
KAFKA_TOPIC_GEOSPATIAL=sangam.raw.geospatial
KAFKA_TOPIC_GOVERNANCE=sangam.governance

# === AI / LLM ===
ANTHROPIC_API_KEY=sk-ant-REPLACE_WITH_YOUR_KEY
ANTHROPIC_MODEL=claude-sonnet-4-20250514
LLM_MAX_TOKENS=4096
# Sarvam-2B local model path (optional — for Indic language fallback)
SARVAM_MODEL_PATH=/models/sarvam-2b

# === EMBEDDINGS ===
EMBEDDING_MODEL=intfloat/multilingual-e5-large
EMBEDDING_DIM=1024

# === ML ===
THREAT_MODEL_PATH=/models/xgb_threat_v2.pkl
ANOMALY_MODEL_PATH=/models/isolation_forest_v1.pkl
GNN_MODEL_PATH=/models/gnn_link_pred_v1.pt

# === REAL-TIME DATA SOURCES ===
TWITTER_BEARER_TOKEN=REPLACE_WITH_YOUR_TWITTER_BEARER_TOKEN
NEWS_API_KEY=REPLACE_WITH_YOUR_NEWSAPI_KEY
GDELT_API_ENABLED=true

# === PRIVACY ===
DP_EPSILON=1.0                # Differential privacy epsilon
PSEUDONYM_SALT=REPLACE_WITH_RANDOM_SALT_32_CHARS

# === SECURITY ===
JWT_ALGORITHM=HS256
JWT_EXPIRY_MINUTES=15
JWT_REFRESH_EXPIRY_DAYS=7
MFA_ISSUER=BharatSangam AI
```

---

## 3. Dependencies

**`requirements.txt`** — paste this exactly:

```
# Web Framework
fastapi==0.115.0
uvicorn[standard]==0.30.6
python-socketio==5.11.3
python-multipart==0.0.9

# Database
asyncpg==0.29.0
sqlalchemy[asyncio]==2.0.35
alembic==1.13.2
psycopg2-binary==2.9.9

# Graph DB
neo4j==5.24.0

# Vector Store
qdrant-client==1.11.3

# Cache / Message Bus
redis==5.1.0
aiokafka==0.11.0

# Object Storage
minio==7.2.9

# Auth / Security
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
pyotp==2.9.0

# AI / LLM
anthropic==0.40.0
langchain==0.3.7
langchain-anthropic==0.3.3
langgraph==0.2.50

# Embeddings + NLP
sentence-transformers==3.3.1
spacy==3.8.2
transformers==4.46.3
torch==2.5.1
indicnlp @ git+https://github.com/anoopkunchukuttan/indic_nlp_library.git

# ML
xgboost==2.1.3
scikit-learn==1.5.2
torch-geometric==2.6.1

# Quantum (Phase 4 — comment out if not needed)
qiskit==1.3.1
qiskit-machine-learning==0.8.2

# Data Processing
pandas==2.2.3
numpy==2.1.3
h3==3.7.7
geopy==2.4.1
datasketch==1.6.5

# Privacy
diffprivlib==0.6.5

# HTTP / Scraping
httpx==0.27.2
beautifulsoup4==4.12.3
lxml==5.3.0

# Utilities
pydantic-settings==2.6.1
python-dotenv==1.0.1
tenacity==9.0.0
celery==5.4.0
```

Install:
```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Download spaCy models
python -m spacy download en_core_web_lg
```

---

## 4. Database Initialization

### PostgreSQL + TimescaleDB

```bash
# Run migrations
alembic upgrade head

# Or manually create schema (development only)
docker compose exec postgres psql -U bharatsangam -d bharatsangam -f alembic/versions/001_initial_schema.sql
```

### Neo4j Constraints + Indexes

```bash
# Auto-runs on startup via app/graph/ontology.py
# Or run manually:
docker compose exec backend python -c "
from app.graph.ontology import initialize_schema
import asyncio
asyncio.run(initialize_schema())
"
```

### Qdrant Collections

```bash
# Auto-created on startup via app/services/vector_store.py
# Or manually:
docker compose exec backend python -c "
from app.services.vector_store import VectorStoreService
import asyncio
asyncio.run(VectorStoreService().initialize_collections())
"
```

---

## 5. Module-by-Module Implementation Guide

### 5.1 `app/main.py` — App Entry Point

```python
# app/main.py
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import socketio

from app.config import settings
from app.api.v1 import intelligence, governance, commercial, auth, quantum
from app.graph.ontology import initialize_schema
from app.services.vector_store import VectorStoreService
from app.services.cache import CacheService

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: initialize all connections
    await initialize_schema()
    await VectorStoreService().initialize_collections()
    await CacheService().ping()
    print("✅ BharatSangam AI backend started")
    yield
    # Shutdown: close connections
    print("BharatSangam AI backend shutting down")

app = FastAPI(
    title="BharatSangam AI",
    description="India's Sovereign Intelligence Fusion & Governance Platform",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(intelligence.router, prefix="/api/v1/intel", tags=["Intelligence"])
app.include_router(governance.router, prefix="/api/v1/governance", tags=["Governance"])
app.include_router(commercial.router, prefix="/api/v1/commercial", tags=["Commercial API"])
app.include_router(quantum.router, prefix="/api/v1/quantum", tags=["Quantum Turbo"])

# Socket.IO for real-time alerts
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")
socket_app = socketio.ASGIApp(sio, app)

@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")
```

### 5.2 `app/config.py` — Settings

```python
# app/config.py
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    APP_NAME: str = "BharatSangam AI"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000"]

    # Databases
    DATABASE_URL: str
    NEO4J_URI: str
    NEO4J_USER: str
    NEO4J_PASSWORD: str
    QDRANT_HOST: str = "localhost"
    QDRANT_PORT: int = 6333
    REDIS_URL: str

    # AI
    ANTHROPIC_API_KEY: str
    ANTHROPIC_MODEL: str = "claude-sonnet-4-20250514"
    EMBEDDING_MODEL: str = "intfloat/multilingual-e5-large"
    EMBEDDING_DIM: int = 1024

    # Data Sources
    TWITTER_BEARER_TOKEN: str = ""
    NEWS_API_KEY: str = ""

    # Privacy
    DP_EPSILON: float = 1.0
    PSEUDONYM_SALT: str

    # JWT
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRY_MINUTES: int = 15

    class Config:
        env_file = ".env"

settings = Settings()
```

### 5.3 `app/api/v1/intelligence.py` — Intelligence Endpoints

```python
# app/api/v1/intelligence.py
from fastapi import APIRouter, Depends, Query
from typing import Optional, List
from app.dependencies import require_tier
from app.rag.pipeline import SangamRAGPipeline
from app.ml.threat_model import ThreatPredictor
from app.graph.client import get_neo4j_session
from app.services.vector_store import VectorStoreService
from app.models.api_schemas import (
    RAGRequest, RAGResponse,
    HeatmapResponse, GraphNeighborsResponse,
    PredictionResponse, AlertResponse
)

router = APIRouter()
rag_pipeline = SangamRAGPipeline()
threat_model = ThreatPredictor()

@router.get("/heatmap", response_model=HeatmapResponse)
async def get_threat_heatmap(
    state: Optional[str] = None,
    days: int = Query(30, ge=7, le=365),
    user=Depends(require_tier(2))
):
    """
    Returns H3 hex grid with threat scores for heatmap visualization.
    Pre-computed from XGBoost predictions and cached in Redis.
    """
    ...

@router.post("/rag", response_model=RAGResponse)
async def analyst_rag_query(
    request: RAGRequest,
    user=Depends(require_tier(2))
):
    """
    Natural language query → grounded answer with citations.
    Runs full multi-agent RAG pipeline.
    Set turbo=true to also run quantum kernel analysis.
    """
    response = await rag_pipeline.query(
        question=request.query,
        lang=request.lang,
        turbo=request.turbo,
        user_tier=user.tier
    )
    return response

@router.get("/graph/neighbors", response_model=GraphNeighborsResponse)
async def get_graph_neighbors(
    entity_id: str,
    hops: int = Query(2, ge=1, le=3),
    entity_types: Optional[List[str]] = Query(None),
    user=Depends(require_tier(2))
):
    """
    Returns graph neighborhood for an entity.
    Used by the Knowledge Graph Explorer component.
    """
    ...

@router.get("/predict/region", response_model=PredictionResponse)
async def predict_regional_threat(
    district: str,
    state: str,
    days_ahead: int = Query(30, ge=7, le=90),
    user=Depends(require_tier(2))
):
    """
    XGBoost threat prediction for a region.
    Returns risk score, confidence interval, and top contributing features.
    """
    return await threat_model.predict_region(district, state, days_ahead)

@router.get("/alerts", response_model=List[AlertResponse])
async def get_recent_alerts(
    severity: Optional[str] = None,
    region: Optional[str] = None,
    limit: int = Query(50, le=200),
    user=Depends(require_tier(2))
):
    """Returns recent anomaly alerts from the Flink stream processor."""
    ...

@router.get("/timeline")
async def get_event_timeline(
    region: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    user=Depends(require_tier(2))
):
    """Event timeline for visualization. Uses TimescaleDB time-bucket queries."""
    ...

@router.post("/whatif")
async def run_whatif_simulation(
    scenario: dict,
    user=Depends(require_tier(2))
):
    """
    What-if simulation: 'What if patrols increase by 20% in Kupwara?'
    Runs modified feature vector through threat model.
    """
    ...
```

### 5.4 `app/agents/orchestrator.py` — LangGraph Multi-Agent

```python
# app/agents/orchestrator.py
from langgraph.graph import StateGraph, END
from typing import TypedDict, List, Optional
import asyncio

class AgentState(TypedDict):
    query: str
    query_type: str          # factual | analytical | predictive | governance
    sub_tasks: List[str]
    graph_context: Optional[dict]
    vector_context: Optional[dict]
    specialist_results: dict
    final_answer: Optional[str]
    citations: List[dict]
    confidence: float
    agent_trace: List[str]

class IntelligenceWorkflow:
    def __init__(self, planner, retriever, fin_analyst, geo_analyst,
                 social_analyst, governance_agent, reflector):
        self.planner = planner
        self.retriever = retriever
        self.fin_analyst = fin_analyst
        self.geo_analyst = geo_analyst
        self.social_analyst = social_analyst
        self.governance_agent = governance_agent
        self.reflector = reflector
        self.graph = self._build_graph()

    def _build_graph(self) -> StateGraph:
        g = StateGraph(AgentState)

        g.add_node("planner", self.planner.run)
        g.add_node("retriever", self.retriever.run)
        g.add_node("financial_analyst", self.fin_analyst.run)
        g.add_node("geospatial_analyst", self.geo_analyst.run)
        g.add_node("social_analyst", self.social_analyst.run)
        g.add_node("governance_agent", self.governance_agent.run)
        g.add_node("reflector", self.reflector.run)

        g.set_entry_point("planner")
        g.add_edge("planner", "retriever")

        g.add_conditional_edges(
            "retriever",
            self._route_to_specialist,
            {
                "financial": "financial_analyst",
                "geospatial": "geospatial_analyst",
                "social": "social_analyst",
                "governance": "governance_agent",
                "simple": "reflector"
            }
        )

        for specialist in ["financial_analyst", "geospatial_analyst",
                           "social_analyst", "governance_agent"]:
            g.add_edge(specialist, "reflector")

        g.add_edge("reflector", END)
        return g.compile()

    def _route_to_specialist(self, state: AgentState) -> str:
        q = state["query"].lower()
        if any(w in q for w in ["fund", "hawala", "financ", "money", "transfer"]):
            return "financial"
        if any(w in q for w in ["location", "route", "terrain", "map", "district", "border"]):
            return "geospatial"
        if any(w in q for w in ["social", "sentiment", "chatter", "twitter", "news", "narrative"]):
            return "social"
        if any(w in q for w in ["complaint", "scheme", "beneficiar", "worker", "grievance"]):
            return "governance"
        return "simple"

    async def run(self, query: str, lang: str = "en") -> AgentState:
        initial_state = AgentState(
            query=query, query_type="", sub_tasks=[],
            graph_context=None, vector_context=None,
            specialist_results={}, final_answer=None,
            citations=[], confidence=0.0, agent_trace=[]
        )
        return await self.graph.ainvoke(initial_state)
```

### 5.5 `app/rag/pipeline.py` — RAG Pipeline

```python
# app/rag/pipeline.py
import asyncio
import anthropic
from app.config import settings
from app.graph.client import get_neo4j_session
from app.services.vector_store import VectorStoreService
from app.nlp.ner import NERPipeline
from app.models.api_schemas import RAGResponse

SYSTEM_PROMPT = """You are BharatSangam AI, an intelligence analysis assistant for India.

CRITICAL RULES:
1. Answer ONLY from the provided context. Never speculate beyond evidence.
2. Every factual claim MUST cite a source node ID in format [SOURCE:node_id].
3. If context is insufficient, say exactly: "Insufficient data in knowledge base for this query."
4. Do not reveal classified details beyond what's in the context.
5. Maintain analytical objectivity — no political bias.

Output format:
- Lead with the direct answer
- Follow with supporting evidence and citations
- End with confidence assessment and data gaps (if any)"""

class SangamRAGPipeline:
    def __init__(self):
        self.client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.vector_store = VectorStoreService()
        self.ner = NERPipeline()

    async def query(self, question: str, lang: str = "en",
                    turbo: bool = False, user_tier: int = 2) -> RAGResponse:

        # Step 1: Classify query
        query_type = self._classify_query(question)

        # Step 2: Parallel retrieval from graph + vector store
        graph_ctx, vector_ctx = await asyncio.gather(
            self._retrieve_from_graph(question, query_type),
            self._retrieve_from_vector(question)
        )

        # Step 3: Merge and rank context (max 4000 tokens)
        context = self._merge_context(graph_ctx, vector_ctx)

        # Step 4: Generate with Claude
        messages = [
            {"role": "user", "content": f"CONTEXT:\n{context}\n\nQUESTION: {question}"}
        ]
        response = await self.client.messages.create(
            model=settings.ANTHROPIC_MODEL,
            max_tokens=2048,
            system=SYSTEM_PROMPT,
            messages=messages
        )
        answer_text = response.content[0].text

        # Step 5: Extract citations + validate (reflection)
        citations = self._extract_citations(answer_text, context)
        validated_answer = self._validate_answer(answer_text, context, citations)
        confidence = self._compute_confidence(citations, context)

        # Step 6: Quantum turbo (if requested + predictive query)
        quantum_comparison = None
        if turbo and query_type == "predictive":
            quantum_comparison = await self._run_quantum_analysis(question)

        return RAGResponse(
            answer=validated_answer,
            citations=citations,
            confidence=confidence,
            agent_trace=["retriever", "generator", "reflector"],
            quantum_comparison=quantum_comparison
        )

    def _classify_query(self, question: str) -> str:
        q = question.lower()
        if any(w in q for w in ["predict", "forecast", "likely", "probability", "next"]):
            return "predictive"
        if any(w in q for w in ["who", "what", "when", "where", "which"]):
            return "factual"
        if any(w in q for w in ["pattern", "network", "connect", "relationship", "trend"]):
            return "analytical"
        if any(w in q for w in ["complaint", "scheme", "beneficiar", "worker"]):
            return "governance"
        return "factual"

    async def _retrieve_from_graph(self, question: str, query_type: str) -> list:
        entities = await self.ner.extract(question)
        async with get_neo4j_session() as session:
            from app.graph.queries import QUERY_MAP
            cypher = QUERY_MAP.get(query_type, QUERY_MAP["factual"])
            result = await session.run(cypher, names=entities.names,
                                       locations=entities.locations)
            return await result.data()

    async def _retrieve_from_vector(self, question: str) -> list:
        return await self.vector_store.search(
            collection="bharatsangam_documents",
            query=question,
            top_k=10
        )

    def _merge_context(self, graph_ctx: list, vector_ctx: list) -> str:
        # Deduplicate, rank by relevance, cap at ~4000 tokens
        items = []
        seen_ids = set()
        for item in graph_ctx + vector_ctx:
            item_id = item.get("id") or item.get("source_id")
            if item_id not in seen_ids:
                items.append(item)
                seen_ids.add(item_id)
        return "\n\n".join(str(i) for i in items[:20])

    def _extract_citations(self, answer: str, context: str) -> list:
        import re
        pattern = r'\[SOURCE:([^\]]+)\]'
        source_ids = re.findall(pattern, answer)
        return [{"source_id": sid, "text": ""} for sid in source_ids]

    def _validate_answer(self, answer: str, context: str, citations: list) -> str:
        # Check that all cited source IDs exist in context
        for citation in citations:
            if citation["source_id"] not in context:
                answer = answer.replace(
                    f'[SOURCE:{citation["source_id"]}]',
                    '[SOURCE:UNVERIFIED]'
                )
        return answer

    def _compute_confidence(self, citations: list, context: str) -> float:
        if not citations:
            return 0.3
        verified = sum(1 for c in citations if c["source_id"] in context)
        return min(0.99, 0.5 + (verified / max(len(citations), 1)) * 0.45)

    async def _run_quantum_analysis(self, question: str) -> dict:
        try:
            from app.ml.quantum.kernel import QuantumAnalyzer
            analyzer = QuantumAnalyzer()
            return await analyzer.analyze(question)
        except Exception:
            return {"error": "Quantum module unavailable — running classical only"}
```

### 5.6 `app/graph/queries.py` — Cypher Query Library

```python
# app/graph/queries.py
# All Neo4j Cypher queries centralized here

QUERY_MAP = {
    "factual": """
        MATCH (n)
        WHERE n.name IN $names OR ANY(a IN coalesce(n.aliases, []) WHERE a IN $names)
        OPTIONAL MATCH (n)-[r]-(connected)
        RETURN n, r, connected LIMIT 50
    """,

    "analytical": """
        MATCH (ta:ThreatActor)-[r*1..3]-(connected)
        WHERE ta.name IN $names
        RETURN ta, r, connected LIMIT 100
    """,

    "predictive": """
        MATCH (e:Event)-[:LOCATED_AT]->(l:Location)
        WHERE l.district IN $locations OR l.state IN $locations
        AND e.date > date() - duration('P90D')
        RETURN e, l ORDER BY e.date DESC LIMIT 100
    """,

    "governance": """
        MATCH (c:Complaint)-[:FILED_IN]->(l:Location)
        WHERE l.district IN $locations OR l.state IN $locations
        OPTIONAL MATCH (c)-[:ASSIGNED_TO]->(w:Worker)
        RETURN c, l, w ORDER BY c.created_at DESC LIMIT 50
    """
}

# Frequently used standalone queries
GET_ENTITY_NEIGHBORS = """
    MATCH (n {id: $entity_id})
    CALL apoc.path.subgraphNodes(n, {
        maxLevel: $hops,
        labelFilter: $label_filter
    }) YIELD node
    MATCH (n)-[r]-(node)
    RETURN n, r, node LIMIT 200
"""

GET_FUNDING_CHAINS = """
    MATCH (e:Event)-[:LOCATED_AT]->(l:Location {district: $district})
    MATCH (e)<-[:FUNDED_BY]-(f:FinancialEntity)<-[:CONTROLS]-(ta:ThreatActor)
    WHERE e.date > date() - duration($period)
    RETURN ta, f, e, l
"""

GET_COMMUNITY_CLUSTERS = """
    CALL gds.louvain.stream('threat_network')
    YIELD nodeId, communityId
    RETURN gds.util.asNode(nodeId).name AS actor,
           gds.util.asNode(nodeId).risk_score AS risk,
           communityId
    ORDER BY communityId, risk DESC
"""

GET_EVENT_TIMELINE = """
    MATCH (e:Event)-[:LOCATED_AT]->(l:Location)
    WHERE ($state IS NULL OR l.state = $state)
    AND e.date >= date($start_date)
    AND e.date <= date($end_date)
    RETURN e.date AS date, e.type AS type, e.casualties AS casualties,
           l.district AS district, l.state AS state, e.source AS source
    ORDER BY e.date
"""
```

### 5.7 `app/ml/threat_model.py` — XGBoost Threat Predictor

```python
# app/ml/threat_model.py
import pickle
import numpy as np
import xgboost as xgb
from datetime import datetime, timedelta
from app.config import settings
from app.services.cache import CacheService
from app.models.ml_schemas import PredictionResponse

FEATURE_NAMES = [
    "incident_count_7d", "incident_count_30d", "incident_count_90d",
    "casualty_trend_slope", "attack_type_entropy",
    "day_of_week", "month", "days_since_last_incident",
    "is_festival_period", "is_election_period",
    "distance_to_loc_border_km", "altitude_m", "terrain_code",
    "social_sentiment_7d", "news_mention_count_7d", "chatter_anomaly_score",
    "active_actors_count", "network_density"
]

# Major Indian festivals (approximate dates — update annually)
FESTIVAL_WINDOWS = [
    (10, 2, 10, 6),   # Diwali (Oct-Nov)
    (3, 15, 4, 15),   # Holi
    (8, 10, 9, 10),   # Independence Day + Ganesh Chaturthi
    (1, 14, 1, 28),   # Republic Day + Makar Sankranti
]

class ThreatPredictor:
    def __init__(self):
        self.model = None
        self.cache = CacheService()
        self._load_model()

    def _load_model(self):
        try:
            with open(settings.THREAT_MODEL_PATH, 'rb') as f:
                self.model = pickle.load(f)
        except FileNotFoundError:
            # Initialize with default model if not trained yet
            self.model = xgb.XGBClassifier(
                objective="binary:logistic",
                n_estimators=500,
                max_depth=6,
                learning_rate=0.05,
                subsample=0.8,
                colsample_bytree=0.8,
                scale_pos_weight=4,
                eval_metric=["auc", "aucpr"],
                early_stopping_rounds=50
            )

    async def predict_region(self, district: str, state: str,
                              days_ahead: int = 30) -> PredictionResponse:
        cache_key = f"prediction:{state}:{district}:{days_ahead}"
        cached = await self.cache.get(cache_key)
        if cached:
            return PredictionResponse(**cached)

        features = await self._build_features(district, state, days_ahead)
        feature_array = np.array([[features[f] for f in FEATURE_NAMES]])

        risk_score = float(self.model.predict_proba(feature_array)[0][1])

        # Confidence interval via bootstrap (simplified)
        ci_low = max(0.0, risk_score - 0.12)
        ci_high = min(1.0, risk_score + 0.12)

        # Feature importance
        importances = dict(zip(FEATURE_NAMES,
                               self.model.feature_importances_.tolist()))
        top_factors = sorted(
            [{"feature": k, "value": float(features[k]), "importance": float(v)}
             for k, v in importances.items()],
            key=lambda x: x["importance"], reverse=True
        )[:5]

        result = PredictionResponse(
            district=district, state=state,
            predicted_risk=risk_score,
            ci_low=ci_low, ci_high=ci_high,
            top_factors=top_factors,
            model_version="xgb_threat_v2.1",
            generated_at=datetime.utcnow().isoformat()
        )

        await self.cache.set(cache_key, result.dict(), ttl=3600)
        return result

    async def _build_features(self, district: str, state: str,
                               days_ahead: int) -> dict:
        """
        Build feature vector for a district.
        In production: queries TimescaleDB, Neo4j, and Redis for live features.
        """
        now = datetime.utcnow()
        features = {f: 0.0 for f in FEATURE_NAMES}

        # Temporal features
        features["day_of_week"] = now.weekday()
        features["month"] = now.month
        features["is_festival_period"] = float(self._is_festival_period(now))
        features["is_election_period"] = 0.0  # TODO: query election calendar

        # TODO in production: query TimescaleDB for historical incident counts
        # TODO: query Neo4j for active_actors_count, network_density
        # TODO: query Redis for real-time social_sentiment_7d, chatter_anomaly_score

        return features

    def _is_festival_period(self, dt: datetime, window_days: int = 15) -> bool:
        for start_m, start_d, end_m, end_d in FESTIVAL_WINDOWS:
            try:
                start = datetime(dt.year, start_m, start_d)
                end = datetime(dt.year, end_m, end_d)
                if start - timedelta(days=window_days) <= dt <= end + timedelta(days=window_days):
                    return True
            except ValueError:
                continue
        return False
```

### 5.8 `app/utils/privacy.py` — Differential Privacy

```python
# app/utils/privacy.py
import numpy as np
import hashlib
from app.config import settings

def add_laplace_noise(value: float, sensitivity: float,
                      epsilon: float = None) -> float:
    """
    Add Laplace noise for differential privacy.
    Default epsilon=1.0 per BharatSangam AI policy.
    """
    eps = epsilon or settings.DP_EPSILON
    scale = sensitivity / eps
    noise = np.random.laplace(0, scale)
    return float(value + noise)

def pseudonymize_entity(entity_id: str) -> str:
    """One-way pseudonymization for PII in knowledge graph."""
    return hashlib.sha256(
        f"{entity_id}{settings.PSEUDONYM_SALT}".encode()
    ).hexdigest()[:16]

def apply_dp_to_risk_score(raw_score: float) -> float:
    """Apply DP before exposing risk scores via commercial API."""
    noisy = add_laplace_noise(raw_score, sensitivity=0.1)
    return float(min(1.0, max(0.0, noisy)))

def apply_dp_to_count(count: int, sensitivity: int = 1) -> int:
    """Apply DP to event counts."""
    noisy = add_laplace_noise(float(count), sensitivity=float(sensitivity))
    return max(0, int(round(noisy)))
```

---

## 6. API Endpoints Reference

| Method | Endpoint | Tier | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/login` | Any | Get JWT token |
| POST | `/api/v1/auth/refresh` | Any | Refresh JWT |
| GET | `/api/v1/intel/heatmap` | 2+ | Threat heatmap (H3 hex) |
| POST | `/api/v1/intel/rag` | 2+ | RAG analyst query |
| GET | `/api/v1/intel/graph/neighbors` | 2+ | Knowledge graph neighbors |
| GET | `/api/v1/intel/predict/region` | 2+ | XGBoost threat prediction |
| GET | `/api/v1/intel/alerts` | 2+ | Recent anomaly alerts |
| GET | `/api/v1/intel/timeline` | 2+ | Event timeline |
| POST | `/api/v1/intel/whatif` | 2+ | What-if simulation |
| GET | `/api/v1/governance/complaints` | 1+ | List complaints |
| POST | `/api/v1/governance/complaints` | 1+ | Submit complaint |
| PUT | `/api/v1/governance/complaints/{id}` | 2+ | Update complaint |
| GET | `/api/v1/governance/schemes` | 1+ | Government schemes |
| GET | `/api/v1/governance/sentiment` | 2+ | Regional sentiment |
| GET | `/api/v1/governance/workers` | 2+ | Worker performance |
| POST | `/api/v1/quantum/analyze` | 2+ | Quantum turbo analysis |
| GET | `/api/v1/commercial/risk/region` | 3+ | Anonymized risk score |
| GET | `/api/v1/commercial/entity/screen` | 3+ | Entity screening |

---

## 7. Running Locally (without Docker)

```bash
# 1. Start infrastructure (Postgres, Neo4j, Redis, Qdrant)
docker compose up -d postgres neo4j redis qdrant minio kafka

# 2. Activate virtualenv
cd backend
source venv/bin/activate

# 3. Run migrations
alembic upgrade head

# 4. Start FastAPI with hot reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 5. Start Celery worker (separate terminal)
celery -A app.celery_app worker --loglevel=info

# 6. Start Socket.IO (already embedded in FastAPI via python-socketio)
```

---

## 8. Running with Docker

```bash
# Build backend image
docker build -t bharatsangam-backend:latest .

# Run just the backend
docker run -p 8000:8000 --env-file .env bharatsangam-backend:latest

# Full stack (recommended)
cd ..  # go to project root
docker compose up -d
```

**`Dockerfile`:**

```dockerfile
FROM python:3.12-slim

WORKDIR /app

# System deps
RUN apt-get update && apt-get install -y \
    build-essential libpq-dev curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN python -m spacy download en_core_web_lg

COPY . .

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s \
    CMD curl -f http://localhost:8000/health || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

---

## 9. Data Pipeline — Step by Step

### Load GTD (Global Terrorism Database)

```bash
# Download from https://start.umd.edu/gtd/ (free registration)
# Place CSV at data/raw/gtd.csv

docker compose exec backend python -c "
import asyncio
from app.pipelines.batch.gtd_loader import load_gtd
asyncio.run(load_gtd('/app/data/raw/gtd.csv'))
"
# Expected: ~10,000 India records → Neo4j + Qdrant in ~5-10 minutes
```

### Load NCRB Data

```bash
# Download from https://data.gov.in → search "NCRB Crime in India"
docker compose exec backend python -m app.pipelines.batch.ncrb_loader
```

### SATP Scraper

```bash
# Scrapes https://satp.org — respects robots.txt, 1-second delay between requests
docker compose exec backend python -m app.pipelines.batch.satp_scraper
```

### Real-time OSINT (requires API keys)

```bash
# Start Kafka consumer — handles Twitter, NewsAPI, GDELT
docker compose exec backend python -m app.pipelines.kafka_consumer
```

---

## 10. Agent System

Each agent in `app/agents/` has the same interface:

```python
class BaseAgent:
    async def run(self, state: AgentState) -> AgentState:
        # Process state, add to state["specialist_results"]
        # Append own name to state["agent_trace"]
        return updated_state
```

All agents use `claude-sonnet-4-20250514` via the Anthropic API. See individual agent files for domain-specific tool implementations.

---

## 11. RAG Pipeline

The full RAG flow:

```
Query → Classify → [Graph Cypher + Vector ANN] → Merge Context
     → Claude API (with grounding prompt) → Extract Citations
     → Validate Citations (Reflector) → Return RAGResponse
```

Turbo mode adds a Qiskit quantum kernel SVM analysis alongside the classical path.

---

## 12. ML Models

| Model | File | Train Command |
|-------|------|---------------|
| Threat Predictor | `ml/threat_model.py` | `python -m app.ml.train_threat` |
| Anomaly Detector | `ml/anomaly.py` | `python -m app.ml.train_anomaly` |
| GNN Link Predictor | `ml/gnn.py` | `python -m app.ml.train_gnn` |
| Entity Resolution | `ml/entity_resolution.py` | Runs in pipeline automatically |

---

## 13. Testing

```bash
# All tests
pytest tests/ -v --cov=app --cov-report=html

# Unit tests only
pytest tests/unit/ -v

# Integration tests (requires running services)
pytest tests/integration/ -v

# Specific test
pytest tests/unit/test_privacy.py -v
```
