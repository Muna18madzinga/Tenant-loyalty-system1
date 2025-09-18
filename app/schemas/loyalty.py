from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.models.comprehensive_models import TransactionType

class LoyaltyAccountBase(BaseModel):
    points_balance: int
    membership_tier: str

class LoyaltyAccountCreate(LoyaltyAccountBase):
    user_id: int

class LoyaltyAccountUpdate(BaseModel):
    points_balance: Optional[int] = None
    membership_tier: Optional[str] = None

class LoyaltyAccount(LoyaltyAccountBase):
    id: int
    user_id: int
    total_points_earned: int
    created_at: datetime

    class Config:
        from_attributes = True

class LoyaltyTransactionBase(BaseModel):
    points: int
    transaction_type: TransactionType
    description: Optional[str] = None
    reference_id: Optional[str] = None

class LoyaltyTransactionCreate(LoyaltyTransactionBase):
    account_id: int

class LoyaltyTransaction(LoyaltyTransactionBase):
    id: int
    account_id: int
    created_at: datetime

    class Config:
        from_attributes = True
