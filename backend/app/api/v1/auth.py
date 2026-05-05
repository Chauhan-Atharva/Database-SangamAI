# app/api/v1/auth.py
from fastapi import APIRouter, HTTPException
from app.models.api_schemas import LoginRequest, TokenResponse

router = APIRouter()

@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest):
    # Mock login logic
    if request.email == "admin@bharatsangam.ai" and request.password == "Admin@1234":
        return {
            "access_token": "mock_access_token",
            "refresh_token": "mock_refresh_token",
            "user": {
                "id": "dev_user",
                "email": "admin@bharatsangam.ai",
                "name": "Admin User",
                "tier": 4
            }
        }
    raise HTTPException(status_code=401, detail="Invalid credentials")

@router.post("/refresh")
async def refresh(refresh_token: str):
    return {"access_token": "new_mock_access_token"}
