"""
Comprehensive Database Initialization Script for Tenant Loyalty System
This script initializes the database with all tables and optionally seeds with test data
"""

import sys
import os
import argparse
from pathlib import Path

# Add the app directory to the Python path
sys.path.append(str(Path(__file__).parent))

from app.db.database import (
    Base, engine, SessionLocal, create_tables,
    check_database_connection, SQLALCHEMY_DATABASE_URL
)
from app.models.comprehensive_models import *  # Import all models
from app.db.seed_data import main as seed_database
from app.core.security import get_password_hash
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def init_database_tables():
    """Initialize all database tables"""
    try:
        print("🔧 Creating database tables...")
        create_tables()
        print("✅ Database tables created successfully!")
        return True
    except Exception as e:
        print(f"❌ Error creating database tables: {e}")
        return False


def verify_database_setup():
    """Verify database setup and connections"""
    print("🔍 Verifying database setup...")

    # Check connection
    if not check_database_connection():
        print("❌ Database connection failed!")
        return False

    print(f"✅ Database connection successful!")
    print(f"📍 Database URL: {SQLALCHEMY_DATABASE_URL}")

    # Check if tables exist
    db = SessionLocal()
    try:
        # Try to query a few core tables
        user_count = db.query(User).count()
        reward_count = db.query(Reward).count()
        config_count = db.query(SystemConfiguration).count()

        print(f"📊 Database Statistics:")
        print(f"   Users: {user_count}")
        print(f"   Rewards: {reward_count}")
        print(f"   System Configurations: {config_count}")

        return True

    except Exception as e:
        print(f"❌ Error verifying database: {e}")
        return False
    finally:
        db.close()


def create_minimal_admin():
    """Create a minimal admin user if none exists"""
    db = SessionLocal()

    try:
        # Check if any admin user exists
        admin_user = db.query(User).filter(User.role == UserRole.ADMIN).first()

        if not admin_user:
            print("👤 Creating minimal admin user...")
            hashed_password = get_password_hash("admin123")
            admin_user = User(
                email="admin@localhost",
                hashed_password=hashed_password,
                full_name="System Administrator",
                role=UserRole.ADMIN,
                is_active=True,
                is_verified=True
            )
            db.add(admin_user)
            db.commit()

            print("✅ Minimal admin user created!")
            print("📧 Email: admin@localhost")
            print("🔑 Password: admin123")
            print("⚠️  IMPORTANT: Change this password in production!")
        else:
            print("ℹ️  Admin user already exists")

    except Exception as e:
        print(f"❌ Error creating admin user: {e}")
        db.rollback()
    finally:
        db.close()


def main():
    """Main initialization function"""
    parser = argparse.ArgumentParser(description='Initialize Tenant Loyalty System Database')
    parser.add_argument(
        '--seed',
        action='store_true',
        help='Seed database with test data after initialization'
    )
    parser.add_argument(
        '--minimal',
        action='store_true',
        help='Create only minimal admin user (no test data)'
    )
    parser.add_argument(
        '--verify-only',
        action='store_true',
        help='Only verify database setup, do not initialize'
    )

    args = parser.parse_args()

    print("🚀 Tenant Loyalty System - Database Initialization")
    print("=" * 50)

    # Verify database setup first
    if not verify_database_setup():
        if args.verify_only:
            print("❌ Database verification failed!")
            sys.exit(1)

        print("🔧 Database needs initialization...")

        # Initialize tables
        if not init_database_tables():
            print("❌ Failed to initialize database tables!")
            sys.exit(1)

        # Verify again after initialization
        if not verify_database_setup():
            print("❌ Database verification failed after initialization!")
            sys.exit(1)

    if args.verify_only:
        print("✅ Database verification completed successfully!")
        return

    # Create admin user
    if args.minimal or not args.seed:
        create_minimal_admin()

    # Seed with test data if requested
    if args.seed:
        print("\n🌱 Seeding database with test data...")
        try:
            seed_database()
        except Exception as e:
            print(f"❌ Error seeding database: {e}")
            sys.exit(1)

    print("\n🎉 Database initialization completed successfully!")

    if args.seed:
        print("\n📋 Quick Start Guide:")
        print("1. Admin Panel: admin@tenantloyalty.com / admin123!@#")
        print("2. Test Tenants: tenant1@example.com through tenant15@example.com / password123")
        print("3. Start the server: python -m uvicorn app.main:app --reload")
        print("4. API Documentation: http://localhost:8000/docs")
    elif args.minimal:
        print("\n📋 Quick Start Guide:")
        print("1. Admin Login: admin@localhost / admin123")
        print("2. Start the server: python -m uvicorn app.main:app --reload")
        print("3. API Documentation: http://localhost:8000/docs")
        print("⚠️  Remember to change the admin password!")


if __name__ == "__main__":
    main()
