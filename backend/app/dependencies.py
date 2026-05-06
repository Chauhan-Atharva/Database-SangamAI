# app/dependencies.py
from fastapi import Header, HTTPException, Depends
from app.config import settings

class User:
    def __init__(self, id: str, email: str, tier: int, clearance_level: int = None):
        self.id = id
        self.email = email
        self.tier = tier
        self.clearance_level = clearance_level or tier

def require_tier(required_tier: int):
    async def tier_checker(authorization: str = Header(None)):
        # In production, validate JWT and extract tier
        # For development, we'll return a mock user with tier 4 if no auth is provided
        if not authorization:
            return User(id="dev_user", email="admin@bharatsangam.ai", tier=4, clearance_level=4)
        
        # Simple mock validation for development
        if authorization.startswith("Bearer "):
            return User(id="dev_user", email="admin@bharatsangam.ai", tier=4, clearance_level=4)
            
        raise HTTPException(status_code=401, detail="Invalid or missing authorization token")
    return tier_checker
