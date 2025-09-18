"""
AI-driven Multi-tenant Loyalty System Models
Enhanced models for location-based, AI-powered customer engagement
"""

from sqlalchemy import (
    Boolean, Column, ForeignKey, Integer, String, Float, DateTime,
    Enum, JSON, Text, Numeric, UniqueConstraint, Index, BigInteger
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base
import enum
from decimal import Decimal


# Enhanced Enums for AI System
class OrganizationType(str, enum.Enum):
    RETAIL = "retail"
    HOSPITALITY = "hospitality"
    RESTAURANTS = "restaurants"
    PROPERTY_MANAGEMENT = "property_management"
    HEALTHCARE = "healthcare"
    FINANCIAL_SERVICES = "financial_services"
    AUTOMOTIVE = "automotive"
    ENTERTAINMENT = "entertainment"


class EngagementType(str, enum.Enum):
    LOCATION_BASED = "location_based"
    BEHAVIORAL = "behavioral"
    TRANSACTIONAL = "transactional"
    DEMOGRAPHIC = "demographic"
    PREDICTIVE = "predictive"


class CustomerSegment(str, enum.Enum):
    HIGH_VALUE = "high_value"
    LOYAL_ADVOCATE = "loyal_advocate"
    POTENTIAL_CHURN = "potential_churn"
    NEW_CUSTOMER = "new_customer"
    PRICE_SENSITIVE = "price_sensitive"
    FREQUENCY_SHOPPER = "frequency_shopper"
    SEASONAL = "seasonal"


class AIModelType(str, enum.Enum):
    CHURN_PREDICTION = "churn_prediction"
    RECOMMENDATION_ENGINE = "recommendation_engine"
    SENTIMENT_ANALYSIS = "sentiment_analysis"
    LIFETIME_VALUE_PREDICTION = "lifetime_value_prediction"
    BEHAVIORAL_CLUSTERING = "behavioral_clustering"
    LOCATION_ANALYTICS = "location_analytics"


class CampaignStatus(str, enum.Enum):
    DRAFT = "draft"
    SCHEDULED = "scheduled"
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


# Multi-tenant Organization Management
class Organization(Base):
    __tablename__ = "organizations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(100), unique=True, index=True)
    organization_type = Column(Enum(OrganizationType), nullable=False)
    description = Column(Text)
    website = Column(String(255))
    phone = Column(String(20))
    email = Column(String(255))

    # Subscription & Billing
    subscription_tier = Column(String(50), default="basic")
    max_customers = Column(Integer, default=10000)
    max_locations = Column(Integer, default=5)
    max_campaigns = Column(Integer, default=10)

    # Branding & Customization
    logo_url = Column(String(500))
    primary_color = Column(String(7))  # Hex color
    secondary_color = Column(String(7))
    custom_domain = Column(String(255), unique=True, nullable=True)

    # Settings
    default_currency = Column(String(3), default="USD")
    default_timezone = Column(String(50), default="UTC")
    point_expiry_months = Column(Integer, default=12)

    # Status
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    locations = relationship("Location", back_populates="organization")
    programs = relationship("LoyaltyProgram", back_populates="organization")
    users = relationship("OrganizationUser", back_populates="organization")
    campaigns = relationship("Campaign", back_populates="organization")
    ai_models = relationship("AIModel", back_populates="organization")


class OrganizationUser(Base):
    __tablename__ = "organization_users"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    role = Column(String(50), default="member")  # admin, manager, staff, member
    permissions = Column(JSON)
    is_active = Column(Boolean, default=True)
    joined_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    organization = relationship("Organization", back_populates="users")
    user = relationship("User")

    __table_args__ = (
        UniqueConstraint('organization_id', 'user_id'),
    )


# Location-based Features
class Location(Base):
    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    name = Column(String(255), nullable=False)
    address_line1 = Column(String(255), nullable=False)
    address_line2 = Column(String(255))
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    postal_code = Column(String(20), nullable=False)
    country = Column(String(100), nullable=False)

    # Geographic coordinates for location-based features
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    # Location metadata
    location_type = Column(String(50))  # store, warehouse, office, etc.
    operating_hours = Column(JSON)
    contact_phone = Column(String(20))
    contact_email = Column(String(255))

    # Geofencing settings
    geofence_radius = Column(Float, default=100.0)  # meters
    beacon_enabled = Column(Boolean, default=False)
    beacon_uuid = Column(String(36))

    # Analytics
    foot_traffic_data = Column(JSON)
    peak_hours = Column(JSON)

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    organization = relationship("Organization", back_populates="locations")
    check_ins = relationship("CustomerCheckIn", back_populates="location")
    location_analytics = relationship("LocationAnalytics", back_populates="location")

    __table_args__ = (
        Index('idx_location_coordinates', 'latitude', 'longitude'),
    )


class LoyaltyProgram(Base):
    __tablename__ = "loyalty_programs"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))
    name = Column(String(255), nullable=False)
    description = Column(Text)

    # Program configuration
    point_earning_rules = Column(JSON)  # Complex rules for earning points
    tier_system = Column(JSON)  # Tier definitions and benefits
    referral_rewards = Column(JSON)

    # AI Configuration
    ai_enabled = Column(Boolean, default=True)
    personalization_level = Column(String(20), default="medium")  # low, medium, high
    behavioral_tracking = Column(Boolean, default=True)
    location_tracking = Column(Boolean, default=True)

    # Program settings
    welcome_bonus_points = Column(Integer, default=100)
    birthday_bonus_points = Column(Integer, default=50)
    anniversary_bonus_points = Column(Integer, default=100)

    is_active = Column(Boolean, default=True)
    launched_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    organization = relationship("Organization", back_populates="programs")
    memberships = relationship("CustomerMembership", back_populates="program")


# Enhanced Customer Management
class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))

    # Basic Information
    email = Column(String(255), index=True)
    phone = Column(String(20), index=True)
    first_name = Column(String(100))
    last_name = Column(String(100))
    date_of_birth = Column(DateTime)
    gender = Column(String(10))

    # Address
    address_line1 = Column(String(255))
    address_line2 = Column(String(255))
    city = Column(String(100))
    state = Column(String(100))
    postal_code = Column(String(20))
    country = Column(String(100))

    # Preferences
    communication_preferences = Column(JSON)
    marketing_opt_in = Column(Boolean, default=True)
    language_preference = Column(String(10), default="en")
    timezone = Column(String(50))

    # AI & Analytics Data
    customer_segment = Column(Enum(CustomerSegment))
    lifetime_value = Column(Numeric(10, 2), default=0)
    churn_risk_score = Column(Float, default=0.0)
    engagement_score = Column(Float, default=0.0)
    last_activity_at = Column(DateTime(timezone=True))

    # Status
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    memberships = relationship("CustomerMembership", back_populates="customer")
    transactions = relationship("CustomerTransaction", back_populates="customer")
    check_ins = relationship("CustomerCheckIn", back_populates="customer")
    interactions = relationship("CustomerInteraction", back_populates="customer")
    behavioral_data = relationship("CustomerBehavior", back_populates="customer")

    __table_args__ = (
        UniqueConstraint('organization_id', 'email'),
        Index('idx_customer_segment', 'customer_segment'),
        Index('idx_churn_risk', 'churn_risk_score'),
    )


class CustomerMembership(Base):
    __tablename__ = "customer_memberships"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    program_id = Column(Integer, ForeignKey("loyalty_programs.id"))

    # Membership details
    membership_number = Column(String(50), unique=True, index=True)
    current_tier = Column(String(50), default="bronze")
    points_balance = Column(Integer, default=0)
    lifetime_points_earned = Column(Integer, default=0)
    lifetime_points_redeemed = Column(Integer, default=0)

    # Status
    status = Column(String(20), default="active")
    enrolled_at = Column(DateTime(timezone=True), server_default=func.now())
    last_activity_at = Column(DateTime(timezone=True))

    # Relationships
    customer = relationship("Customer", back_populates="memberships")
    program = relationship("LoyaltyProgram", back_populates="memberships")
    transactions = relationship("CustomerTransaction", back_populates="membership")


# Enhanced Transaction & Behavior Tracking
class CustomerTransaction(Base):
    __tablename__ = "customer_transactions"

    id = Column(BigInteger, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    membership_id = Column(Integer, ForeignKey("customer_memberships.id"))
    location_id = Column(Integer, ForeignKey("locations.id"))

    # Transaction details
    transaction_id = Column(String(100), unique=True, index=True)
    amount = Column(Numeric(10, 2), nullable=False)
    currency = Column(String(3), default="USD")

    # Points
    points_earned = Column(Integer, default=0)
    points_redeemed = Column(Integer, default=0)
    bonus_points = Column(Integer, default=0)

    # Transaction metadata
    transaction_type = Column(String(50))  # purchase, return, adjustment
    payment_method = Column(String(50))
    channel = Column(String(50))  # online, mobile, in-store

    # Line items for detailed analysis
    items = Column(JSON)
    categories = Column(JSON)

    # AI enrichment
    sentiment_score = Column(Float)
    satisfaction_rating = Column(Integer)

    transaction_date = Column(DateTime(timezone=True), server_default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    customer = relationship("Customer", back_populates="transactions")
    membership = relationship("CustomerMembership", back_populates="transactions")

    __table_args__ = (
        Index('idx_customer_date', 'customer_id', 'transaction_date'),
        Index('idx_location_date', 'location_id', 'transaction_date'),
    )


class CustomerCheckIn(Base):
    __tablename__ = "customer_check_ins"

    id = Column(BigInteger, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    location_id = Column(Integer, ForeignKey("locations.id"))

    # Check-in details
    check_in_type = Column(String(20))  # manual, geofence, beacon, qr_code
    latitude = Column(Float)
    longitude = Column(Float)
    accuracy = Column(Float)  # GPS accuracy in meters

    # Rewards
    points_earned = Column(Integer, default=0)
    bonus_reason = Column(String(100))

    # Metadata
    device_info = Column(JSON)
    duration_minutes = Column(Integer)  # How long they stayed

    checked_in_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    customer = relationship("Customer", back_populates="check_ins")
    location = relationship("Location", back_populates="check_ins")

    __table_args__ = (
        Index('idx_customer_checkin_date', 'customer_id', 'checked_in_at'),
        Index('idx_location_checkin_date', 'location_id', 'checked_in_at'),
    )


class CustomerBehavior(Base):
    __tablename__ = "customer_behavior"

    id = Column(BigInteger, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))

    # Behavioral metrics
    session_id = Column(String(100))
    event_type = Column(String(50))  # page_view, product_view, add_to_cart, etc.
    event_data = Column(JSON)

    # Context
    channel = Column(String(50))  # web, mobile, in-store
    device_type = Column(String(50))
    user_agent = Column(String(500))
    ip_address = Column(String(45))

    # Location context
    location_id = Column(Integer, ForeignKey("locations.id"))
    referrer_url = Column(String(500))

    event_timestamp = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    customer = relationship("Customer", back_populates="behavioral_data")

    __table_args__ = (
        Index('idx_customer_event_time', 'customer_id', 'event_timestamp'),
        Index('idx_event_type_time', 'event_type', 'event_timestamp'),
    )


class CustomerInteraction(Base):
    __tablename__ = "customer_interactions"

    id = Column(BigInteger, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))

    # Interaction details
    interaction_type = Column(String(50))  # email, sms, push, call, chat
    channel = Column(String(50))
    direction = Column(String(20))  # inbound, outbound
    subject = Column(String(255))
    content = Column(Text)

    # Response tracking
    was_opened = Column(Boolean, default=False)
    was_clicked = Column(Boolean, default=False)
    response_received = Column(Boolean, default=False)
    sentiment_score = Column(Float)

    # Campaign association
    campaign_id = Column(Integer, ForeignKey("campaigns.id"))

    interaction_timestamp = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    customer = relationship("Customer", back_populates="interactions")


# AI & Analytics Models
class AIModel(Base):
    __tablename__ = "ai_models"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))

    name = Column(String(255), nullable=False)
    model_type = Column(Enum(AIModelType), nullable=False)
    description = Column(Text)

    # Model configuration
    algorithm = Column(String(100))
    hyperparameters = Column(JSON)
    feature_columns = Column(JSON)
    target_column = Column(String(100))

    # Performance metrics
    accuracy = Column(Float)
    precision = Column(Float)
    recall = Column(Float)
    f1_score = Column(Float)

    # Model lifecycle
    version = Column(String(20), default="1.0")
    training_data_size = Column(Integer)
    last_trained_at = Column(DateTime(timezone=True))
    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    organization = relationship("Organization", back_populates="ai_models")
    predictions = relationship("AIPrediction", back_populates="model")


class AIPrediction(Base):
    __tablename__ = "ai_predictions"

    id = Column(BigInteger, primary_key=True, index=True)
    model_id = Column(Integer, ForeignKey("ai_models.id"))
    customer_id = Column(Integer, ForeignKey("customers.id"))

    # Prediction details
    prediction_type = Column(String(50))
    prediction_value = Column(Float)
    confidence_score = Column(Float)
    features_used = Column(JSON)

    # Outcomes (for model improvement)
    actual_outcome = Column(Float)
    outcome_recorded_at = Column(DateTime(timezone=True))

    predicted_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    model = relationship("AIModel", back_populates="predictions")

    __table_args__ = (
        Index('idx_customer_prediction_time', 'customer_id', 'predicted_at'),
    )


# Campaign & Engagement Management
class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))

    name = Column(String(255), nullable=False)
    description = Column(Text)
    campaign_type = Column(String(50))  # promotional, retention, acquisition

    # Targeting
    target_segments = Column(JSON)
    location_targets = Column(JSON)
    demographic_filters = Column(JSON)
    behavioral_filters = Column(JSON)

    # Campaign content
    message_templates = Column(JSON)
    offers = Column(JSON)
    creative_assets = Column(JSON)

    # Scheduling
    start_date = Column(DateTime(timezone=True))
    end_date = Column(DateTime(timezone=True))
    send_schedule = Column(JSON)

    # AI optimization
    ai_optimization_enabled = Column(Boolean, default=True)
    send_time_optimization = Column(Boolean, default=True)
    content_personalization = Column(Boolean, default=True)

    # Performance
    status = Column(Enum(CampaignStatus), default=CampaignStatus.DRAFT)
    target_audience_size = Column(Integer)
    messages_sent = Column(Integer, default=0)
    messages_delivered = Column(Integer, default=0)
    messages_opened = Column(Integer, default=0)
    messages_clicked = Column(Integer, default=0)
    conversions = Column(Integer, default=0)
    revenue_generated = Column(Numeric(10, 2), default=0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    organization = relationship("Organization", back_populates="campaigns")


# Analytics & Reporting
class LocationAnalytics(Base):
    __tablename__ = "location_analytics"

    id = Column(BigInteger, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))

    # Daily metrics
    date = Column(DateTime, nullable=False)
    foot_traffic_count = Column(Integer, default=0)
    unique_visitors = Column(Integer, default=0)
    returning_visitors = Column(Integer, default=0)
    avg_visit_duration = Column(Float, default=0.0)

    # Revenue metrics
    total_transactions = Column(Integer, default=0)
    total_revenue = Column(Numeric(10, 2), default=0)
    avg_transaction_value = Column(Numeric(10, 2), default=0)

    # Engagement metrics
    check_ins = Column(Integer, default=0)
    points_earned = Column(Integer, default=0)
    points_redeemed = Column(Integer, default=0)

    # Peak hours data
    hourly_traffic = Column(JSON)
    peak_hour = Column(Integer)
    busiest_day_of_week = Column(String(10))

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    location = relationship("Location", back_populates="location_analytics")

    __table_args__ = (
        UniqueConstraint('location_id', 'date'),
        Index('idx_location_date', 'location_id', 'date'),
    )


class CustomerSegmentAnalytics(Base):
    __tablename__ = "customer_segment_analytics"

    id = Column(Integer, primary_key=True, index=True)
    organization_id = Column(Integer, ForeignKey("organizations.id"))

    segment = Column(Enum(CustomerSegment), nullable=False)
    analysis_date = Column(DateTime, nullable=False)

    # Segment metrics
    customer_count = Column(Integer, default=0)
    avg_lifetime_value = Column(Numeric(10, 2), default=0)
    avg_purchase_frequency = Column(Float, default=0.0)
    avg_transaction_value = Column(Numeric(10, 2), default=0)

    # Engagement metrics
    avg_engagement_score = Column(Float, default=0.0)
    avg_points_balance = Column(Float, default=0.0)
    campaign_response_rate = Column(Float, default=0.0)

    # Churn analysis
    churn_rate = Column(Float, default=0.0)
    retention_rate = Column(Float, default=0.0)

    # Growth metrics
    new_customers = Column(Integer, default=0)
    churned_customers = Column(Integer, default=0)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        UniqueConstraint('organization_id', 'segment', 'analysis_date'),
    )