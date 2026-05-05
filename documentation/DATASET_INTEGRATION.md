# BharatSangam AI — Real-World Dataset Integration Guide

> Step-by-step instructions to download, prepare, and ingest every supported dataset into the knowledge graph.

---

## Table of Contents

1. [Quick Integration Summary](#1-quick-integration-summary)
2. [GTD — Global Terrorism Database](#2-gtd--global-terrorism-database)
3. [SATP — South Asia Terrorism Portal](#3-satp--south-asia-terrorism-portal)
4. [NCRB — National Crime Records Bureau](#4-ncrb--national-crime-records-bureau)
5. [GDELT — Global Event Database](#5-gdelt--global-event-database)
6. [OpenCelliD — Telecom Tower Locations](#6-opencellid)
7. [OpenStreetMap — India Geospatial](#7-openstreetmap)
8. [Twitter/X — Real-time OSINT](#8-twitterx--real-time-osint)
9. [NewsAPI — News Feed Ingestion](#9-newsapi)
10. [data.gov.in — Government Schemes](#10-datagovin--government-schemes)
11. [Indian Parliament (Sansad.in)](#11-indian-parliament-sansadin)
12. [Future / Partnership Datasets](#12-future--partnership-datasets)
13. [Data Quality Monitoring](#13-data-quality-monitoring)

---

## 1. Quick Integration Summary

| Dataset | Status | Records (India) | Time to ingest | API Key? |
|---------|--------|----------------|----------------|----------|
| GTD | ✅ Free download | ~10,000 | 5–10 min | No |
| NCRB | ✅ Free download | 1M+ | 10–20 min | No |
| SATP | ✅ Scrape | 5,000+ | 15–30 min | No |
| GDELT | ✅ Free BigQuery | Billions | Stream | No |
| OpenCelliD | ✅ Free API | ~500K towers | 30 min | Free reg |
| OpenStreetMap | ✅ Free download | Full India map | 1 hour | No |
| Twitter/X | ⚠️ API v2 | Real-time | Stream | Yes |
| NewsAPI | ⚠️ API | Real-time | Stream | Yes |
| data.gov.in | ✅ Free API | Thousands | 20 min | Free reg |
| Sansad.in | ✅ Scrape | Hansard records | 2 hours | No |

---

## 2. GTD — Global Terrorism Database

**Source:** University of Maryland START Center  
**URL:** https://www.start.umd.edu/gtd/  
**Coverage:** 200,000+ global incidents (1970–2021), ~10,000 India

### Step 1: Download

1. Go to https://www.start.umd.edu/gtd/
2. Click "Download Data" → register with an academic/professional email
3. Download `globalterrorismdb_0522dist.csv` (~100 MB)
4. Place at `data/raw/gtd.csv`

### Step 2: Ingest

```bash
# Run the GTD loader
docker compose exec backend python -m app.pipelines.batch.gtd_loader

# Or with custom path:
docker compose exec backend python -c "
import asyncio
from app.pipelines.batch.gtd_loader import load_gtd
asyncio.run(load_gtd('/app/data/raw/gtd.csv', india_only=True))
"
```

### Column Mapping

The loader (`backend/app/pipelines/batch/gtd_loader.py`) maps these columns:

| GTD Column | → BharatSangam Field | Node Type |
|------------|---------------------|-----------|
| `eventid` | `id` (prefixed `gtd_`) | Event |
| `iyear/imonth/iday` | `date` | Event |
| `attacktype1_txt` | `type` | Event |
| `targtype1_txt` | `target_type` | Event |
| `nkill + nwound` | `casualties` | Event |
| `summary` | `description` | Event |
| `city` | `name` | Location |
| `latitude/longitude` | `lat/lng` | Location |
| `provstate` | `state` | Location |
| `gname` | `name` | ThreatActor / Organization |
| `weaptype1_txt` | `type` | Weapon |

### Expected Output

```
Loading GTD data from /app/data/raw/gtd.csv...
Filtered India records: 9,847
Batch 1/10 — upserted 1000 events to Neo4j
Batch 1/10 — embedded 1000 documents to Qdrant
...
✅ GTD ingestion complete: 9,847 events, 1,203 locations, 87 threat actors
```

---

## 3. SATP — South Asia Terrorism Portal

**Source:** Institute for Conflict Management  
**URL:** https://www.satp.org  
**Coverage:** India incidents 1988–present, detailed J&K + NE India data

### Step 1: Run Scraper

```bash
# Scraper respects robots.txt and rate-limits (1 req/sec)
docker compose exec backend python -m app.pipelines.batch.satp_scraper

# For specific region:
docker compose exec backend python -c "
import asyncio
from app.pipelines.batch.satp_scraper import SATScraper
asyncio.run(SATScraper().scrape_region('jammu-kashmir', years=range(2015, 2026)))
"
```

### Scraper Logic (Summary)

```python
# The scraper hits these SATP URLs:
SATP_REGIONS = {
    'jammu-kashmir': 'https://www.satp.org/terrorist-groups/India/jammu-kashmir',
    'northeast': 'https://www.satp.org/terrorist-groups/India/northeast',
    'naxal': 'https://www.satp.org/terrorist-groups/India/left-wing-extremism',
    'punjab': 'https://www.satp.org/terrorist-groups/India/punjab',
}
# Extracts: incident date, location, casualties, perpetrator, description
# Rate limit: 1 request/second (SATP's server is slow)
# Expected time: 15–30 minutes for full India dataset
```

---

## 4. NCRB — National Crime Records Bureau

**Source:** data.gov.in + NCRB website  
**URL:** https://data.gov.in → search "NCRB Crime in India"  
**Coverage:** State + district level crime statistics, annual

### Step 1: Download

```bash
# Automated download script
bash data/scripts/download_ncrb.sh

# Or manual:
# 1. Go to https://data.gov.in
# 2. Search "Crime in India NCRB"
# 3. Download CSVs for 2018-2023
# 4. Place in data/raw/ncrb/
```

**`data/scripts/download_ncrb.sh`:**

```bash
#!/bin/bash
# Downloads NCRB datasets from data.gov.in
# Note: Some datasets require browser download due to CAPTCHA

DATA_DIR="data/raw/ncrb"
mkdir -p "$DATA_DIR"

echo "Downloading NCRB datasets..."

# Crime by state - IPC (various years)
curl -o "$DATA_DIR/crime_state_2022.csv" \
  "https://data.gov.in/resource/7880a86d-a7e2-4b45-a10f-bb31fd05bd24/download"

# Violent crimes by district
curl -o "$DATA_DIR/violent_crimes_district_2022.csv" \
  "https://data.gov.in/resource/violent-crimes-district"

echo "NCRB data downloaded to $DATA_DIR"
echo "Run: docker compose exec backend python -m app.pipelines.batch.ncrb_loader"
```

### Step 2: Ingest

```bash
docker compose exec backend python -m app.pipelines.batch.ncrb_loader
```

The NCRB loader populates:
- `threat_events_ts` TimescaleDB hypertable (crime counts by district/month)
- Neo4j `Location` nodes with crime statistics as properties
- Redis cache for regional risk score baseline

---

## 5. GDELT — Global Event Database

**Source:** GDELT Project  
**URL:** https://www.gdeltproject.org  
**Coverage:** Global events, updated every 15 minutes

### Option A: Real-time Stream (Recommended)

GDELT publishes CSV files every 15 minutes at:
`http://data.gdeltproject.org/gdeltv2/[timestamp].export.CSV.zip`

```python
# The Flink enrichment job pulls GDELT automatically:
# backend/app/pipelines/flink_jobs/enrichment_stream.py
# Filters for India-related events (country code = IND)
# Produces to sangam.raw.structured Kafka topic
```

Enable in `.env`:
```bash
GDELT_API_ENABLED=true
```

### Option B: BigQuery Batch (Historical)

```bash
# Requires Google Cloud account + BigQuery access
# Install: pip install google-cloud-bigquery

# backend/app/pipelines/batch/gdelt_bq_loader.py
# Queries: SELECT * FROM gdelt-bq.full.events WHERE ActionGeo_CountryCode='IN'
```

---

## 6. OpenCelliD

**Source:** OpenCelliD project  
**URL:** https://opencellid.org  
**Coverage:** ~500,000 mobile tower locations in India

### Step 1: Register & Download

1. Register at https://opencellid.org (free)
2. Download India cell towers: `data/raw/opencellid_india.csv`

### Step 2: Ingest

```bash
docker compose exec backend python -c "
import asyncio
from app.pipelines.batch.opencellid_loader import load_opencellid
asyncio.run(load_opencellid('/app/data/raw/opencellid_india.csv'))
"
```

Used for mobility pattern analysis and infiltration route modeling.

---

## 7. OpenStreetMap

**Source:** Geofabrik OSM extracts  
**URL:** https://download.geofabrik.de/asia/india.html  
**Coverage:** Full India road network, buildings, POIs

### Download

```bash
# Download India OSM extract (~800 MB)
bash data/scripts/download_osm.sh
```

**`data/scripts/download_osm.sh`:**

```bash
#!/bin/bash
mkdir -p data/raw/osm
echo "Downloading India OSM extract (this may take a few minutes)..."
curl -o data/raw/osm/india-latest.osm.pbf \
  https://download.geofabrik.de/asia/india-latest.osm.pbf
echo "✅ India OSM downloaded. Size: $(du -sh data/raw/osm/india-latest.osm.pbf)"
```

### Ingest Key Features

```bash
# Extracts: roads, borders, district boundaries, military POIs
docker compose exec backend python -m app.pipelines.batch.osm_loader
```

Also download the India district boundaries GeoJSON for the frontend map:

```bash
curl -o frontend/public/india-districts.geojson \
  "https://raw.githubusercontent.com/geohacker/india/master/district/india_district.geojson"
```

---

## 8. Twitter/X — Real-time OSINT

**Source:** Twitter/X API v2  
**Required:** Twitter Developer account + Bearer Token  
**URL:** https://developer.twitter.com/en/portal/

### Setup

1. Apply for Twitter Developer access at https://developer.twitter.com
2. Create a project + app → get Bearer Token
3. Add to `.env`:

```bash
TWITTER_BEARER_TOKEN=AAAAAAAAAAAAAAAAAAAAAYour...Bearer...Token
```

### Start OSINT Consumer

```bash
# Start the Twitter filtered stream consumer
docker compose exec backend python -c "
from app.pipelines.kafka_consumer import TwitterOSINTConsumer
import asyncio
asyncio.run(TwitterOSINTConsumer().start())
"
```

### Tracked Keywords (Multilingual)

The consumer tracks these keywords across 12 Indian languages:

```python
TRACK_KEYWORDS = [
    # English
    "terror attack India", "J&K attack", "infiltration LoC",
    "IED blast India", "militant encounter",
    # Hindi
    "आतंकी हमला", "आतंकवाद भारत", "घुसपैठ",
    # Urdu
    "دہشت گردی", "حملہ", "دراندازی",
    # Punjabi
    "ਅੱਤਵਾਦ", "ਹਮਲਾ",
    # Tamil
    "தீவிரவாதம்",
    # Bengali
    "সন্ত্রাসবাদ", "হামলা",
]
```

### Rate Limits

Twitter API v2 free tier allows 500,000 tweets/month. For production use, upgrade to Basic ($100/month) for 1M tweets/month.

---

## 9. NewsAPI

**Source:** NewsAPI.org  
**Required:** API key (free tier: 100 requests/day)  
**URL:** https://newsapi.org

### Setup

```bash
# .env
NEWS_API_KEY=your_newsapi_key_here
```

### Sources Tracked

```python
INDIA_NEWS_SOURCES = [
    # English
    "the-times-of-india", "the-hindu", "hindustan-times",
    "ndtv", "india-today", "the-wire",
    # Regional (via NewsAPI + custom RSS)
    "dainik-bhaskar",   # Hindi
    "ananda-bazar",     # Bengali
    "dinakaran",        # Tamil
]
```

The news consumer runs every 15 minutes, extracting entities and sentiment from headlines.

---

## 10. data.gov.in — Government Schemes

**Source:** data.gov.in Open Government Data Platform  
**URL:** https://data.gov.in  
**Required:** Free API key (register at data.gov.in)

### Setup

```bash
# .env
DATAGOVIN_API_KEY=your_datagovin_key

# Ingest government schemes data
docker compose exec backend python -m app.pipelines.batch.datagovin_loader
```

### Key Datasets Used

| Dataset | API Resource ID | Description |
|---------|----------------|-------------|
| PM-KISAN beneficiaries | `pm-kisan-beneficiaries` | Farmer scheme coverage by district |
| MGNREGA workers | `mgnregs-workers-employed` | Employment scheme data |
| Ayushman Bharat | `ayushman-bharat-coverage` | Health scheme coverage |
| Jan Dhan accounts | `jan-dhan-accounts-district` | Financial inclusion |
| District census | `census-2011-india-district` | Demographics |

```python
# backend/app/pipelines/batch/datagovin_loader.py

DATAGOVIN_DATASETS = [
    {
        "name": "pm_kisan",
        "resource_id": "pm-kisan-beneficiaries",
        "node_type": "GovScheme",
        "scheme_name": "PM-KISAN"
    },
    {
        "name": "mgnrega",
        "resource_id": "mgnregs-workers-employed",
        "node_type": "GovScheme",
        "scheme_name": "MGNREGA"
    },
    # ... add more schemes
]

async def load_datagovin(api_key: str):
    for dataset in DATAGOVIN_DATASETS:
        url = f"https://api.data.gov.in/resource/{dataset['resource_id']}"
        params = {
            "api-key": api_key,
            "format": "json",
            "limit": 10000
        }
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params)
            data = response.json()
            # Process and upsert to Neo4j
```

---

## 11. Indian Parliament (Sansad.in)

**Source:** Sansad.in  
**URL:** https://sansad.in  
**Coverage:** Lok Sabha + Rajya Sabha debates, starred questions, answers

### Scraper

```bash
# Scrapes parliamentary questions related to security + governance
docker compose exec backend python -m app.pipelines.batch.sansad_scraper
```

Useful for: tracking policy intent, intelligence oversight, government admissions about threat levels.

---

## 12. Future / Partnership Datasets

These datasets require formal partnerships and are not available publicly:

| Dataset | Path to Access | Estimated Timeline |
|---------|---------------|-------------------|
| CCTNS FIR data | MHA/iDEX ADITI 4.0 partnership | 6–12 months |
| NATGRID anonymized queries | Pilot program via MHA | 12–18 months |
| FIU Suspicious Transaction Reports | PMLA Act partnership | 12+ months |
| NIA OCND crime network feed | NIA MoU via iDEX DISC | 6–12 months |
| iNTEGRATED Check Post data | BISAG-N/UIDAI | 18+ months |

Until these are available, BharatSangam AI uses public datasets to build the foundation.

---

## 13. Data Quality Monitoring

### Check Ingestion Status

```bash
# Neo4j node counts
docker compose exec neo4j cypher-shell -u neo4j -p bharatsangam \
  "MATCH (n) RETURN labels(n)[0] AS type, count(n) AS count ORDER BY count DESC"

# Expected after full ingestion:
# Event:         9,847+
# Location:      2,500+
# ThreatActor:   200+
# Organization:  150+
# Weapon:        80+

# Qdrant document count
curl http://localhost:6333/collections/bharatsangam_documents | python3 -m json.tool | grep points_count

# TimescaleDB event counts
docker compose exec postgres psql -U bharatsangam -c \
  "SELECT date_trunc('year', time) AS year, count(*) FROM threat_events_ts GROUP BY 1 ORDER BY 1"
```

### Lineage Check

Every record in BharatSangam AI carries:
```json
{
  "source": "GTD",
  "source_record_id": "201609180001",
  "ingested_at": "2026-05-05T10:00:00Z",
  "confidence": 0.95,
  "pipeline_version": "gtd_loader_v2.1",
  "transformations": ["geocode", "entity_link", "temporal_bucket"]
}
```

```bash
# Check data freshness
docker compose exec backend python -c "
from app.utils.lineage import check_data_freshness
import asyncio
asyncio.run(check_data_freshness())
"
```

### Ongoing Refresh Schedule

| Source | Refresh Frequency | Method |
|--------|------------------|--------|
| Twitter/X OSINT | Real-time | Kafka filtered stream |
| GDELT | Every 15 min | Flink polling job |
| NewsAPI | Every 15 min | Kafka consumer |
| SATP | Weekly | Scraper cron job |
| NCRB | Annual | Manual re-download |
| GTD | Annual | Manual re-download |
| data.gov.in | Monthly | API poll |

Set up cron jobs:
```bash
# Add to docker-compose.yml celery-worker beat schedule:
# backend/app/celery_app.py
celery_app.conf.beat_schedule = {
    'satp-weekly': {
        'task': 'app.pipelines.batch.satp_scraper.run',
        'schedule': crontab(day_of_week=0, hour=2),
    },
    'gdelt-15min': {
        'task': 'app.pipelines.flink_jobs.gdelt_poll.run',
        'schedule': crontab(minute='*/15'),
    },
}
```
