import sys
import os
from pathlib import Path

# Add the app directory to the Python path
sys.path.append(str(Path(__file__).parent))

from app.db.database import Base, engine, SessionLocal
from app.models.user import User, UserRole
from app.core.security import get_password_hash

def init_db():
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # Check if test user already exists
        test_user = db.query(User).filter(User.email == "test@example.com").first()
        
        if not test_user:
            # Create test user
            hashed_password = get_password_hash("password123")
            test_user = User(
                email="test@example.com",
                hashed_password=hashed_password,
                full_name="Test User",
                role=UserRole.TENANT,
                is_active=True
            )
            db.add(test_user)
            db.commit()
            print("✅ Test user created successfully!")
            print(f"Email: test@example.com")
            print(f"Password: password123")
        else:
            print("ℹ️ Test user already exists in the database.")
            
    except Exception as e:
        print(f"❌ Error initializing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Initializing database...")
    init_db()
    print("Done!")
