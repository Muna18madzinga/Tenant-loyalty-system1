# Tenant Loyalty System - Database Documentation

## Overview

This document provides comprehensive information about the database system for the Tenant Loyalty System. The system uses SQLAlchemy ORM with support for multiple database backends (SQLite, PostgreSQL, MySQL).

## Database Architecture

### Core Components

1. **User Management**: User accounts, roles, and authentication
2. **Loyalty System**: Points, transactions, tiers, and balances
3. **Rewards System**: Reward catalog, redemptions, and fulfillment
4. **Property Management**: Properties, tenant relationships, and leases
5. **Payment System**: Payment methods, transactions, and billing
6. **Notification System**: Multi-channel communication
7. **System Configuration**: Dynamic system settings

### Database Schema

#### Core Tables

- `users` - User accounts and profiles
- `loyalty_accounts` - Loyalty program enrollment
- `loyalty_transactions` - Points earning and redemption history
- `point_balances` - FIFO point expiration tracking
- `rewards` - Reward catalog
- `reward_redemptions` - Reward redemption tracking
- `properties` - Property information
- `tenant_properties` - Tenant-property relationships
- `payment_methods` - Stored payment methods
- `payments` - Payment transaction history
- `notifications` - User notifications
- `system_configurations` - Dynamic system settings

#### Supporting Tables

- `tier_benefits` - Membership tier benefits
- `reward_tags` - Reward categorization
- `referrals` - Referral program tracking
- `support_tickets` - Customer support system
- `audit_logs` - System audit trail
- `api_keys` - API access management

## Setup and Installation

### 1. Environment Configuration

Copy the environment template and configure your settings:

```bash
cp .env.example .env
# Edit .env with your database settings
```

#### Database Types

**SQLite (Development)**
```env
DATABASE_TYPE=sqlite
DB_NAME=tenant_loyalty.db
```

**PostgreSQL (Production)**
```env
DATABASE_TYPE=postgresql
DB_HOST=localhost
DB_PORT=5432
DB_USER=loyalty_user
DB_PASSWORD=your_password
DB_NAME=tenant_loyalty
```

**MySQL (Alternative)**
```env
DATABASE_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=loyalty_user
DB_PASSWORD=your_password
DB_NAME=tenant_loyalty
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Database Initialization

#### Quick Start (with test data)
```bash
python init_db.py --seed
```

#### Minimal Setup (production)
```bash
python init_db.py --minimal
```

#### Verify Setup Only
```bash
python init_db.py --verify-only
```

## Database Operations

### Migration Management

#### Initialize Alembic (if not already done)
```bash
alembic init migrations
```

#### Create Migration
```bash
alembic revision --autogenerate -m "Description of changes"
```

#### Apply Migrations
```bash
alembic upgrade head
```

#### Rollback Migration
```bash
alembic downgrade -1
```

### Data Seeding

#### Full Test Data Seeding
```bash
python app/db/seed_data.py
```

The seeding script creates:
- System configurations
- Membership tier benefits
- Sample properties
- Reward catalog
- Admin user
- Test tenant users with transaction history

### Database Utilities

#### Using Database Utils
```python
from app.db.utils import DatabaseUtils, LoyaltyPointsManager
from app.db.database import SessionLocal

db = SessionLocal()

# Get user statistics
stats = DatabaseUtils.get_user_statistics(db, user_id=1)

# Award points
points_manager = LoyaltyPointsManager(db)
transaction = points_manager.award_points(
    account_id=1,
    points=100,
    description="Monthly rent payment",
    reference_id="rent_2024_01"
)

# Redeem points
transaction = points_manager.redeem_points(
    account_id=1,
    points=500,
    description="Gift card redemption"
)
```

## Data Models

### User System

```python
class User(Base):
    id: int
    email: str
    hashed_password: str
    full_name: str
    role: UserRole
    is_active: bool
    is_verified: bool
    # ... additional fields
```

### Loyalty System

```python
class LoyaltyAccount(Base):
    id: int
    user_id: int
    points_balance: int
    total_points_earned: int
    membership_tier: MembershipTier
    account_number: str
    # ... additional fields

class LoyaltyTransaction(Base):
    id: int
    account_id: int
    points: int
    transaction_type: TransactionType
    status: TransactionStatus
    description: str
    # ... additional fields
```

### Reward System

```python
class Reward(Base):
    id: int
    name: str
    description: str
    points_required: int
    monetary_value: Decimal
    required_tier: MembershipTier
    # ... additional fields

class RewardRedemption(Base):
    id: int
    user_id: int
    reward_id: int
    points_used: int
    status: RedemptionStatus
    # ... additional fields
```

## Configuration Management

### System Configurations

The system uses dynamic configuration stored in the database:

```python
from app.db.utils import DatabaseUtils

# Get configuration value
points_per_dollar = DatabaseUtils.get_system_config(
    db, "points_per_dollar_spent", default_value=10
)

# Configuration types: string, integer, float, boolean, json
```

### Key Configuration Settings

- `points_per_dollar_spent`: Points earned per dollar spent
- `points_expiry_months`: Point expiration period
- `referral_points_reward`: Points for successful referrals
- `*_tier_threshold`: Points required for each tier
- `welcome_bonus_points`: New member welcome bonus

## Security Considerations

### Data Protection

1. **Password Hashing**: Uses bcrypt for secure password storage
2. **API Keys**: Hashed storage with prefix for identification
3. **Audit Logging**: Comprehensive audit trail for all operations
4. **Foreign Key Constraints**: Enabled for data integrity

### Access Control

1. **Role-Based Access**: TENANT, PROPERTY_MANAGER, ADMIN, SUPER_ADMIN
2. **API Authentication**: JWT token-based authentication
3. **Database Sessions**: Proper session management and cleanup

## Performance Optimization

### Indexing Strategy

- Primary keys and foreign keys are automatically indexed
- Custom indexes on frequently queried columns:
  - `users.email`
  - `loyalty_accounts.account_number`
  - `loyalty_transactions.account_id`, `created_at`
  - `notifications.user_id`, `created_at`

### Query Optimization

1. **Lazy Loading**: Relationships loaded on demand
2. **Connection Pooling**: Configured for production use
3. **Query Logging**: Enable with `SQL_ECHO=true` for debugging

## Monitoring and Maintenance

### Database Statistics

```python
from app.db.utils import DatabaseBackup

stats = DatabaseBackup.get_database_stats(db)
# Returns comprehensive database statistics
```

### Cleanup Operations

```python
# Clean up old data (use with caution)
cleanup_stats = DatabaseBackup.cleanup_old_data(db, days_to_keep=365)
```

### Point Expiration

```python
# Run point expiration process
points_manager = LoyaltyPointsManager(db)
expired_points = points_manager.expire_points()
```

## Backup and Recovery

### SQLite Backup
```bash
cp tenant_loyalty.db tenant_loyalty_backup_$(date +%Y%m%d).db
```

### PostgreSQL Backup
```bash
pg_dump -h localhost -U loyalty_user tenant_loyalty > backup_$(date +%Y%m%d).sql
```

### MySQL Backup
```bash
mysqldump -h localhost -u loyalty_user -p tenant_loyalty > backup_$(date +%Y%m%d).sql
```

## Testing

### Test Database Setup

```python
# Use separate test database
DATABASE_URL="sqlite:///./test_loyalty.db"

# Or use in-memory database for faster tests
DATABASE_URL="sqlite:///:memory:"
```

### Sample Test Data

The seeding script creates realistic test data:
- 15 test tenant users
- Transaction history for each user
- Complete reward catalog
- System configurations

## Troubleshooting

### Common Issues

1. **Foreign Key Constraints**: Ensure SQLite has `PRAGMA foreign_keys=ON`
2. **Connection Pool**: Adjust pool settings for high-load environments
3. **Migration Conflicts**: Use `alembic merge` for concurrent migrations

### Debug Mode

Enable SQL query logging:
```env
SQL_ECHO=true
```

### Connection Testing

```python
from app.db.database import check_database_connection

if check_database_connection():
    print("Database connection successful")
else:
    print("Database connection failed")
```

## Production Deployment

### Environment Setup

1. Use PostgreSQL or MySQL for production
2. Configure connection pooling
3. Set up regular backups
4. Enable monitoring and alerting
5. Use environment variables for sensitive data

### Performance Tuning

1. **Database Configuration**: Tune for your workload
2. **Connection Pool**: Adjust based on concurrent users
3. **Indexes**: Monitor query performance and add indexes as needed
4. **Cleanup Jobs**: Schedule regular cleanup of old data

## API Integration

The database is designed to work seamlessly with the FastAPI application:

```python
from app.db.database import get_db
from fastapi import Depends

@router.get("/users/{user_id}/stats")
async def get_user_stats(user_id: int, db: Session = Depends(get_db)):
    return DatabaseUtils.get_user_statistics(db, user_id)
```

## Support and Documentation

For additional help:
1. Check the API documentation at `/docs` when running the server
2. Review the model definitions in `app/models/comprehensive_models.py`
3. Examine utility functions in `app/db/utils.py`
4. Look at seeding examples in `app/db/seed_data.py`