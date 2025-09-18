"""
Database utility functions for Tenant Loyalty System
Contains helper functions for common database operations
"""

from typing import List, Optional, Dict, Any, Type, TypeVar
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, asc, and_, or_
from datetime import datetime, timedelta
import logging

from app.models.comprehensive_models import (
    User, LoyaltyAccount, LoyaltyTransaction, PointBalance,
    TransactionType, TransactionStatus, MembershipTier,
    Reward, RewardRedemption, SystemConfiguration
)

logger = logging.getLogger(__name__)

T = TypeVar('T')


class DatabaseUtils:
    """Utility class for common database operations"""

    @staticmethod
    def get_user_by_email(db: Session, email: str) -> Optional[User]:
        """Get user by email address"""
        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def get_user_by_id(db: Session, user_id: int) -> Optional[User]:
        """Get user by ID"""
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def get_loyalty_account_by_user_id(db: Session, user_id: int) -> Optional[LoyaltyAccount]:
        """Get loyalty account by user ID"""
        return db.query(LoyaltyAccount).filter(LoyaltyAccount.user_id == user_id).first()

    @staticmethod
    def get_loyalty_account_by_account_number(db: Session, account_number: str) -> Optional[LoyaltyAccount]:
        """Get loyalty account by account number"""
        return db.query(LoyaltyAccount).filter(LoyaltyAccount.account_number == account_number).first()

    @staticmethod
    def get_active_rewards(db: Session, tier: Optional[MembershipTier] = None) -> List[Reward]:
        """Get active rewards, optionally filtered by membership tier"""
        query = db.query(Reward).filter(Reward.is_active == True)

        if tier:
            query = query.filter(or_(Reward.required_tier == None, Reward.required_tier == tier))

        return query.order_by(Reward.points_required).all()

    @staticmethod
    def get_system_config(db: Session, key: str, default_value: Any = None) -> Any:
        """Get system configuration value"""
        config = db.query(SystemConfiguration).filter(
            SystemConfiguration.key == key,
            SystemConfiguration.is_active == True
        ).first()

        if not config:
            return default_value

        # Convert value based on data type
        if config.data_type == "integer":
            return int(config.value)
        elif config.data_type == "float":
            return float(config.value)
        elif config.data_type == "boolean":
            return config.value.lower() == "true"
        elif config.data_type == "json":
            import json
            return json.loads(config.value)
        else:
            return config.value

    @staticmethod
    def get_transaction_history(
        db: Session,
        account_id: int,
        limit: int = 50,
        offset: int = 0,
        transaction_type: Optional[TransactionType] = None
    ) -> List[LoyaltyTransaction]:
        """Get transaction history for an account"""
        query = db.query(LoyaltyTransaction).filter(LoyaltyTransaction.account_id == account_id)

        if transaction_type:
            query = query.filter(LoyaltyTransaction.transaction_type == transaction_type)

        return query.order_by(desc(LoyaltyTransaction.created_at)).offset(offset).limit(limit).all()

    @staticmethod
    def get_points_expiring_soon(
        db: Session,
        account_id: int,
        days_ahead: int = 30
    ) -> List[PointBalance]:
        """Get points expiring within specified days"""
        expiry_date = datetime.utcnow() + timedelta(days=days_ahead)

        return db.query(PointBalance).filter(
            PointBalance.account_id == account_id,
            PointBalance.expires_at <= expiry_date,
            PointBalance.points > 0,
            PointBalance.is_expired == False
        ).order_by(PointBalance.expires_at).all()

    @staticmethod
    def calculate_tier_progress(total_points_earned: int) -> Dict[str, Any]:
        """Calculate membership tier and progress to next tier"""
        tiers = [
            (MembershipTier.BRONZE, 0),
            (MembershipTier.SILVER, 1000),
            (MembershipTier.GOLD, 5000),
            (MembershipTier.PLATINUM, 15000),
            (MembershipTier.DIAMOND, 50000)
        ]

        current_tier = MembershipTier.BRONZE
        current_threshold = 0
        next_tier = None
        next_threshold = None

        for tier, threshold in tiers:
            if total_points_earned >= threshold:
                current_tier = tier
                current_threshold = threshold
            else:
                next_tier = tier
                next_threshold = threshold
                break

        if next_tier:
            points_to_next = next_threshold - total_points_earned
            progress_percentage = ((total_points_earned - current_threshold) /
                                 (next_threshold - current_threshold)) * 100
        else:
            points_to_next = 0
            progress_percentage = 100

        return {
            "current_tier": current_tier,
            "next_tier": next_tier,
            "points_to_next_tier": points_to_next,
            "progress_percentage": min(progress_percentage, 100)
        }

    @staticmethod
    def get_user_statistics(db: Session, user_id: int) -> Dict[str, Any]:
        """Get comprehensive user statistics"""
        user = DatabaseUtils.get_user_by_id(db, user_id)
        if not user:
            return {}

        loyalty_account = DatabaseUtils.get_loyalty_account_by_user_id(db, user_id)
        if not loyalty_account:
            return {}

        # Get transaction statistics
        total_transactions = db.query(LoyaltyTransaction).filter(
            LoyaltyTransaction.account_id == loyalty_account.id
        ).count()

        points_earned_last_30_days = db.query(func.sum(LoyaltyTransaction.points)).filter(
            LoyaltyTransaction.account_id == loyalty_account.id,
            LoyaltyTransaction.transaction_type == TransactionType.EARN,
            LoyaltyTransaction.created_at >= datetime.utcnow() - timedelta(days=30)
        ).scalar() or 0

        redemptions_count = db.query(RewardRedemption).filter(
            RewardRedemption.user_id == user_id
        ).count()

        # Calculate tier progress
        tier_info = DatabaseUtils.calculate_tier_progress(loyalty_account.total_points_earned)

        # Get expiring points
        expiring_points = db.query(func.sum(PointBalance.points)).filter(
            PointBalance.account_id == loyalty_account.id,
            PointBalance.expires_at <= datetime.utcnow() + timedelta(days=30),
            PointBalance.points > 0,
            PointBalance.is_expired == False
        ).scalar() or 0

        return {
            "user_id": user_id,
            "account_number": loyalty_account.account_number,
            "current_balance": loyalty_account.points_balance,
            "total_earned": loyalty_account.total_points_earned,
            "total_redeemed": loyalty_account.total_points_redeemed,
            "membership_tier": loyalty_account.membership_tier,
            "tier_progress": tier_info,
            "total_transactions": total_transactions,
            "points_earned_last_30_days": points_earned_last_30_days,
            "total_redemptions": redemptions_count,
            "points_expiring_soon": expiring_points,
            "last_activity": loyalty_account.last_activity,
            "member_since": user.created_at
        }


class LoyaltyPointsManager:
    """Manager class for loyalty points operations"""

    def __init__(self, db: Session):
        self.db = db

    def award_points(
        self,
        account_id: int,
        points: int,
        description: str,
        reference_id: Optional[str] = None,
        expires_in_months: Optional[int] = None
    ) -> LoyaltyTransaction:
        """Award points to a loyalty account"""
        try:
            # Get account
            account = self.db.query(LoyaltyAccount).filter(LoyaltyAccount.id == account_id).first()
            if not account:
                raise ValueError(f"Loyalty account {account_id} not found")

            # Create transaction
            transaction = LoyaltyTransaction(
                account_id=account_id,
                points=points,
                transaction_type=TransactionType.EARN,
                status=TransactionStatus.COMPLETED,
                description=description,
                reference_id=reference_id,
                processed_at=datetime.utcnow()
            )

            if expires_in_months:
                transaction.expires_at = datetime.utcnow() + timedelta(days=expires_in_months * 30)

            self.db.add(transaction)

            # Update account balance
            account.points_balance += points
            account.total_points_earned += points
            account.last_activity = datetime.utcnow()

            # Update tier if necessary
            tier_info = DatabaseUtils.calculate_tier_progress(account.total_points_earned)
            account.membership_tier = tier_info["current_tier"]
            account.points_to_next_tier = tier_info["points_to_next_tier"]

            # Create point balance record for expiration tracking
            if expires_in_months:
                expires_at = datetime.utcnow() + timedelta(days=expires_in_months * 30)
            else:
                # Default expiration from system config
                default_expiry = DatabaseUtils.get_system_config(self.db, "points_expiry_months", 24)
                expires_at = datetime.utcnow() + timedelta(days=default_expiry * 30)

            point_balance = PointBalance(
                account_id=account_id,
                points=points,
                original_points=points,
                earned_date=datetime.utcnow(),
                expires_at=expires_at
            )
            self.db.add(point_balance)

            self.db.commit()
            logger.info(f"Awarded {points} points to account {account_id}")
            return transaction

        except Exception as e:
            self.db.rollback()
            logger.error(f"Error awarding points: {e}")
            raise

    def redeem_points(
        self,
        account_id: int,
        points: int,
        description: str,
        reference_id: Optional[str] = None
    ) -> LoyaltyTransaction:
        """Redeem points from a loyalty account using FIFO"""
        try:
            # Get account
            account = self.db.query(LoyaltyAccount).filter(LoyaltyAccount.id == account_id).first()
            if not account:
                raise ValueError(f"Loyalty account {account_id} not found")

            if account.points_balance < points:
                raise ValueError(f"Insufficient points. Available: {account.points_balance}, Required: {points}")

            # Get available point balances (FIFO - oldest first)
            available_balances = self.db.query(PointBalance).filter(
                PointBalance.account_id == account_id,
                PointBalance.points > 0,
                PointBalance.is_expired == False
            ).order_by(PointBalance.earned_date).all()

            # Deduct points using FIFO
            remaining_to_deduct = points
            for balance in available_balances:
                if remaining_to_deduct <= 0:
                    break

                deduction = min(balance.points, remaining_to_deduct)
                balance.points -= deduction
                remaining_to_deduct -= deduction

            if remaining_to_deduct > 0:
                raise ValueError("Unable to deduct all points - insufficient available balances")

            # Create transaction
            transaction = LoyaltyTransaction(
                account_id=account_id,
                points=-points,  # Negative for redemption
                transaction_type=TransactionType.REDEEM,
                status=TransactionStatus.COMPLETED,
                description=description,
                reference_id=reference_id,
                processed_at=datetime.utcnow()
            )
            self.db.add(transaction)

            # Update account balance
            account.points_balance -= points
            account.total_points_redeemed += points
            account.last_activity = datetime.utcnow()

            self.db.commit()
            logger.info(f"Redeemed {points} points from account {account_id}")
            return transaction

        except Exception as e:
            self.db.rollback()
            logger.error(f"Error redeeming points: {e}")
            raise

    def adjust_points(
        self,
        account_id: int,
        points: int,
        description: str,
        reference_id: Optional[str] = None
    ) -> LoyaltyTransaction:
        """Make a points adjustment (positive or negative)"""
        try:
            # Get account
            account = self.db.query(LoyaltyAccount).filter(LoyaltyAccount.id == account_id).first()
            if not account:
                raise ValueError(f"Loyalty account {account_id} not found")

            # Create transaction
            transaction = LoyaltyTransaction(
                account_id=account_id,
                points=points,
                transaction_type=TransactionType.ADJUSTMENT,
                status=TransactionStatus.COMPLETED,
                description=description,
                reference_id=reference_id,
                processed_at=datetime.utcnow()
            )
            self.db.add(transaction)

            # Update account balance
            if points > 0:
                # Positive adjustment - add to earned total and create point balance
                account.points_balance += points
                account.total_points_earned += points

                default_expiry = DatabaseUtils.get_system_config(self.db, "points_expiry_months", 24)
                expires_at = datetime.utcnow() + timedelta(days=default_expiry * 30)

                point_balance = PointBalance(
                    account_id=account_id,
                    points=points,
                    original_points=points,
                    earned_date=datetime.utcnow(),
                    expires_at=expires_at
                )
                self.db.add(point_balance)
            else:
                # Negative adjustment - deduct from balance
                account.points_balance += points  # points is negative
                if account.points_balance < 0:
                    account.points_balance = 0

            account.last_activity = datetime.utcnow()

            # Update tier if necessary
            tier_info = DatabaseUtils.calculate_tier_progress(account.total_points_earned)
            account.membership_tier = tier_info["current_tier"]
            account.points_to_next_tier = tier_info["points_to_next_tier"]

            self.db.commit()
            logger.info(f"Adjusted {points} points for account {account_id}")
            return transaction

        except Exception as e:
            self.db.rollback()
            logger.error(f"Error adjusting points: {e}")
            raise

    def expire_points(self, cutoff_date: Optional[datetime] = None) -> int:
        """Expire points that have passed their expiration date"""
        if not cutoff_date:
            cutoff_date = datetime.utcnow()

        try:
            expired_balances = self.db.query(PointBalance).filter(
                PointBalance.expires_at <= cutoff_date,
                PointBalance.points > 0,
                PointBalance.is_expired == False
            ).all()

            total_expired = 0
            for balance in expired_balances:
                if balance.points > 0:
                    # Create expiration transaction
                    transaction = LoyaltyTransaction(
                        account_id=balance.account_id,
                        points=-balance.points,
                        transaction_type=TransactionType.EXPIRE,
                        status=TransactionStatus.COMPLETED,
                        description=f"Points expired (earned on {balance.earned_date.date()})",
                        processed_at=datetime.utcnow()
                    )
                    self.db.add(transaction)

                    # Update account balance
                    account = self.db.query(LoyaltyAccount).filter(
                        LoyaltyAccount.id == balance.account_id
                    ).first()
                    if account:
                        account.points_balance -= balance.points
                        account.last_activity = datetime.utcnow()

                    total_expired += balance.points
                    balance.points = 0
                    balance.is_expired = True

            self.db.commit()
            logger.info(f"Expired {total_expired} points for {len(expired_balances)} point balances")
            return total_expired

        except Exception as e:
            self.db.rollback()
            logger.error(f"Error expiring points: {e}")
            raise


class DatabaseBackup:
    """Utility class for database backup and maintenance operations"""

    @staticmethod
    def get_database_stats(db: Session) -> Dict[str, Any]:
        """Get database statistics"""
        stats = {}

        # User statistics
        stats['total_users'] = db.query(User).count()
        stats['active_users'] = db.query(User).filter(User.is_active == True).count()
        stats['verified_users'] = db.query(User).filter(User.is_verified == True).count()

        # Loyalty statistics
        stats['total_loyalty_accounts'] = db.query(LoyaltyAccount).count()
        stats['active_loyalty_accounts'] = db.query(LoyaltyAccount).filter(LoyaltyAccount.is_active == True).count()

        # Points statistics
        stats['total_points_in_circulation'] = db.query(func.sum(LoyaltyAccount.points_balance)).scalar() or 0
        stats['total_points_earned'] = db.query(func.sum(LoyaltyAccount.total_points_earned)).scalar() or 0
        stats['total_points_redeemed'] = db.query(func.sum(LoyaltyAccount.total_points_redeemed)).scalar() or 0

        # Transaction statistics
        stats['total_transactions'] = db.query(LoyaltyTransaction).count()
        stats['transactions_last_30_days'] = db.query(LoyaltyTransaction).filter(
            LoyaltyTransaction.created_at >= datetime.utcnow() - timedelta(days=30)
        ).count()

        # Reward statistics
        stats['total_rewards'] = db.query(Reward).count()
        stats['active_rewards'] = db.query(Reward).filter(Reward.is_active == True).count()
        stats['total_redemptions'] = db.query(RewardRedemption).count()

        # Tier distribution
        tier_distribution = db.query(
            LoyaltyAccount.membership_tier,
            func.count(LoyaltyAccount.id)
        ).group_by(LoyaltyAccount.membership_tier).all()

        stats['tier_distribution'] = {tier.value: count for tier, count in tier_distribution}

        return stats

    @staticmethod
    def cleanup_old_data(db: Session, days_to_keep: int = 365) -> Dict[str, int]:
        """Clean up old data (use with caution in production)"""
        cutoff_date = datetime.utcnow() - timedelta(days=days_to_keep)
        cleanup_stats = {}

        try:
            # Clean up old expired point balances
            expired_balances_deleted = db.query(PointBalance).filter(
                PointBalance.is_expired == True,
                PointBalance.created_at < cutoff_date
            ).delete()
            cleanup_stats['expired_point_balances_deleted'] = expired_balances_deleted

            # Clean up old completed transactions (keep financial records longer)
            old_transactions_archived = db.query(LoyaltyTransaction).filter(
                LoyaltyTransaction.status == TransactionStatus.COMPLETED,
                LoyaltyTransaction.created_at < cutoff_date - timedelta(days=365)  # Extra year for financial records
            ).count()
            cleanup_stats['old_transactions_found'] = old_transactions_archived

            db.commit()
            logger.info(f"Database cleanup completed: {cleanup_stats}")
            return cleanup_stats

        except Exception as e:
            db.rollback()
            logger.error(f"Error during database cleanup: {e}")
            raise