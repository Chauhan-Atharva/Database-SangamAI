# BharatSangam AI — Docker & Infrastructure Setup

> **This is the single source of truth for running BharatSangam AI locally and in production using Docker.**

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Environment File (.env)](#2-environment-file)
3. [docker-compose.yml — Full Dev Stack](#3-docker-composeyml)
4. [Start & Stop Commands](#4-start--stop-commands)
5. [Service Health Checks](#5-service-health-checks)
6. [Data Volumes & Persistence](#6-data-volumes--persistence)
7. [Production Compose](#7-production-compose)
8. [Kubernetes (Staging / Production)](#8-kubernetes)
9. [Monitoring Stack](#9-monitoring-stack)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Prerequisites

| Tool | Minimum Version | Install |
|------|----------------|---------|
| Docker Desktop | 24.0+ | https://docs.docker.com/get-docker/ |
| Docker Compose | v2.20+ | Bundled with Docker Desktop |
| Git | 2.x | https://git-scm.com |
| 8 GB RAM | Allocated to Docker | Docker Desktop → Settings → Resources |
| 20 GB disk | Free space | — |

---

## 2. Environment File

Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

**`.env.example`** (full template):

```bash
# =========================================
# BharatSangam AI — Environment Configuration
# =========================================

# === APPLICATION ===
APP_NAME=BharatSangam AI
APP_ENV=development
DEBUG=true
SECRET_KEY=CHANGE_ME_32_chars_minimum_use_openssl_rand_hex_32
ALLOWED_ORIGINS=http://localhost:3000

# === PostgreSQL + TimescaleDB ===
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=bharatsangam
POSTGRES_USER=bharatsangam
POSTGRES_PASSWORD=bharatsangam_dev_2026
DATABASE_URL=postgresql+asyncpg://bharatsangam:bharatsangam_dev_2026@postgres:5432/bharatsangam

# === Neo4j ===
NEO4J_URI=bolt://neo4j:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=bharatsangam

# === Qdrant ===
QDRANT_HOST=qdrant
QDRANT_PORT=6333
QDRANT_COLLECTION_DOCS=bharatsangam_documents
QDRANT_COLLECTION_ENTITIES=bharatsangam_entities

# === Redis ===
REDIS_URL=redis://redis:6379/0
REDIS_ALERT_CHANNEL=bharatsangam:alerts

# === MinIO ===
MINIO_ENDPOINT=minio:9000
MINIO_ACCESS_KEY=bharatsangam
MINIO_SECRET_KEY=bharatsangam_minio_secret_2026
MINIO_BUCKET=bharatsangam-raw

# === Kafka ===
KAFKA_BOOTSTRAP_SERVERS=kafka:9092
KAFKA_TOPIC_STRUCTURED=sangam.raw.structured
KAFKA_TOPIC_UNSTRUCTURED=sangam.raw.unstructured
KAFKA_TOPIC_REALTIME=sangam.raw.realtime
KAFKA_TOPIC_GEOSPATIAL=sangam.raw.geospatial
KAFKA_TOPIC_GOVERNANCE=sangam.governance

# === AI / LLM (REQUIRED) ===
ANTHROPIC_API_KEY=sk-ant-REPLACE_WITH_YOUR_ANTHROPIC_API_KEY
ANTHROPIC_MODEL=claude-sonnet-4-20250514

# === Embeddings ===
EMBEDDING_MODEL=intfloat/multilingual-e5-large
EMBEDDING_DIM=1024
HF_HOME=/models/huggingface

# === External Data Sources (optional for dev) ===
TWITTER_BEARER_TOKEN=
NEWS_API_KEY=
GDELT_API_ENABLED=false

# === Privacy ===
DP_EPSILON=1.0
PSEUDONYM_SALT=REPLACE_WITH_32_RANDOM_CHARS

# === JWT ===
JWT_ALGORITHM=HS256
JWT_EXPIRY_MINUTES=15
JWT_REFRESH_EXPIRY_DAYS=7

# === Frontend ===
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=http://localhost:8000
NEXT_PUBLIC_MAP_STYLE=https://demotiles.maplibre.org/style.json
NEXT_PUBLIC_APP_NAME=BharatSangam AI
NEXT_PUBLIC_APP_ENV=development

# === Monitoring ===
GRAFANA_PASSWORD=bharatsangam_grafana
```

---

## 3. docker-compose.yml

Save as `docker-compose.yml` in the project root:

```yaml
version: "3.9"

# =========================================================
# BharatSangam AI — Full Local Development Stack
# =========================================================

x-common-env: &common-env
  env_file: .env

networks:
  bharatsangam:
    driver: bridge

volumes:
  postgres_data:
  neo4j_data:
  neo4j_logs:
  neo4j_plugins:
  qdrant_data:
  redis_data:
  minio_data:
  kafka_data:
  zookeeper_data:
  models_cache:
  grafana_data:
  prometheus_data:

services:

  # ─────────────────────────────────────────
  # DATABASES
  # ─────────────────────────────────────────

  postgres:
    image: timescale/timescaledb:latest-pg16
    container_name: bharatsangam-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./infra/init-sql/:/docker-entrypoint-initdb.d/
    ports:
      - "5432:5432"
    networks:
      - bharatsangam
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5

  neo4j:
    image: neo4j:5-community
    container_name: bharatsangam-neo4j
    restart: unless-stopped
    environment:
      NEO4J_AUTH: neo4j/${NEO4J_PASSWORD}
      NEO4J_PLUGINS: '["apoc", "graph-data-science"]'
      NEO4J_dbms_memory_heap_initial__size: 512m
      NEO4J_dbms_memory_heap_max__size: 2G
      NEO4J_dbms_memory_pagecache_size: 1G
      NEO4JLABS_PLUGINS: '["apoc", "graph-data-science"]'
    volumes:
      - neo4j_data:/data
      - neo4j_logs:/logs
      - neo4j_plugins:/plugins
    ports:
      - "7474:7474"   # HTTP browser
      - "7687:7687"   # Bolt protocol
    networks:
      - bharatsangam
    healthcheck:
      test: ["CMD", "cypher-shell", "-u", "neo4j", "-p", "${NEO4J_PASSWORD}", "RETURN 1"]
      interval: 15s
      timeout: 10s
      retries: 5
      start_period: 60s

  qdrant:
    image: qdrant/qdrant:v1.11.3
    container_name: bharatsangam-qdrant
    restart: unless-stopped
    volumes:
      - qdrant_data:/qdrant/storage
    ports:
      - "6333:6333"   # HTTP/gRPC
      - "6334:6334"   # Internal
    networks:
      - bharatsangam
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:6333/healthz"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: bharatsangam-redis
    restart: unless-stopped
    command: redis-server --appendonly yes --maxmemory 512mb --maxmemory-policy allkeys-lru
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    networks:
      - bharatsangam
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

  minio:
    image: minio/minio:latest
    container_name: bharatsangam-minio
    restart: unless-stopped
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_ACCESS_KEY}
      MINIO_ROOT_PASSWORD: ${MINIO_SECRET_KEY}
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"   # API
      - "9001:9001"   # Console UI
    networks:
      - bharatsangam
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ─────────────────────────────────────────
  # MESSAGE BUS
  # ─────────────────────────────────────────

  zookeeper:
    image: confluentinc/cp-zookeeper:7.7.0
    container_name: bharatsangam-zookeeper
    restart: unless-stopped
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000
    volumes:
      - zookeeper_data:/var/lib/zookeeper/data
    networks:
      - bharatsangam

  kafka:
    image: confluentinc/cp-kafka:7.7.0
    container_name: bharatsangam-kafka
    restart: unless-stopped
    depends_on:
      - zookeeper
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092,PLAINTEXT_HOST://localhost:29092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "true"
      KAFKA_LOG_RETENTION_HOURS: 168
    volumes:
      - kafka_data:/var/lib/kafka/data
    ports:
      - "29092:29092"  # External (host) access
    networks:
      - bharatsangam
    healthcheck:
      test: ["CMD", "kafka-broker-api-versions", "--bootstrap-server", "localhost:9092"]
      interval: 15s
      timeout: 10s
      retries: 5
      start_period: 30s

  kafka-ui:
    image: provectuslabs/kafka-ui:latest
    container_name: bharatsangam-kafka-ui
    restart: unless-stopped
    depends_on:
      - kafka
    environment:
      KAFKA_CLUSTERS_0_NAME: bharatsangam
      KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS: kafka:9092
    ports:
      - "8080:8080"
    networks:
      - bharatsangam

  # ─────────────────────────────────────────
  # BACKEND
  # ─────────────────────────────────────────

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: bharatsangam-backend
    restart: unless-stopped
    <<: *common-env
    depends_on:
      postgres:
        condition: service_healthy
      neo4j:
        condition: service_healthy
      redis:
        condition: service_healthy
      qdrant:
        condition: service_healthy
      kafka:
        condition: service_healthy
    volumes:
      - ./backend:/app          # Hot reload in dev
      - ./data:/app/data        # Dataset files
      - models_cache:/models    # HuggingFace model cache
    ports:
      - "8000:8000"
    networks:
      - bharatsangam
    command: >
      sh -c "
        alembic upgrade head &&
        uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
      "
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 60s

  celery-worker:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: bharatsangam-celery
    restart: unless-stopped
    <<: *common-env
    depends_on:
      - backend
      - redis
    volumes:
      - ./backend:/app
      - models_cache:/models
    networks:
      - bharatsangam
    command: celery -A app.celery_app worker --loglevel=info --concurrency=4

  # ─────────────────────────────────────────
  # FRONTEND
  # ─────────────────────────────────────────

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: bharatsangam-frontend
    restart: unless-stopped
    environment:
      NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL}
      NEXT_PUBLIC_WS_URL: ${NEXT_PUBLIC_WS_URL}
      NEXT_PUBLIC_MAP_STYLE: ${NEXT_PUBLIC_MAP_STYLE}
      NEXT_PUBLIC_APP_NAME: ${NEXT_PUBLIC_APP_NAME}
      NEXT_PUBLIC_APP_ENV: ${NEXT_PUBLIC_APP_ENV}
    depends_on:
      backend:
        condition: service_healthy
    ports:
      - "3000:3000"
    networks:
      - bharatsangam

  # ─────────────────────────────────────────
  # MONITORING
  # ─────────────────────────────────────────

  prometheus:
    image: prom/prometheus:v2.55.0
    container_name: bharatsangam-prometheus
    restart: unless-stopped
    volumes:
      - ./infra/monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    ports:
      - "9090:9090"
    networks:
      - bharatsangam
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.retention.time=30d'

  grafana:
    image: grafana/grafana:11.3.0
    container_name: bharatsangam-grafana
    restart: unless-stopped
    environment:
      GF_SECURITY_ADMIN_PASSWORD: ${GRAFANA_PASSWORD}
      GF_USERS_ALLOW_SIGN_UP: "false"
    volumes:
      - grafana_data:/var/lib/grafana
      - ./infra/monitoring/grafana/:/etc/grafana/provisioning/
    ports:
      - "3001:3000"
    networks:
      - bharatsangam
    depends_on:
      - prometheus
```

---

## 4. Start & Stop Commands

```bash
# ─── First-time setup ───────────────────────────────────────

# Start all infrastructure + backend + frontend
docker compose up -d

# Watch logs (all services)
docker compose logs -f

# Watch specific service
docker compose logs -f backend
docker compose logs -f frontend

# ─── Seeding data ────────────────────────────────────────────

# Initialize DB schema (auto-runs on backend start via alembic)
docker compose exec backend alembic upgrade head

# Initialize Neo4j constraints
docker compose exec backend python -c "
import asyncio
from app.graph.ontology import initialize_schema
asyncio.run(initialize_schema())
"

# Seed with sample data (dev only — ~1000 records)
docker compose exec backend python -m app.pipelines.batch.seed_dev_data

# ─── Load real datasets (after downloading) ──────────────────

# GTD (place CSV at data/raw/gtd.csv first)
docker compose exec backend python -m app.pipelines.batch.gtd_loader

# NCRB
docker compose exec backend python -m app.pipelines.batch.ncrb_loader

# SATP scraper
docker compose exec backend python -m app.pipelines.batch.satp_scraper

# ─── Development ─────────────────────────────────────────────

# Restart just backend after code changes
docker compose restart backend

# Rebuild backend after requirements.txt changes
docker compose build backend && docker compose up -d backend

# Run tests
docker compose exec backend pytest tests/ -v

# Shell into backend
docker compose exec backend bash

# Shell into postgres
docker compose exec postgres psql -U bharatsangam -d bharatsangam

# Neo4j Cypher shell
docker compose exec neo4j cypher-shell -u neo4j -p bharatsangam

# ─── Stopping ────────────────────────────────────────────────

# Stop all (keep volumes/data)
docker compose down

# Stop + remove all volumes (WIPES ALL DATA)
docker compose down -v
```

---

## 5. Service Health Checks

Run this to verify all services are up:

```bash
# Check all containers
docker compose ps

# Quick health check script
cat > check_health.sh << 'EOF'
#!/bin/bash
echo "=== BharatSangam AI Health Check ==="
echo ""

check() {
  if curl -sf "$1" > /dev/null 2>&1; then
    echo "✅ $2"
  else
    echo "❌ $2 — $1"
  fi
}

check "http://localhost:8000/health"       "Backend API"
check "http://localhost:3000"              "Frontend"
check "http://localhost:7474"              "Neo4j Browser"
check "http://localhost:6333/healthz"      "Qdrant"
check "http://localhost:9000/minio/health/live" "MinIO"
check "http://localhost:3001"              "Grafana"
check "http://localhost:8080"              "Kafka UI"
echo ""
echo "Postgres: $(docker compose exec -T postgres pg_isready -U bharatsangam 2>&1)"
echo "Redis:    $(docker compose exec -T redis redis-cli ping 2>&1)"
EOF
chmod +x check_health.sh && ./check_health.sh
```

Expected output after full startup:
```
=== BharatSangam AI Health Check ===
✅ Backend API
✅ Frontend
✅ Neo4j Browser
✅ Qdrant
✅ MinIO
✅ Grafana
✅ Kafka UI
Postgres: /var/run/postgresql:5432 - accepting connections
Redis:    PONG
```

---

## 6. Data Volumes & Persistence

All data persists across `docker compose down` restarts in named Docker volumes:

| Volume | Contents | Backup priority |
|--------|----------|----------------|
| `postgres_data` | Users, complaints, schemes, TimescaleDB | Critical |
| `neo4j_data` | Knowledge graph (entities + relationships) | Critical |
| `qdrant_data` | Vector embeddings | High (can rebuild) |
| `redis_data` | Cache + alerts (TTL-based, can lose) | Low |
| `minio_data` | Raw files, PDFs, model artifacts | High |
| `models_cache` | HuggingFace model weights | Medium (re-download) |

```bash
# Backup all critical volumes
docker run --rm \
  -v bharatsangam-ai_postgres_data:/data \
  -v $(pwd)/backups:/backup \
  alpine tar czf /backup/postgres_$(date +%Y%m%d).tar.gz /data

# Backup Neo4j graph
docker compose exec neo4j neo4j-admin database dump neo4j \
  --to-path=/backups/neo4j_$(date +%Y%m%d).dump
```

---

## 7. Production Compose

**`docker-compose.prod.yml`** — key differences from dev:

```yaml
version: "3.9"

# Override for production
services:
  backend:
    image: bharatsangam-backend:${VERSION:-latest}
    restart: always
    volumes: []                    # No bind mount in production
    command: >
      sh -c "
        alembic upgrade head &&
        uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4 --no-access-log
      "
    deploy:
      replicas: 2
      resources:
        limits:
          memory: 4G
        reservations:
          memory: 2G

  frontend:
    image: bharatsangam-frontend:${VERSION:-latest}
    restart: always

  neo4j:
    environment:
      NEO4J_dbms_memory_heap_max__size: 8G
      NEO4J_dbms_memory_pagecache_size: 4G

  # Add Nginx reverse proxy in production
  nginx:
    image: nginx:alpine
    volumes:
      - ./infra/nginx/nginx.conf:/etc/nginx/nginx.conf
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - frontend
      - backend
```

Run production:
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

---

## 8. Kubernetes

For staging/production Kubernetes deployment:

```bash
# Apply staging
kubectl apply -k infra/k8s/staging/

# Apply production
kubectl apply -k infra/k8s/production/

# Watch rollout
kubectl rollout status deployment/bharatsangam-backend -n bharatsangam
```

See `infra/k8s/` directory for all manifests. k3s is recommended for lightweight edge/air-gapped deployments:

```bash
# Install k3s
curl -sfL https://get.k3s.io | sh -

# Deploy BharatSangam AI
kubectl apply -k infra/k8s/staging/
```

---

## 9. Monitoring Stack

### Prometheus Config (`infra/monitoring/prometheus.yml`)

```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: bharatsangam-backend
    static_configs:
      - targets: ['backend:8000']
    metrics_path: /metrics

  - job_name: postgres
    static_configs:
      - targets: ['postgres-exporter:9187']

  - job_name: redis
    static_configs:
      - targets: ['redis-exporter:9121']

  - job_name: kafka
    static_configs:
      - targets: ['kafka:9101']
```

Access Grafana at http://localhost:3001 (admin / from `.env` `GRAFANA_PASSWORD`)

Pre-built dashboards available:
- System metrics (CPU, RAM, disk)
- Backend request latency (p50, p95, p99)
- ML inference latency + prediction distribution
- Graph DB query times + cache hit rates
- Kafka lag monitoring
- Alert generation rate

---

## 10. Troubleshooting

### Neo4j won't start

```bash
# Check logs
docker compose logs neo4j

# Common fix: increase Docker memory allocation to 8GB+
# Docker Desktop → Settings → Resources → Memory: 8GB

# If plugins fail to download (no internet):
# Comment out NEO4J_PLUGINS in docker-compose.yml for offline mode
```

### Backend fails on startup

```bash
docker compose logs backend

# Common issues:
# 1. ANTHROPIC_API_KEY not set → add to .env
# 2. Neo4j not ready → wait 60s for Neo4j health check
# 3. alembic migration fails → check postgres is healthy first
#    docker compose exec postgres psql -U bharatsangam -c "SELECT 1"

# Force rebuild
docker compose build backend --no-cache
docker compose up -d backend
```

### Models take too long to download

```bash
# Pre-download embedding models on host, then mount
docker compose exec backend python -c "
from sentence_transformers import SentenceTransformer
SentenceTransformer('intfloat/multilingual-e5-large')
print('Model cached successfully')
"
# Models saved to models_cache volume — persists across restarts
```

### Port conflicts

```bash
# Check which process uses a port
lsof -i :5432   # postgres
lsof -i :7687   # neo4j bolt
lsof -i :8000   # backend
lsof -i :3000   # frontend

# Change ports in docker-compose.yml if needed:
# ports: ["15432:5432"]  # host:container
```

### Reset everything (nuclear option)

```bash
docker compose down -v                          # Remove volumes
docker system prune -f                          # Remove dangling images
docker compose up -d --build                    # Rebuild everything
docker compose exec backend alembic upgrade head
docker compose exec backend python -m app.pipelines.batch.seed_dev_data
```
