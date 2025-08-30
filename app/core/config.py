from pydantic import BaseSettings
from typing import List, Optional, Dict, Any

class Settings(BaseSettings):
    # API settings
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Tenant Loyalty System"
    
    # Security
    SECRET_KEY: str = "your-secret-key-here"  # Change in production
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8  # 8 days
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["*"]
    
    # Database
    SQLALCHEMY_DATABASE_URI: str = "sqlite:///./tenant_loyalty.db"
    
    class Config:
        case_sensitive = True

settings = Settings()
