from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app import models, schemas
from app.api.deps import get_current_user, get_db, get_current_tenant

router = APIRouter()

@router.get("/accounts/me", response_model=schemas.LoyaltyAccount)
def get_my_loyalty_account(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_tenant),
):
    """
    Get the current user's loyalty account details
    """
    account = db.query(models.LoyaltyAccount).filter(
        models.LoyaltyAccount.user_id == current_user.id
    ).first()
    
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Loyalty account not found"
        )
    
    return account

@router.get("/transactions/me", response_model=List[schemas.LoyaltyTransaction])
def get_my_transactions(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_tenant),
):
    """
    Get the current user's loyalty transactions
    """
    account = db.query(models.LoyaltyAccount).filter(
        models.LoyaltyAccount.user_id == current_user.id
    ).first()
    
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Loyalty account not found"
        )
    
    transactions = db.query(models.LoyaltyTransaction).filter(
        models.LoyaltyTransaction.account_id == account.id
    ).order_by(
        models.LoyaltyTransaction.created_at.desc()
    ).offset(skip).limit(limit).all()
    
    return transactions

@router.post("/earn-points", response_model=schemas.LoyaltyTransaction)
def earn_points(
    points_data: schemas.LoyaltyTransactionCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_tenant),
):
    """
    Earn loyalty points for the current user
    """
    if points_data.points <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Points must be greater than 0"
        )
    
    # Get or create loyalty account
    account = db.query(models.LoyaltyAccount).filter(
        models.LoyaltyAccount.user_id == current_user.id
    ).first()
    
    if not account:
        account = models.LoyaltyAccount(user_id=current_user.id)
        db.add(account)
        db.commit()
        db.refresh(account)
    
    # Create transaction
    transaction = models.LoyaltyTransaction(
        account_id=account.id,
        points=points_data.points,
        transaction_type=models.TransactionType.EARN,
        description=points_data.description or "Points earned",
        reference_id=points_data.reference_id
    )
    
    # Update account balance
    account.points_balance += points_data.points
    account.total_points_earned += points_data.points
    
    # Update membership tier based on total points
    if account.total_points_earned >= 10000:
        account.membership_tier = "Platinum"
    elif account.total_points_earned >= 5000:
        account.membership_tier = "Gold"
    elif account.total_points_earned >= 1000:
        account.membership_tier = "Silver"
    
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    
    return transaction

@router.post("/redeem-points", response_model=schemas.LoyaltyTransaction)
def redeem_points(
    redeem_data: schemas.LoyaltyTransactionCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_tenant),
):
    """
    Redeem loyalty points for the current user
    """
    if redeem_data.points <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Points must be greater than 0"
        )
    
    # Get user's loyalty account
    account = db.query(models.LoyaltyAccount).filter(
        models.LoyaltyAccount.user_id == current_user.id
    ).first()
    
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Loyalty account not found"
        )
    
    # Check if user has enough points
    if account.points_balance < redeem_data.points:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient points balance"
        )
    
    # Create redemption transaction
    transaction = models.LoyaltyTransaction(
        account_id=account.id,
        points=-redeem_data.points,  # Negative points for redemption
        transaction_type=models.TransactionType.REDEEM,
        description=redeem_data.description or "Points redeemed",
        reference_id=redeem_data.reference_id
    )
    
    # Update account balance
    account.points_balance -= redeem_data.points
    
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    
    return transaction

# Admin endpoints
@router.get("/admin/accounts", response_model=List[schemas.LoyaltyAccount])
def get_all_accounts(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Get all loyalty accounts (admin only)
    """
    if current_user.role != models.UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    return db.query(models.LoyaltyAccount).offset(skip).limit(limit).all()

@router.post("/admin/adjust-points", response_model=schemas.LoyaltyTransaction)
def adjust_points(
    adjust_data: schemas.LoyaltyTransactionCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    """
    Adjust a user's points balance (admin only)
    """
    if current_user.role != models.UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Get the target loyalty account
    account = db.query(models.LoyaltyAccount).filter(
        models.LoyaltyAccount.user_id == adjust_data.account_id
    ).first()
    
    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Loyalty account not found"
        )
    
    # Create adjustment transaction
    transaction_type = (
        models.TransactionType.EARN if adjust_data.points >= 0 
        else models.TransactionType.ADJUSTMENT
    )
    
    transaction = models.LoyaltyTransaction(
        account_id=account.id,
        points=adjust_data.points,
        transaction_type=transaction_type,
        description=adjust_data.description or "Points adjusted by admin",
        reference_id=adjust_data.reference_id
    )
    
    # Update account balance
    account.points_balance += adjust_data.points
    
    # Update total points earned if points are being added
    if adjust_data.points > 0:
        account.total_points_earned += adjust_data.points
    
    # Update membership tier based on total points
    if account.total_points_earned >= 10000:
        account.membership_tier = "Platinum"
    elif account.total_points_earned >= 5000:
        account.membership_tier = "Gold"
    elif account.total_points_earned >= 1000:
        account.membership_tier = "Silver"
    else:
        account.membership_tier = "Bronze"
    
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    
    return transaction
