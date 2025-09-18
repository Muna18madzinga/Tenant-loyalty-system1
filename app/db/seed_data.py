"""
Database seeding script for Tenant Loyalty System
This script populates the database with initial data for development and testing
"""

import sys
import os
from pathlib import Path
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
import random
import string

# Add the project root directory to the Python path
sys.path.append(str(Path(__file__).parent.parent.parent))

from app.db.database import SessionLocal, engine
from app.models.comprehensive_models import (
    User, UserRole, LoyaltyAccount, MembershipTier, Reward, TierBenefit,
    Property, SystemConfiguration, LoyaltyTransaction, TransactionType,
    TransactionStatus, PointBalance, Notification, NotificationType,
    CommunicationChannel
)
from app.core.security import get_password_hash


def generate_account_number():
    """Generate a unique loyalty account number"""
    return ''.join(random.choices(string.digits, k=10))


def generate_random_phone():
    """Generate a random Zimbabwe phone number"""
    return f"+263 {random.randint(4, 9)} {random.randint(100, 999)} {random.randint(1000, 9999)}"


def seed_system_configurations(db: Session):
    """Seed system configuration settings"""
    configurations = [
        {
            "key": "points_per_dollar_spent",
            "value": "10",
            "description": "Points earned per dollar spent on rent",
            "data_type": "integer"
        },
        {
            "key": "points_expiry_months",
            "value": "24",
            "description": "Number of months before points expire",
            "data_type": "integer"
        },
        {
            "key": "referral_points_reward",
            "value": "500",
            "description": "Points awarded for successful referrals",
            "data_type": "integer"
        },
        {
            "key": "bronze_tier_threshold",
            "value": "0",
            "description": "Points required for Bronze tier",
            "data_type": "integer"
        },
        {
            "key": "silver_tier_threshold",
            "value": "1000",
            "description": "Points required for Silver tier",
            "data_type": "integer"
        },
        {
            "key": "gold_tier_threshold",
            "value": "5000",
            "description": "Points required for Gold tier",
            "data_type": "integer"
        },
        {
            "key": "platinum_tier_threshold",
            "value": "15000",
            "description": "Points required for Platinum tier",
            "data_type": "integer"
        },
        {
            "key": "diamond_tier_threshold",
            "value": "50000",
            "description": "Points required for Diamond tier",
            "data_type": "integer"
        },
        {
            "key": "welcome_bonus_points",
            "value": "100",
            "description": "Welcome bonus points for new members",
            "data_type": "integer"
        },
        {
            "key": "maintenance_request_points",
            "value": "50",
            "description": "Points for submitting maintenance requests",
            "data_type": "integer"
        },
        {
            "key": "review_points",
            "value": "25",
            "description": "Points for leaving property reviews",
            "data_type": "integer"
        },
        {
            "key": "email_notifications_enabled",
            "value": "true",
            "description": "Enable email notifications",
            "data_type": "boolean"
        },
        {
            "key": "sms_notifications_enabled",
            "value": "true",
            "description": "Enable SMS notifications",
            "data_type": "boolean"
        }
    ]

    for config in configurations:
        existing = db.query(SystemConfiguration).filter(
            SystemConfiguration.key == config["key"]
        ).first()

        if not existing:
            db_config = SystemConfiguration(**config)
            db.add(db_config)

    db.commit()
    print("✅ System configurations seeded")


def seed_tier_benefits(db: Session):
    """Seed membership tier benefits"""
    benefits = [
        # Bronze Benefits
        {"tier": MembershipTier.BRONZE, "benefit_name": "Welcome Bonus", "benefit_description": "100 welcome points", "benefit_value": "100 points"},
        {"tier": MembershipTier.BRONZE, "benefit_name": "Basic Support", "benefit_description": "Standard customer support", "benefit_value": "Standard"},

        # Silver Benefits
        {"tier": MembershipTier.SILVER, "benefit_name": "Priority Support", "benefit_description": "Priority customer support queue", "benefit_value": "Priority"},
        {"tier": MembershipTier.SILVER, "benefit_name": "Birthday Bonus", "benefit_description": "Special birthday points", "benefit_value": "200 points"},
        {"tier": MembershipTier.SILVER, "benefit_name": "Exclusive Rewards", "benefit_description": "Access to Silver-tier exclusive rewards", "benefit_value": "Exclusive Access"},

        # Gold Benefits
        {"tier": MembershipTier.GOLD, "benefit_name": "Concierge Service", "benefit_description": "Personal concierge assistance", "benefit_value": "Available"},
        {"tier": MembershipTier.GOLD, "benefit_name": "Express Maintenance", "benefit_description": "Priority maintenance requests", "benefit_value": "Priority"},
        {"tier": MembershipTier.GOLD, "benefit_name": "Quarterly Bonus", "benefit_description": "Quarterly bonus points", "benefit_value": "500 points"},
        {"tier": MembershipTier.GOLD, "benefit_name": "Rent Discount", "benefit_description": "Monthly rent discount", "benefit_value": "2%"},

        # Platinum Benefits
        {"tier": MembershipTier.PLATINUM, "benefit_name": "Premium Concierge", "benefit_description": "24/7 premium concierge service", "benefit_value": "24/7"},
        {"tier": MembershipTier.PLATINUM, "benefit_name": "VIP Maintenance", "benefit_description": "VIP maintenance service", "benefit_value": "VIP"},
        {"tier": MembershipTier.PLATINUM, "benefit_name": "Premium Rewards", "benefit_description": "Access to premium reward catalog", "benefit_value": "Premium Access"},
        {"tier": MembershipTier.PLATINUM, "benefit_name": "Rent Discount", "benefit_description": "Enhanced monthly rent discount", "benefit_value": "5%"},
        {"tier": MembershipTier.PLATINUM, "benefit_name": "Free Amenities", "benefit_description": "Complimentary amenity access", "benefit_value": "All Amenities"},

        # Diamond Benefits
        {"tier": MembershipTier.DIAMOND, "benefit_name": "Elite Concierge", "benefit_description": "Elite personal concierge", "benefit_value": "Elite"},
        {"tier": MembershipTier.DIAMOND, "benefit_name": "White Glove Service", "benefit_description": "White glove maintenance and service", "benefit_value": "White Glove"},
        {"tier": MembershipTier.DIAMOND, "benefit_name": "Luxury Rewards", "benefit_description": "Exclusive luxury reward catalog", "benefit_value": "Luxury Access"},
        {"tier": MembershipTier.DIAMOND, "benefit_name": "Maximum Rent Discount", "benefit_description": "Maximum monthly rent discount", "benefit_value": "10%"},
        {"tier": MembershipTier.DIAMOND, "benefit_name": "Premium Amenities", "benefit_description": "Access to all premium amenities", "benefit_value": "All Premium"},
        {"tier": MembershipTier.DIAMOND, "benefit_name": "Annual Bonus", "benefit_description": "Annual loyalty bonus", "benefit_value": "5000 points"},
    ]

    for benefit in benefits:
        existing = db.query(TierBenefit).filter(
            TierBenefit.tier == benefit["tier"],
            TierBenefit.benefit_name == benefit["benefit_name"]
        ).first()

        if not existing:
            db_benefit = TierBenefit(**benefit)
            db.add(db_benefit)

    db.commit()
    print("✅ Tier benefits seeded")


def seed_properties(db: Session):
    """Seed sample properties"""
    properties = [
        {
            "name": "Sunset Gardens Apartments",
            "address_line1": "123 Samora Machel Avenue",
            "city": "Harare",
            "state": "Harare Province",
            "postal_code": "263",
            "property_type": "apartment",
            "total_units": 150,
            "contact_phone": "+263 4 555 0100",
            "contact_email": "management@sunsetgardens.co.zw",
            "amenities": {
                "pool": True,
                "gym": True,
                "parking": True,
                "laundry": True,
                "pet_friendly": True,
                "balcony": True
            }
        },
        {
            "name": "Downtown Luxury Towers",
            "address_line1": "456 Jason Moyo Avenue",
            "city": "Harare",
            "state": "Harare Province",
            "postal_code": "263",
            "property_type": "luxury_apartment",
            "total_units": 200,
            "contact_phone": "+263 4 555 0200",
            "contact_email": "concierge@luxurytowers.co.zw",
            "amenities": {
                "pool": True,
                "gym": True,
                "concierge": True,
                "rooftop_deck": True,
                "valet_parking": True,
                "doorman": True
            }
        },
        {
            "name": "Riverside Family Homes",
            "address_line1": "789 Robert Mugabe Way",
            "city": "Bulawayo",
            "state": "Bulawayo Province",
            "postal_code": "263",
            "property_type": "townhouse",
            "total_units": 75,
            "contact_phone": "+263 9 555 0300",
            "contact_email": "info@riversidehomes.co.zw",
            "amenities": {
                "playground": True,
                "community_center": True,
                "parking": True,
                "gardens": True,
                "pet_friendly": True
            }
        }
    ]

    for prop in properties:
        existing = db.query(Property).filter(
            Property.name == prop["name"]
        ).first()

        if not existing:
            db_property = Property(**prop)
            db.add(db_property)

    db.commit()
    print("✅ Properties seeded")


def seed_rewards(db: Session):
    """Seed sample rewards"""
    rewards = [
        # Bronze/Silver Rewards
        {
            "name": "Coffee Shop Gift Card",
            "description": "Enjoy your favorite coffee with this $10 gift card to popular coffee shops",
            "short_description": "$10 coffee shop gift card",
            "points_required": 500,
            "monetary_value": 10.00,
            "category": "Food & Beverage",
            "required_tier": None,
            "is_featured": True
        },
        {
            "name": "Movie Theater Tickets",
            "description": "Two tickets to any movie at participating theaters",
            "short_description": "2 movie tickets",
            "points_required": 1200,
            "monetary_value": 25.00,
            "category": "Entertainment",
            "required_tier": None
        },
        {
            "name": "Amazon Gift Card - $25",
            "description": "Shop for anything you need with this $25 Amazon gift card",
            "short_description": "$25 Amazon gift card",
            "points_required": 2000,
            "monetary_value": 25.00,
            "category": "Shopping",
            "required_tier": None,
            "is_featured": True
        },

        # Silver+ Rewards
        {
            "name": "Spa Day Package",
            "description": "Relax and rejuvenate with a full spa day including massage and facial",
            "short_description": "Full spa day experience",
            "points_required": 5000,
            "monetary_value": 150.00,
            "category": "Wellness",
            "required_tier": MembershipTier.SILVER
        },
        {
            "name": "Grocery Store Credit - $50",
            "description": "Credit towards groceries at major grocery store chains",
            "short_description": "$50 grocery credit",
            "points_required": 4000,
            "monetary_value": 50.00,
            "category": "Groceries",
            "required_tier": MembershipTier.SILVER
        },

        # Gold+ Rewards
        {
            "name": "Weekend Getaway",
            "description": "Two-night stay at a partner hotel in a popular destination",
            "short_description": "2-night hotel stay",
            "points_required": 12000,
            "monetary_value": 300.00,
            "category": "Travel",
            "required_tier": MembershipTier.GOLD,
            "is_featured": True
        },
        {
            "name": "Home Cleaning Service",
            "description": "Professional home cleaning service for your apartment",
            "short_description": "Professional cleaning service",
            "points_required": 8000,
            "monetary_value": 120.00,
            "category": "Home Services",
            "required_tier": MembershipTier.GOLD
        },

        # Platinum+ Rewards
        {
            "name": "Premium Electronics",
            "description": "Latest tablet or smart home device from premium brands",
            "short_description": "Premium electronics device",
            "points_required": 25000,
            "monetary_value": 500.00,
            "category": "Electronics",
            "required_tier": MembershipTier.PLATINUM,
            "is_featured": True
        },
        {
            "name": "Fine Dining Experience",
            "description": "Dinner for two at a Michelin-starred restaurant",
            "short_description": "Michelin-star dining for two",
            "points_required": 15000,
            "monetary_value": 350.00,
            "category": "Fine Dining",
            "required_tier": MembershipTier.PLATINUM
        },

        # Diamond Exclusive
        {
            "name": "Luxury Vacation Package",
            "description": "5-day luxury vacation package including flights and accommodation",
            "short_description": "5-day luxury vacation",
            "points_required": 75000,
            "monetary_value": 2000.00,
            "category": "Luxury Travel",
            "required_tier": MembershipTier.DIAMOND,
            "is_featured": True
        }
    ]

    for reward in rewards:
        existing = db.query(Reward).filter(
            Reward.name == reward["name"]
        ).first()

        if not existing:
            db_reward = Reward(**reward)
            db.add(db_reward)

    db.commit()
    print("✅ Rewards seeded")


def seed_admin_user(db: Session):
    """Seed admin user"""
    admin_email = "admin@tenantloyalty.com"
    existing_admin = db.query(User).filter(User.email == admin_email).first()

    if not existing_admin:
        hashed_password = get_password_hash("admin123!@#")
        admin_user = User(
            email=admin_email,
            hashed_password=hashed_password,
            full_name="System Administrator",
            role=UserRole.ADMIN,
            is_active=True,
            is_verified=True,
            phone_number="+263 4 000 0001",
            city="Harare",
            state="Harare Province",
            country="Zimbabwe"
        )
        db.add(admin_user)
        db.commit()

        # Create loyalty account for admin
        account_number = generate_account_number()
        loyalty_account = LoyaltyAccount(
            user_id=admin_user.id,
            points_balance=100000,  # Give admin lots of points for testing
            total_points_earned=100000,
            membership_tier=MembershipTier.DIAMOND,
            account_number=account_number,
            last_activity=datetime.utcnow()
        )
        db.add(loyalty_account)
        db.commit()

        print(f"✅ Admin user created: {admin_email} / admin123!@#")
    else:
        print("ℹ️ Admin user already exists")


def seed_test_users(db: Session, count: int = 10):
    """Seed test users with loyalty accounts and some activity"""
    print(f"Creating {count} test users...")

    for i in range(count):
        user_email = f"tenant{i+1}@example.com"
        existing_user = db.query(User).filter(User.email == user_email).first()

        if not existing_user:
            hashed_password = get_password_hash("password123")
            user = User(
                email=user_email,
                hashed_password=hashed_password,
                full_name=f"Test Tenant {i+1}",
                role=UserRole.TENANT,
                is_active=True,
                is_verified=True,
                phone_number=generate_random_phone(),
                city=random.choice(["Harare", "Bulawayo", "Mutare", "Gweru", "Kwekwe"]),
                state=random.choice(["Harare Province", "Bulawayo Province", "Manicaland", "Midlands", "Midlands"]),
                country="Zimbabwe",
                created_at=datetime.utcnow() - timedelta(days=random.randint(1, 365))
            )
            db.add(user)
            db.commit()

            # Create loyalty account
            points_earned = random.randint(100, 50000)
            points_redeemed = random.randint(0, min(points_earned, 10000))
            current_balance = points_earned - points_redeemed

            # Determine tier based on total points earned
            if points_earned >= 50000:
                tier = MembershipTier.DIAMOND
            elif points_earned >= 15000:
                tier = MembershipTier.PLATINUM
            elif points_earned >= 5000:
                tier = MembershipTier.GOLD
            elif points_earned >= 1000:
                tier = MembershipTier.SILVER
            else:
                tier = MembershipTier.BRONZE

            account_number = generate_account_number()
            loyalty_account = LoyaltyAccount(
                user_id=user.id,
                points_balance=current_balance,
                total_points_earned=points_earned,
                total_points_redeemed=points_redeemed,
                membership_tier=tier,
                account_number=account_number,
                last_activity=datetime.utcnow() - timedelta(days=random.randint(1, 30))
            )
            db.add(loyalty_account)
            db.commit()

            # Add some transaction history
            transaction_count = random.randint(5, 20)
            for j in range(transaction_count):
                transaction_date = datetime.utcnow() - timedelta(days=random.randint(1, 365))
                transaction_type = random.choice([TransactionType.EARN, TransactionType.REDEEM])

                if transaction_type == TransactionType.EARN:
                    points = random.randint(10, 500)
                    description = random.choice([
                        "Monthly rent payment",
                        "Maintenance request submission",
                        "Property review",
                        "Referral bonus",
                        "Welcome bonus",
                        "Community event participation"
                    ])
                else:
                    points = -random.randint(100, 2000)
                    description = random.choice([
                        "Gift card redemption",
                        "Reward redemption",
                        "Service redemption"
                    ])

                transaction = LoyaltyTransaction(
                    account_id=loyalty_account.id,
                    points=points,
                    transaction_type=transaction_type,
                    status=TransactionStatus.COMPLETED,
                    description=description,
                    created_at=transaction_date,
                    processed_at=transaction_date
                )
                db.add(transaction)

            db.commit()

    print(f"✅ {count} test users created with loyalty accounts and transaction history")


def main():
    """Main seeding function"""
    print("🌱 Starting database seeding...")

    # Create a database session
    db = SessionLocal()

    try:
        # Seed data in order
        seed_system_configurations(db)
        seed_tier_benefits(db)
        seed_properties(db)
        seed_rewards(db)
        seed_admin_user(db)
        seed_test_users(db, count=15)

        print("\n🎉 Database seeding completed successfully!")
        print("\nTest accounts created:")
        print("Admin: admin@tenantloyalty.com / admin123!@#")
        print("Tenants: tenant1@example.com through tenant15@example.com / password123")

    except Exception as e:
        print(f"❌ Error during seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()