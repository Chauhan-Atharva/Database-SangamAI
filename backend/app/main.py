# app/main.py
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import socketio

from app.config import settings
from app.api.v1 import intelligence, governance, commercial, auth, quantum
from app.db import Database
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
    await Database.close()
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

@app.get("/")
async def health_check():
    return {"status": "active", "service": "BharatSangam AI"}

# Mount routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(intelligence.router, prefix="/api/v1/intel", tags=["Intelligence"])
app.include_router(governance.router, prefix="/api/v1/governance", tags=["Governance"])
app.include_router(commercial.router, prefix="/api/v1/commercial", tags=["Commercial API"])
app.include_router(commercial.router, prefix="/api/v1", tags=["Commercial API"])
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
