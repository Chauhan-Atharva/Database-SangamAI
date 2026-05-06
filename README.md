# 🇮🇳 BharatSangam AI
### *Where Intelligence Converges*

> India's Sovereign Intelligence Fusion & Governance Platform — Knowledge Graph + RAG + Predictive ML + Real-time OSINT

---

## May 2026 Data Layer Update

This repo now implements the Phase-1 sovereign data layer from
`SangamAI_DataLayer_Architecture.md`:

- Sangam Access Fabric (SAF) is the mandatory gate for graph, vector, RAG, ingestion, and commercial risk access.
- The Neo4j graph path has been replaced by PostgreSQL `sg_nodes` / `sg_edges` with recursive traversal and encrypted properties.
- Sangam Ontology Server (SOS) tables define object types, link types, property metadata, and governed action types.
- Qdrant and Redis are no longer required for the core backend path; vector metadata and cache behavior are handled in-process/PostgreSQL.
- Legacy Neo4j/Qdrant/Redis services remain in `docker-compose.yml` behind the `legacy-storage` profile only.

## What Is BharatSangam AI?

BharatSangam AI ingests structured security datasets (GTD, NCRB, SATP), real-time OSINT (social media + news in 12+ Indian languages), and government records into a **unified knowledge graph**, then applies:

- **RAG-powered Analyst Interface** — Natural language queries with cited, grounded answers
- **Multi-Agent AI Orchestration** — LangGraph agents for financial, geospatial, social, and governance analysis
- **Predictive ML Engine** — XGBoost + Isolation Forest + GNN threat forecasting
- **Governance CRM** — Citizen complaint routing, scheme beneficiary tracking, sentiment analysis
- **Commercial API** — Anonymized risk intelligence for enterprises (differential privacy applied)
- **Quantum Turbo Mode** — Qiskit quantum kernel SVM alongside classical ML (Phase 4)

---

## Quick Start (Docker — 5 minutes)

### Prerequisites
- Docker Desktop 24+ installed and running
- 8 GB RAM minimum (16 GB recommended)
- 20 GB free disk space
- Git

### Clone & Run

```bash
git clone https://github.com/your-org/bharatsangam-ai.git
cd bharatsangam-ai

# Copy environment file
cp .env.example .env

# Start all services (first run downloads ~3 GB of images)
docker compose up -d

# Watch logs
docker compose logs -f

# Seed with sample data (run after services are healthy)
docker compose exec backend python -m app.pipelines.batch.seed_dev_data
```

### Access the Platform

| Service | URL | Credentials |
|---------|-----|-------------|
| **Frontend Dashboard** | http://localhost:3000 | admin@bharatsangam.ai / Admin@1234 |
| **Backend API** | http://localhost:8000 | Bearer token from /api/v1/auth/login |
| **API Docs (Swagger)** | http://localhost:8000/docs | — |
| **Neo4j Browser** | http://localhost:7474 | neo4j / bharatsangam |
| **Qdrant Dashboard** | http://localhost:6333/dashboard | — |
| **Grafana Monitoring** | http://localhost:3001 | admin / bharatsangam |
| **Kafka UI** | http://localhost:8080 | — |

---

## Project Structure

```
bharatsangam-ai/
├── backend/                    # FastAPI Python backend
│   ├── app/
│   │   ├── main.py             # App entry point
│   │   ├── config.py           # Settings
│   │   ├── api/v1/             # REST endpoints
│   │   ├── agents/             # LangGraph multi-agent system
│   │   ├── rag/                # RAG pipeline
│   │   ├── graph/              # Neo4j client + Cypher queries
│   │   ├── ml/                 # XGBoost, Isolation Forest, GNN, Quantum
│   │   ├── nlp/                # spaCy + IndicBERT pipeline
│   │   ├── pipelines/          # Kafka consumers + batch loaders
│   │   ├── services/           # Qdrant, Redis, alerts
│   │   └── utils/              # Privacy, geocoding, audit
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                   # Next.js 14 frontend
│   ├── src/
│   │   ├── app/                # App Router pages
│   │   ├── components/         # React components
│   │   ├── lib/                # API client, Socket.IO, Zustand stores
│   │   └── types/              # TypeScript types
│   ├── Dockerfile
│   └── package.json
├── infra/
│   ├── docker-compose.yml      # Full local dev stack
│   ├── docker-compose.prod.yml
│   └── monitoring/             # Prometheus + Grafana config
├── data/
│   ├── scripts/                # Dataset download scripts
│   └── samples/                # Dev/test sample data
├── .env.example
└── README.md
```

---

## Integrating Real-World Datasets

See [`DATASET_INTEGRATION.md`](./DATASET_INTEGRATION.md) for full instructions. Quick summary:

```bash
# 1. Download GTD (Global Terrorism Database)
# Register at https://start.umd.edu/gtd/ → download CSV
cp ~/Downloads/globalterrorismdb_0522dist.csv data/raw/gtd.csv
docker compose exec backend python -m app.pipelines.batch.gtd_loader

# 2. Download NCRB data
# https://data.gov.in → search "NCRB Crime in India"
cp ~/Downloads/ncrb_*.csv data/raw/
docker compose exec backend python -m app.pipelines.batch.ncrb_loader

# 3. SATP scraper (runs automatically)
docker compose exec backend python -m app.pipelines.batch.satp_scraper

# 4. Start real-time OSINT (requires Twitter API key in .env)
docker compose exec backend python -m app.pipelines.kafka_consumer
```

---

## Architecture Overview

```
External Sources (GTD, SATP, NCRB, Twitter, NewsAPI)
    ↓ Apache Kafka
Apache Flink (stream processing)
    ↓
NLP Pipeline (spaCy + IndicBERT) + Entity Resolution + Geo-indexing
    ↓
Neo4j Knowledge Graph  ←→  Qdrant Vector Store  ←→  PostgreSQL/TimescaleDB
    ↓
Intelligence Engine (LangGraph Agents + RAG + XGBoost + GNN)
    ↓
FastAPI Backend  ←→  Next.js Frontend
```

---

## Environment Variables

See `.env.example` for all variables. Key ones:

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Claude API key (required for RAG) |
| `TWITTER_BEARER_TOKEN` | Twitter/X API v2 bearer token |
| `NEWS_API_KEY` | NewsAPI.org key |
| `SECRET_KEY` | JWT signing secret (change in production!) |
| `POSTGRES_PASSWORD` | Database password |
| `NEO4J_PASSWORD` | Graph DB password |

---

## User Access Tiers

| Tier | Role | Access |
|------|------|--------|
| 1 — Citizen | General public | Own complaints + scheme status |
| 2 — Gov Analyst | IPS/IAS/ATS/CRPF | Full intelligence dashboard + RAG + alerts |
| 3 — Enterprise | MSMEs, banks | Anonymized risk API |
| 4 — Admin | Ops team | Everything + pipeline control |

---

## Development

```bash
# Backend only (with hot reload)
cd backend && uvicorn app.main:app --reload --port 8000

# Frontend only (with hot reload)
cd frontend && npm run dev

# Run tests
docker compose exec backend pytest tests/ -v
docker compose exec frontend npm test

# Rebuild after code changes
docker compose build backend
docker compose up -d backend
```

---

## License

MIT License — See [LICENSE](./LICENSE)

---

*BharatSangam AI — Where Intelligence Converges* 🇮🇳
