#!/usr/bin/env python3
"""
Test script to verify database content
"""

import sqlite3
from pathlib import Path

def test_database():
    """Test database connection and content"""

    db_path = Path(__file__).parent / "tenant_loyalty.db"

    if not db_path.exists():
        print("Database file not found!")
        return False

    print("Testing Tenant Loyalty System Database")
    print("=" * 50)

    try:
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()

        # Check tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = cursor.fetchall()
        print(f"Tables in database ({len(tables)}):")
        for table in tables:
            print(f"  - {table[0]}")

        print()

        # Check system configurations
        cursor.execute("SELECT COUNT(*) FROM system_configurations")
        config_count = cursor.fetchone()[0]
        print(f"System configurations: {config_count}")

        if config_count > 0:
            cursor.execute("SELECT key, value FROM system_configurations LIMIT 3")
            configs = cursor.fetchall()
            print("Sample configurations:")
            for key, value in configs:
                print(f"  - {key}: {value}")

        print()

        # Check rewards
        cursor.execute("SELECT COUNT(*) FROM rewards")
        reward_count = cursor.fetchone()[0]
        print(f"Rewards available: {reward_count}")

        if reward_count > 0:
            cursor.execute("SELECT name, points_required FROM rewards LIMIT 3")
            rewards = cursor.fetchall()
            print("Sample rewards:")
            for name, points in rewards:
                print(f"  - {name}: {points} points")

        print()

        # Check users
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        print(f"Users in database: {user_count}")

        conn.close()
        print("\nDatabase test completed successfully!")
        return True

    except Exception as e:
        print(f"Database test failed: {e}")
        return False

if __name__ == "__main__":
    test_database()