import os
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.db.database import engine, Base
from app.api.api_v1 import api_router
from app.core.config import settings

# Create database tables
Base.metadata.create_all(bind=engine)

def get_application():
    app = FastAPI(
        title="Tenant Loyalty System API",
        description="API for managing tenant loyalty programs",
        version="1.0.0",
        openapi_url=f"{settings.API_V1_STR}/openapi.json"
    )

    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Include API router
    app.include_router(api_router, prefix=settings.API_V1_STR)

    @app.get("/")
    async def root():
        return {"message": "Welcome to the Tenant Loyalty System API"}
    
    return app

app = get_application()
