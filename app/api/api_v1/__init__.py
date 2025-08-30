from fastapi import APIRouter

from app.api.api_v1.endpoints import auth, users, loyalty, rewards
from app.api.api_v1 import ai, payments

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(loyalty.router, prefix="/loyalty", tags=["loyalty"])
api_router.include_router(rewards.router, prefix="/rewards", tags=["rewards"])
api_router.include_router(payments.router, prefix="/payments", tags=["payments"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])
