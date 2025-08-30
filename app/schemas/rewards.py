from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from enum import Enum

class RewardStatus(str, Enum):
    PENDING = "pending"
    FULFILLED = "fulfilled"
    CANCELLED = "cancelled"

class RewardBase(BaseModel):
    name: str = Field(..., max_length=100)
    description: Optional[str] = None
    points_required: int = Field(..., gt=0)
    quantity_available: int = Field(0, ge=0)
    is_active: bool = True

class RewardCreate(RewardBase):
    pass

class RewardUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    description: Optional[str] = None
    points_required: Optional[int] = Field(None, gt=0)
    quantity_available: Optional[int] = Field(None, ge=0)
    is_active: Optional[bool] = None

class RewardInDBBase(RewardBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class Reward(RewardInDBBase):
    pass

class RewardRedemptionBase(BaseModel):
    reward_id: int
    points_used: int = Field(..., gt=0)
    status: Optional[RewardStatus] = RewardStatus.PENDING

class RewardRedemptionCreate(RewardRedemptionBase):
    pass

class RewardRedemptionUpdate(BaseModel):
    status: Optional[RewardStatus] = None

class RewardRedemptionInDBBase(RewardRedemptionBase):
    id: int
    user_id: int
    redeemed_at: datetime
    fulfilled_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class RewardRedemption(RewardRedemptionInDBBase):
    pass

class RewardWithRedemptions(Reward):
    redemptions: List[RewardRedemption] = []

class UserRewardRedemption(RewardRedemption):
    reward: Optional[Reward] = None
