#!/usr/bin/env python3
"""
Simple database creation script for Tenant Loyalty System
This script creates the SQLite database file and all tables
"""

import os
import sys
from pathlib import Path

# Add the app directory to the Python path
sys.path.append(str(Path(__file__).parent))

try:
    from app.db.database import create_tables, check_database_connection, engine, SQLALCHEMY_DATABASE_URL
    from app.models.comprehensive_models import *  # Import all models to register them

    def main():
        print("🚀 Creating Tenant Loyalty System Database")
        print("=" * 50)
        print(f"Database URL: {SQLALCHEMY_DATABASE_URL}")

        # Create all tables
        print("🔧 Creating database tables...")
        try:
            create_tables()
            print("✅ Database tables created successfully!")
        except Exception as e:
            print(f"❌ Error creating tables: {e}")
            return False

        # Check connection
        print("🔍 Verifying database connection...")
        if check_database_connection():
            print("✅ Database connection verified!")
            print("\n🎉 Database setup completed successfully!")
            print("\nNext steps:")
            print("1. Run: python init_db.py --seed (to add sample data)")
            print("2. Or run: python init_db.py --minimal (for minimal setup)")
            return True
        else:
            print("❌ Database connection failed!")
            return False

    if __name__ == "__main__":
        success = main()
        sys.exit(0 if success else 1)

except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Make sure you have installed the requirements: pip install -r requirements.txt")
    sys.exit(1)
except Exception as e:
    print(f"❌ Unexpected error: {e}")
    sys.exit(1)