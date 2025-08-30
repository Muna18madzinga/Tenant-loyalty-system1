from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app import models, schemas
from app.api.deps import get_current_user, get_db, get_current_admin
from app.models.rewards import Reward, RewardRedemption

router = APIRouter()

# Admin endpoints for managing rewards
@router.post("/rewards/", response_model=schemas.Reward, status_code=status.HTTP_201_CREATED)
def create_reward(
    reward_in: schemas.RewardCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin),
):
    """
    Create a new reward (admin only)
    """
    db_reward = Reward(**reward_in.dict())
    db.add(db_reward)
    db.commit()
    db.refresh(db_reward)
    return db_reward

@router.get("/rewards/", response_model=List[schemas.Reward])
def list_rewards(
    skip: int = 0,
    limit: int = 100,
    active_only: bool = True,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    List all rewards (active only by default)
    """
    query = db.query(Reward)
    if active_only:
        query = query.filter(Reward.is_active == True)
    return query.offset(skip).limit(limit).all()

@router.get("/rewards/{reward_id}", response_model=schemas.Reward)
def get_reward(
    reward_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Get a specific reward by ID
    """
    reward = db.query(Reward).filter(Reward.id == reward_id).first()
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    return reward

@router.put("/rewards/{reward_id}", response_model=schemas.Reward)
def update_reward(
    reward_id: int,
    reward_in: schemas.RewardUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin),
):
    """
    Update a reward (admin only)
    """
    db_reward = db.query(Reward).filter(Reward.id == reward_id).first()
    if not db_reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    
    update_data = reward_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_reward, field, value)
    
    db.add(db_reward)
    db.commit()
    db.refresh(db_reward)
    return db_reward

@router.delete("/rewards/{reward_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reward(
    reward_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin),
):
    """
    Delete a reward (admin only)
    """
    db_reward = db.query(Reward).filter(Reward.id == reward_id).first()
    if not db_reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    
    # Check if there are any redemptions for this reward
    redemption_count = db.query(RewardRedemption).filter(
        RewardRedemption.reward_id == reward_id
    ).count()
    
    if redemption_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete a reward that has been redeemed"
        )
    
    db.delete(db_reward)
    db.commit()
    return None

# User endpoints for redeeming rewards
@router.post("/redeem/", response_model=schemas.RewardRedemption, status_code=status.HTTP_201_CREATED)
def redeem_reward(
    redemption_in: schemas.RewardRedemptionCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Redeem a reward using loyalty points
    """
    # Get the reward
    reward = db.query(Reward).filter(
        Reward.id == redemption_in.reward_id,
        Reward.is_active == True
    ).first()
    
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found or inactive")
    
    # Check if reward is in stock
    if reward.quantity_available is not None and reward.quantity_available <= 0:
        raise HTTPException(status_code=400, detail="Reward is out of stock")
    
    # Verify points required
    if redemption_in.points_used != reward.points_required:
        raise HTTPException(
            status_code=400,
            detail=f"This reward requires {reward.points_required} points"
        )
    
    # Get user's loyalty account
    account = db.query(models.LoyaltyAccount).filter(
        models.LoyaltyAccount.user_id == current_user.id
    ).first()
    
    if not account:
        raise HTTPException(status_code=400, detail="Loyalty account not found")
    
    # Check if user has enough points
    if account.points_balance < redemption_in.points_used:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient points. You have {account.points_balance} points, but need {redemption_in.points_used}."
        )
    
    # Start a transaction
    try:
        # Create redemption record
        redemption = RewardRedemption(
            user_id=current_user.id,
            reward_id=reward.id,
            points_used=redemption_in.points_used,
            status="pending"
        )
        db.add(redemption)
        
        # Deduct points from user's account
        account.points_balance -= redemption_in.points_used
        
        # Decrease reward quantity if not unlimited
        if reward.quantity_available is not None:
            reward.quantity_available -= 1
        
        # Create a transaction record
        transaction = models.LoyaltyTransaction(
            account_id=account.id,
            points=-redemption_in.points_used,
            transaction_type=models.TransactionType.REDEEM,
            description=f"Redeemed reward: {reward.name}",
            reference_id=f"redemption_{redemption.id}"
        )
        db.add(transaction)
        
        db.commit()
        db.refresh(redemption)
        return redemption
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/my-redemptions/", response_model=List[schemas.UserRewardRedemption])
def get_my_redemptions(
    skip: int = 0,
    limit: int = 50,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Get current user's reward redemptions
    """
    query = db.query(RewardRedemption).filter(
        RewardRedemption.user_id == current_user.id
    )
    
    if status:
        query = query.filter(RewardRedemption.status == status.lower())
    
    redemptions = query.order_by(
        RewardRedemption.redeemed_at.desc()
    ).offset(skip).limit(limit).all()
    
    # Eager load reward data
    for redemption in redemptions:
        redemption.reward = db.query(Reward).filter(
            Reward.id == redemption.reward_id
        ).first()
    
    return redemptions

# Admin endpoints for managing redemptions
@router.get("/admin/redemptions/", response_model=List[schemas.RewardRedemption])
def list_all_redemptions(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin),
):
    """
    List all redemptions (admin only)
    """
    query = db.query(RewardRedemption)
    
    if status:
        query = query.filter(RewardRedemption.status == status.lower())
    
    return query.order_by(
        RewardRedemption.redeemed_at.desc()
    ).offset(skip).limit(limit).all()

@router.put("/admin/redemptions/{redemption_id}/status", response_model=schemas.RewardRedemption)
def update_redemption_status(
    redemption_id: int,
    status_update: schemas.RewardRedemptionUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin),
):
    """
    Update redemption status (admin only)
    """
    redemption = db.query(RewardRedemption).filter(
        RewardRedemption.id == redemption_id
    ).first()
    
    if not redemption:
        raise HTTPException(status_code=404, detail="Redemption not found")
    
    # Update status
    redemption.status = status_update.status
    
    # If fulfilling, set fulfilled_at timestamp
    if status_update.status == "fulfilled" and not redemption.fulfilled_at:
        from sqlalchemy import func
        redemption.fulfilled_at = func.now()
    
    db.add(redemption)
    db.commit()
    db.refresh(redemption)
    
    return redemption
