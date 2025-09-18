from fastapi import APIRouter

from app.api.api_v1 import auth, users, loyalty, rewards, ai, payments, real_ai_api

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(loyalty.router, prefix="/loyalty", tags=["loyalty"])
api_router.include_router(rewards.router, prefix="/rewards", tags=["rewards"])
api_router.include_router(payments.router, prefix="/payments", tags=["payments"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])
api_router.include_router(real_ai_api.router, prefix="/ai-real", tags=["ai-real"])
