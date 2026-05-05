# app/api/v1/governance.py
from fastapi import APIRouter, Depends
from app.dependencies import require_tier

router = APIRouter()

@router.get("/complaints")
async def get_complaints(user=Depends(require_tier(2))):
    return {"complaints": []}

@router.get("/schemes")
async def get_schemes(user=Depends(require_tier(1))):
    return {"schemes": []}
