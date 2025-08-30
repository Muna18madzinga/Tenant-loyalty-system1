from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app import models, schemas
from app.api.deps import get_current_user, get_db

router = APIRouter()

class PaymentMethodCreate(BaseModel):
    card_number: str
    expiry_month: int
    expiry_year: int
    cardholder_name: str
    card_type: str
    network_processor: Optional[str] = "mastercard"

class PaymentMethodResponse(BaseModel):
    id: int
    last4: str
    expiry_month: int
    expiry_year: int
    cardholder_name: str
    card_type: str
    network_processor: str
    is_default: bool
    is_active: bool
    created_at: datetime

class PaymentCreate(BaseModel):
    amount: int  # Amount in cents
    currency: str = "USD"
    description: str
    payment_method_id: int
    metadata: Optional[dict] = None

class PaymentResponse(BaseModel):
    id: int
    amount: int
    currency: str
    description: str
    status: str
    created_at: datetime
    payment_method_id: int
    metadata: Optional[dict] = None

class BillingSettingsUpdate(BaseModel):
    auto_pay: Optional[bool] = None
    mastercard_network_processing: Optional[bool] = None
    payment_notifications: Optional[bool] = None
    default_payment_method_id: Optional[int] = None

@router.get("/payment-methods", response_model=List[PaymentMethodResponse])
def get_payment_methods(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all payment methods for the current user"""
    payment_methods = db.query(models.PaymentMethod).filter(
        models.PaymentMethod.user_id == current_user.id
    ).all()
    
    return payment_methods

@router.post("/payment-methods", response_model=PaymentMethodResponse, status_code=status.HTTP_201_CREATED)
def add_payment_method(
    payment_method_data: PaymentMethodCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a new payment method"""
    # In a real application, you would:
    # 1. Validate the card with a payment processor
    # 2. Tokenize the card number for security
    # 3. Store only the token, not the full card number
    
    # For demo purposes, we'll create a mock payment method
    payment_method = models.PaymentMethod(
        user_id=current_user.id,
        last4=payment_method_data.card_number[-4:],
        expiry_month=payment_method_data.expiry_month,
        expiry_year=payment_method_data.expiry_year,
        cardholder_name=payment_method_data.cardholder_name,
        card_type=payment_method_data.card_type,
        network_processor=payment_method_data.network_processor,
        is_default=False,
        is_active=True
    )
    
    db.add(payment_method)
    db.commit()
    db.refresh(payment_method)
    
    return payment_method

@router.delete("/payment-methods/{payment_method_id}")
def remove_payment_method(
    payment_method_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove a payment method"""
    payment_method = db.query(models.PaymentMethod).filter(
        models.PaymentMethod.id == payment_method_id,
        models.PaymentMethod.user_id == current_user.id
    ).first()
    
    if not payment_method:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment method not found"
        )
    
    payment_method.is_active = False
    db.commit()
    
    return {"message": "Payment method removed successfully"}

@router.post("/payments", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
def process_payment(
    payment_data: PaymentCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Process a payment"""
    # Verify payment method belongs to user
    payment_method = db.query(models.PaymentMethod).filter(
        models.PaymentMethod.id == payment_data.payment_method_id,
        models.PaymentMethod.user_id == current_user.id
    ).first()
    
    if not payment_method:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment method not found"
        )
    
    # In a real application, you would:
    # 1. Process the payment with a payment processor (Stripe, PayPal, etc.)
    # 2. Handle webhooks for payment status updates
    # 3. Implement proper error handling and retries
    
    # For demo purposes, we'll create a successful payment record
    payment = models.Payment(
        user_id=current_user.id,
        amount=payment_data.amount,
        currency=payment_data.currency,
        description=payment_data.description,
        status="completed",
        payment_method_id=payment_data.payment_method_id,
        metadata=payment_data.metadata
    )
    
    db.add(payment)
    db.commit()
    db.refresh(payment)
    
    # Award loyalty points for rent payments
    if "rent" in payment_data.description.lower():
        loyalty_account = db.query(models.LoyaltyAccount).filter(
            models.LoyaltyAccount.user_id == current_user.id
        ).first()
        
        if loyalty_account:
            points_earned = payment_data.amount // 100  # 1 point per dollar
            loyalty_account.total_points += points_earned
            loyalty_account.lifetime_points += points_earned
            db.commit()
    
    return payment

@router.get("/payments", response_model=List[PaymentResponse])
def get_payment_history(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get payment history for the current user"""
    payments = db.query(models.Payment).filter(
        models.Payment.user_id == current_user.id
    ).order_by(models.Payment.created_at.desc()).all()
    
    return payments

@router.get("/billing-settings")
def get_billing_settings(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get billing settings for the current user"""
    settings = db.query(models.BillingSettings).filter(
        models.BillingSettings.user_id == current_user.id
    ).first()
    
    if not settings:
        # Create default settings
        settings = models.BillingSettings(
            user_id=current_user.id,
            auto_pay=False,
            mastercard_network_processing=True,
            payment_notifications=True
        )
        db.add(settings)
        db.commit()
        db.refresh(settings)
    
    return {
        "auto_pay": settings.auto_pay,
        "mastercard_network_processing": settings.mastercard_network_processing,
        "payment_notifications": settings.payment_notifications,
        "default_payment_method_id": settings.default_payment_method_id
    }

@router.put("/billing-settings")
def update_billing_settings(
    settings_update: BillingSettingsUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update billing settings for the current user"""
    settings = db.query(models.BillingSettings).filter(
        models.BillingSettings.user_id == current_user.id
    ).first()
    
    if not settings:
        settings = models.BillingSettings(user_id=current_user.id)
        db.add(settings)
    
    # Update only the fields that were provided
    if settings_update.auto_pay is not None:
        settings.auto_pay = settings_update.auto_pay
    if settings_update.mastercard_network_processing is not None:
        settings.mastercard_network_processing = settings_update.mastercard_network_processing
    if settings_update.payment_notifications is not None:
        settings.payment_notifications = settings_update.payment_notifications
    if settings_update.default_payment_method_id is not None:
        settings.default_payment_method_id = settings_update.default_payment_method_id
    
    db.commit()
    db.refresh(settings)
    
    return {
        "auto_pay": settings.auto_pay,
        "mastercard_network_processing": settings.mastercard_network_processing,
        "payment_notifications": settings.payment_notifications,
        "default_payment_method_id": settings.default_payment_method_id
    }