"""
Comprehensive database models for Tenant Loyalty System
This file contains all the database models needed for a complete loyalty system
"""

from sqlalchemy import (
    Boolean, Column, ForeignKey, Integer, String, Float, DateTime,
    Enum, JSON, Text, Numeric, UniqueConstraint, Index
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base
import enum
from decimal import Decimal


# Enums
class UserRole(str, enum.Enum):
    TENANT = "tenant"
    PROPERTY_MANAGER = "property_manager"
    ADMIN = "admin"
    SUPER_ADMIN = "super_admin"


class TransactionType(str, enum.Enum):
    EARN = "earn"
    REDEEM = "redeem"
    EXPIRE = "expire"
    ADJUSTMENT = "adjustment"
    BONUS = "bonus"
    REFERRAL = "referral"


class TransactionStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    FAILED = "failed"


class MembershipTier(str, enum.Enum):
    BRONZE = "bronze"
    SILVER = "silver"
    GOLD = "gold"
    PLATINUM = "platinum"
    DIAMOND = "diamond"


class PaymentStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class RedemptionStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    FULFILLED = "fulfilled"
    CANCELLED = "cancelled"
    EXPIRED = "expired"


class NotificationType(str, enum.Enum):
    POINTS_EARNED = "points_earned"
    POINTS_REDEEMED = "points_redeemed"
    TIER_UPGRADE = "tier_upgrade"
    REWARD_AVAILABLE = "reward_available"
    POINTS_EXPIRING = "points_expiring"
    REFERRAL_SUCCESS = "referral_success"


class CommunicationChannel(str, enum.Enum):
    EMAIL = "email"
    SMS = "sms"
    PUSH = "push"
    IN_APP = "in_app"


# Core Models
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), index=True)
    phone_number = Column(String(20), index=True)
    date_of_birth = Column(DateTime, nullable=True)
    role = Column(Enum(UserRole), default=UserRole.TENANT)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    profile_image_url = Column(String(500), nullable=True)
    address_line1 = Column(String(255), nullable=True)
    address_line2 = Column(String(255), nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    postal_code = Column(String(20), nullable=True)
    country = Column(String(100), default="Zimbabwe")
    timezone = Column(String(50), default="UTC")
    language_preference = Column(String(10), default="en")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    loyalty_account = relationship("LoyaltyAccount", back_populates="user", uselist=False)
    payment_methods = relationship("PaymentMethod", back_populates="user")
    payments = relationship("Payment", back_populates="user")
    reward_redemptions = relationship("RewardRedemption", back_populates="user")
    notifications = relationship("Notification", back_populates="user")
    referrals_made = relationship("Referral", foreign_keys="Referral.referrer_id", back_populates="referrer")
    referrals_received = relationship("Referral", foreign_keys="Referral.referee_id", back_populates="referee")
    tenant_properties = relationship("TenantProperty", back_populates="tenant")
    support_tickets = relationship("SupportTicket", back_populates="user")


class LoyaltyAccount(Base):
    __tablename__ = "loyalty_accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    points_balance = Column(Integer, default=0)
    total_points_earned = Column(Integer, default=0)
    total_points_redeemed = Column(Integer, default=0)
    membership_tier = Column(Enum(MembershipTier), default=MembershipTier.BRONZE)
    tier_progress_points = Column(Integer, default=0)
    points_to_next_tier = Column(Integer, default=1000)
    account_number = Column(String(50), unique=True, index=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_activity = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", back_populates="loyalty_account")
    transactions = relationship("LoyaltyTransaction", back_populates="account")
    point_balances = relationship("PointBalance", back_populates="account")


class LoyaltyTransaction(Base):
    __tablename__ = "loyalty_transactions"

    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(Integer, ForeignKey("loyalty_accounts.id"))
    points = Column(Integer, nullable=False)
    transaction_type = Column(Enum(TransactionType), nullable=False)
    status = Column(Enum(TransactionStatus), default=TransactionStatus.PENDING)
    description = Column(String(500))
    reference_id = Column(String(100))  # For tracking related business transactions
    external_transaction_id = Column(String(100), nullable=True)
    extra_data = Column(JSON)  # Additional transaction data
    expires_at = Column(DateTime(timezone=True), nullable=True)  # For point expiration
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    processed_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    account = relationship("LoyaltyAccount", back_populates="transactions")

    # Indexes
    __table_args__ = (
        Index('idx_account_created', 'account_id', 'created_at'),
        Index('idx_transaction_type_status', 'transaction_type', 'status'),
    )


class PointBalance(Base):
    """Track point balances by expiration date for FIFO point usage"""
    __tablename__ = "point_balances"

    id = Column(Integer, primary_key=True, index=True)
    account_id = Column(Integer, ForeignKey("loyalty_accounts.id"))
    points = Column(Integer, nullable=False)
    original_points = Column(Integer, nullable=False)
    earned_date = Column(DateTime(timezone=True), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    is_expired = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    account = relationship("LoyaltyAccount", back_populates="point_balances")

    __table_args__ = (
        Index('idx_account_expires', 'account_id', 'expires_at'),
    )


class TierBenefit(Base):
    __tablename__ = "tier_benefits"

    id = Column(Integer, primary_key=True, index=True)
    tier = Column(Enum(MembershipTier), nullable=False)
    benefit_name = Column(String(100), nullable=False)
    benefit_description = Column(Text)
    benefit_value = Column(String(100))  # e.g., "10%", "$50", "Free"
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Reward(Base):
    __tablename__ = "rewards"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    short_description = Column(String(500))
    points_required = Column(Integer, nullable=False)
    monetary_value = Column(Numeric(10, 2), nullable=True)
    currency = Column(String(3), default="USD")
    category = Column(String(100), nullable=True)
    image_url = Column(String(500), nullable=True)
    terms_and_conditions = Column(Text)
    quantity_available = Column(Integer, nullable=True)  # NULL for unlimited
    max_redemptions_per_user = Column(Integer, nullable=True)
    required_tier = Column(Enum(MembershipTier), nullable=True)
    is_featured = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    starts_at = Column(DateTime(timezone=True), nullable=True)
    ends_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    redemptions = relationship("RewardRedemption", back_populates="reward")
    tags = relationship("RewardTag", back_populates="reward")


class RewardTag(Base):
    __tablename__ = "reward_tags"

    id = Column(Integer, primary_key=True, index=True)
    reward_id = Column(Integer, ForeignKey("rewards.id"))
    tag_name = Column(String(50), nullable=False)

    # Relationships
    reward = relationship("Reward", back_populates="tags")

    __table_args__ = (
        UniqueConstraint('reward_id', 'tag_name'),
    )


class RewardRedemption(Base):
    __tablename__ = "reward_redemptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    reward_id = Column(Integer, ForeignKey("rewards.id"), nullable=False)
    points_used = Column(Integer, nullable=False)
    status = Column(Enum(RedemptionStatus), default=RedemptionStatus.PENDING)
    redemption_code = Column(String(50), unique=True, index=True)
    fulfillment_details = Column(JSON)
    notes = Column(Text)
    redeemed_at = Column(DateTime(timezone=True), server_default=func.now())
    approved_at = Column(DateTime(timezone=True), nullable=True)
    fulfilled_at = Column(DateTime(timezone=True), nullable=True)
    cancelled_at = Column(DateTime(timezone=True), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", back_populates="reward_redemptions")
    reward = relationship("Reward", back_populates="redemptions")


class PaymentMethod(Base):
    __tablename__ = "payment_methods"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    payment_processor = Column(String(50), default="stripe")  # stripe, paypal, etc.
    processor_payment_method_id = Column(String(255), nullable=False)
    type = Column(String(20), nullable=False)  # card, bank_account, digital_wallet
    last4 = Column(String(4), nullable=True)
    brand = Column(String(20), nullable=True)  # visa, mastercard, amex, etc.
    expiry_month = Column(Integer, nullable=True)
    expiry_year = Column(Integer, nullable=True)
    cardholder_name = Column(String(255), nullable=True)
    billing_address = Column(JSON)
    is_default = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="payment_methods")
    payments = relationship("Payment", back_populates="payment_method")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Numeric(10, 2), nullable=False)
    currency = Column(String(3), default="USD")
    description = Column(String(500), nullable=False)
    status = Column(Enum(PaymentStatus), default=PaymentStatus.PENDING)
    payment_method_id = Column(Integer, ForeignKey("payment_methods.id"))
    processor_payment_intent_id = Column(String(255), nullable=True)
    processor_charge_id = Column(String(255), nullable=True)
    failure_reason = Column(String(500), nullable=True)
    extra_data = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    processed_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", back_populates="payments")
    payment_method = relationship("PaymentMethod", back_populates="payments")


class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    address_line1 = Column(String(255), nullable=False)
    address_line2 = Column(String(255), nullable=True)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    postal_code = Column(String(20), nullable=False)
    country = Column(String(100), default="Zimbabwe")
    property_type = Column(String(50))  # apartment, house, commercial, etc.
    total_units = Column(Integer, nullable=True)
    amenities = Column(JSON)
    contact_phone = Column(String(20))
    contact_email = Column(String(255))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    tenant_properties = relationship("TenantProperty", back_populates="property")


class TenantProperty(Base):
    __tablename__ = "tenant_properties"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("users.id"))
    property_id = Column(Integer, ForeignKey("properties.id"))
    unit_number = Column(String(20), nullable=True)
    lease_start_date = Column(DateTime, nullable=True)
    lease_end_date = Column(DateTime, nullable=True)
    monthly_rent = Column(Numeric(10, 2), nullable=True)
    security_deposit = Column(Numeric(10, 2), nullable=True)
    is_current = Column(Boolean, default=True)
    move_in_date = Column(DateTime, nullable=True)
    move_out_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    tenant = relationship("User", back_populates="tenant_properties")
    property = relationship("Property", back_populates="tenant_properties")

    __table_args__ = (
        UniqueConstraint('tenant_id', 'property_id', 'unit_number'),
    )


class Referral(Base):
    __tablename__ = "referrals"

    id = Column(Integer, primary_key=True, index=True)
    referrer_id = Column(Integer, ForeignKey("users.id"))
    referee_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    referral_code = Column(String(50), unique=True, index=True)
    referee_email = Column(String(255), nullable=True)
    status = Column(String(20), default="pending")  # pending, completed, expired
    points_awarded = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    referrer = relationship("User", foreign_keys=[referrer_id], back_populates="referrals_made")
    referee = relationship("User", foreign_keys=[referee_id], back_populates="referrals_received")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    type = Column(Enum(NotificationType), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    channel = Column(Enum(CommunicationChannel), nullable=False)
    data = Column(JSON)  # Additional notification data
    is_read = Column(Boolean, default=False)
    sent_at = Column(DateTime(timezone=True), nullable=True)
    read_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="notifications")

    __table_args__ = (
        Index('idx_user_created', 'user_id', 'created_at'),
    )


class SupportTicket(Base):
    __tablename__ = "support_tickets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    ticket_number = Column(String(50), unique=True, index=True)
    subject = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100))  # account, points, rewards, technical, etc.
    priority = Column(String(20), default="medium")  # low, medium, high, urgent
    status = Column(String(20), default="open")  # open, in_progress, resolved, closed
    assigned_to = Column(String(255), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", back_populates="support_tickets")


class SystemConfiguration(Base):
    __tablename__ = "system_configurations"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, nullable=False)
    value = Column(Text, nullable=False)
    description = Column(String(500))
    data_type = Column(String(20), default="string")  # string, integer, float, boolean, json
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(Integer, nullable=True)
    old_values = Column(JSON, nullable=True)
    new_values = Column(JSON, nullable=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index('idx_user_created', 'user_id', 'created_at'),
        Index('idx_entity_created', 'entity_type', 'entity_id', 'created_at'),
    )


class APIKey(Base):
    __tablename__ = "api_keys"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    key_hash = Column(String(255), unique=True, nullable=False)
    key_prefix = Column(String(20), nullable=False)
    permissions = Column(JSON)  # List of allowed operations
    is_active = Column(Boolean, default=True)
    last_used_at = Column(DateTime(timezone=True), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())