"""
Advanced Reward Engine for Multi-tenant Loyalty System
Intelligent, rule-based reward calculation and personalization
"""

from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
import json
import logging
from decimal import Decimal
from enum import Enum

from app.models.ai_models import (
    Customer, CustomerMembership, CustomerTransaction, Location,
    Organization, LoyaltyProgram, Reward, RewardRedemption
)

logger = logging.getLogger(__name__)


class RewardTrigger(str, Enum):
    PURCHASE = "purchase"
    CHECK_IN = "check_in"
    REFERRAL = "referral"
    BIRTHDAY = "birthday"
    ANNIVERSARY = "anniversary"
    MILESTONE = "milestone"
    BEHAVIOR = "behavior"
    LOCATION = "location"
    TIME_BASED = "time_based"
    GAMIFICATION = "gamification"


class RewardType(str, Enum):
    POINTS = "points"
    DISCOUNT = "discount"
    FREE_ITEM = "free_item"
    CASHBACK = "cashback"
    UPGRADE = "upgrade"
    EXPERIENCE = "experience"
    EARLY_ACCESS = "early_access"
    SHIPPING = "shipping"


class AdvancedRewardEngine:
    """
    Sophisticated reward engine with AI-driven personalization and rule-based calculations
    """

    def __init__(self):
        self.base_point_rate = 1.0  # 1 point per $1 spent
        self.tier_multipliers = {
            'bronze': 1.0,
            'silver': 1.2,
            'gold': 1.5,
            'platinum': 2.0,
            'diamond': 2.5
        }
        self.special_event_multipliers = {}
        self.personalization_cache = {}

    async def calculate_transaction_rewards(self,
                                          customer_id: int,
                                          transaction_data: Dict[str, Any],
                                          db: Session) -> Dict[str, Any]:
        """
        Calculate comprehensive rewards for a transaction
        """
        try:
            # Get customer and membership data
            customer = db.query(Customer).filter(Customer.id == customer_id).first()
            if not customer:
                return {'error': 'Customer not found'}

            membership = db.query(CustomerMembership).filter(
                CustomerMembership.customer_id == customer_id
            ).first()
            if not membership:
                return {'error': 'Customer membership not found'}

            # Get loyalty program rules
            program = db.query(LoyaltyProgram).filter(
                LoyaltyProgram.id == membership.program_id
            ).first()

            transaction_amount = Decimal(str(transaction_data.get('amount', 0)))
            location_id = transaction_data.get('location_id')

            # Calculate base points
            base_points = await self._calculate_base_points(
                transaction_amount, program, membership.current_tier
            )

            # Apply category bonuses
            category_bonus = await self._calculate_category_bonuses(
                transaction_data.get('items', []), program
            )

            # Apply location bonuses
            location_bonus = await self._calculate_location_bonuses(
                location_id, transaction_amount, db
            )

            # Apply time-based bonuses
            time_bonus = await self._calculate_time_bonuses(
                transaction_data.get('timestamp', datetime.utcnow()), program
            )

            # Apply behavioral bonuses
            behavior_bonus = await self._calculate_behavioral_bonuses(
                customer_id, transaction_data, db
            )

            # Apply personalized bonuses
            personalized_bonus = await self._calculate_personalized_bonuses(
                customer_id, transaction_data, db
            )

            # Calculate total points
            total_points = int(
                base_points + category_bonus + location_bonus +
                time_bonus + behavior_bonus + personalized_bonus
            )

            # Check for milestone achievements
            milestones = await self._check_milestones(
                customer_id, transaction_data, total_points, db
            )

            # Generate surprise rewards
            surprise_rewards = await self._generate_surprise_rewards(
                customer_id, transaction_data, db
            )

            # Calculate cashback or other rewards
            additional_rewards = await self._calculate_additional_rewards(
                customer_id, transaction_amount, program, db
            )

            reward_breakdown = {
                'customer_id': customer_id,
                'transaction_amount': float(transaction_amount),
                'points_earned': {
                    'base_points': int(base_points),
                    'category_bonus': int(category_bonus),
                    'location_bonus': int(location_bonus),
                    'time_bonus': int(time_bonus),
                    'behavior_bonus': int(behavior_bonus),
                    'personalized_bonus': int(personalized_bonus),
                    'total_points': total_points
                },
                'milestones_achieved': milestones,
                'surprise_rewards': surprise_rewards,
                'additional_rewards': additional_rewards,
                'tier': membership.current_tier,
                'next_tier_progress': await self._calculate_tier_progress(membership, total_points),
                'calculated_at': datetime.utcnow().isoformat()
            }

            # Update customer points balance
            await self._update_customer_points(customer_id, total_points, db)

            return reward_breakdown

        except Exception as e:
            logger.error(f"Error calculating transaction rewards: {str(e)}")
            return {'error': str(e)}

    async def generate_personalized_offers(self,
                                         customer_id: int,
                                         context: Dict[str, Any],
                                         db: Session) -> List[Dict[str, Any]]:
        """
        Generate AI-powered personalized offers for customer
        """
        try:
            # Get customer data and behavior
            customer = db.query(Customer).filter(Customer.id == customer_id).first()
            if not customer:
                return []

            # Get recent transaction history
            recent_transactions = db.query(CustomerTransaction).filter(
                and_(
                    CustomerTransaction.customer_id == customer_id,
                    CustomerTransaction.transaction_date > (datetime.utcnow() - timedelta(days=90))
                )
            ).order_by(CustomerTransaction.transaction_date.desc()).limit(50).all()

            # Analyze customer preferences
            preferences = await self._analyze_customer_preferences(
                customer_id, recent_transactions, db
            )

            # Get customer segment
            segment = customer.customer_segment or 'general'

            offers = []

            # Purchase frequency based offers
            if preferences['avg_days_between_purchases'] > 30:
                offers.append({
                    'type': 're_engagement',
                    'title': 'We Miss You!',
                    'description': 'Get 20% off your next purchase',
                    'discount_percentage': 20,
                    'expiry_days': 14,
                    'priority': 'high',
                    'personalization_reason': 'Low recent activity'
                })

            # Category preference offers
            if preferences['top_categories']:
                top_category = preferences['top_categories'][0]
                offers.append({
                    'type': 'category_specific',
                    'title': f'Special {top_category} Offer',
                    'description': f'Extra 15% off all {top_category} items',
                    'category': top_category,
                    'discount_percentage': 15,
                    'expiry_days': 7,
                    'priority': 'medium',
                    'personalization_reason': f'Frequently buys {top_category}'
                })

            # Tier progression offers
            membership = db.query(CustomerMembership).filter(
                CustomerMembership.customer_id == customer_id
            ).first()

            if membership:
                points_to_next_tier = await self._points_to_next_tier(membership)
                if 0 < points_to_next_tier <= 500:
                    offers.append({
                        'type': 'tier_progression',
                        'title': 'Almost There!',
                        'description': f'Earn {points_to_next_tier} more points to reach the next tier',
                        'bonus_points': points_to_next_tier // 2,
                        'expiry_days': 10,
                        'priority': 'medium',
                        'personalization_reason': 'Close to tier upgrade'
                    })

            # Location-based offers
            if context.get('location_id'):
                location_offers = await self._generate_location_offers(
                    customer_id, context['location_id'], db
                )
                offers.extend(location_offers)

            # Time-sensitive offers
            current_hour = datetime.utcnow().hour
            if 17 <= current_hour <= 19:  # Happy hour
                offers.append({
                    'type': 'time_sensitive',
                    'title': 'Happy Hour Special',
                    'description': 'Double points until 8 PM today!',
                    'point_multiplier': 2.0,
                    'expiry_hours': 19 - current_hour,
                    'priority': 'high',
                    'personalization_reason': 'Time-based promotion'
                })

            # Birthday offers
            if customer.date_of_birth:
                days_to_birthday = self._days_to_birthday(customer.date_of_birth)
                if 0 <= days_to_birthday <= 7:
                    offers.append({
                        'type': 'birthday',
                        'title': 'Birthday Celebration!',
                        'description': 'Free birthday treat + 500 bonus points',
                        'bonus_points': 500,
                        'free_item': 'birthday_treat',
                        'expiry_days': 14,
                        'priority': 'high',
                        'personalization_reason': 'Birthday month'
                    })

            # Sort offers by priority and relevance
            priority_order = {'high': 3, 'medium': 2, 'low': 1}
            offers.sort(key=lambda x: priority_order.get(x.get('priority', 'low'), 1), reverse=True)

            return offers[:5]  # Return top 5 offers

        except Exception as e:
            logger.error(f"Error generating personalized offers: {str(e)}")
            return []

    async def process_reward_redemption(self,
                                      customer_id: int,
                                      reward_id: int,
                                      redemption_data: Dict[str, Any],
                                      db: Session) -> Dict[str, Any]:
        """
        Process reward redemption with validation and fulfillment
        """
        try:
            # Get customer and reward data
            customer = db.query(Customer).filter(Customer.id == customer_id).first()
            if not customer:
                return {'error': 'Customer not found'}

            reward = db.query(Reward).filter(Reward.id == reward_id).first()
            if not reward:
                return {'error': 'Reward not found'}

            membership = db.query(CustomerMembership).filter(
                CustomerMembership.customer_id == customer_id
            ).first()

            # Validate redemption eligibility
            validation_result = await self._validate_redemption_eligibility(
                customer, reward, membership, db
            )

            if not validation_result['eligible']:
                return {
                    'success': False,
                    'error': validation_result['reason'],
                    'requirements': validation_result.get('requirements', {})
                }

            # Calculate final cost (may include discounts)
            final_cost = await self._calculate_redemption_cost(
                customer_id, reward, redemption_data, db
            )

            # Process the redemption
            redemption_code = self._generate_redemption_code()

            redemption = RewardRedemption(
                user_id=customer_id,
                reward_id=reward_id,
                points_used=final_cost,
                redemption_code=redemption_code,
                fulfillment_details=redemption_data,
                status='pending'
            )

            db.add(redemption)

            # Deduct points from customer account
            membership.points_balance -= final_cost
            db.commit()

            # Trigger fulfillment process
            fulfillment_result = await self._trigger_fulfillment(
                redemption, reward, customer, redemption_data
            )

            return {
                'success': True,
                'redemption_id': redemption.id,
                'redemption_code': redemption_code,
                'points_used': final_cost,
                'remaining_balance': membership.points_balance,
                'fulfillment': fulfillment_result,
                'estimated_delivery': self._calculate_delivery_time(reward, redemption_data)
            }

        except Exception as e:
            db.rollback()
            logger.error(f"Error processing reward redemption: {str(e)}")
            return {'error': str(e)}

    async def optimize_reward_catalog(self,
                                    organization_id: int,
                                    db: Session) -> Dict[str, Any]:
        """
        AI-powered optimization of reward catalog based on customer behavior
        """
        try:
            # Get organization data
            organization = db.query(Organization).filter(
                Organization.id == organization_id
            ).first()

            # Analyze reward performance
            reward_analytics = await self._analyze_reward_performance(organization_id, db)

            # Analyze customer preferences
            customer_preferences = await self._analyze_organization_customer_preferences(
                organization_id, db
            )

            # Generate optimization recommendations
            recommendations = []

            # Popular rewards
            popular_rewards = reward_analytics['popular_rewards']
            if popular_rewards:
                recommendations.append({
                    'type': 'inventory_management',
                    'priority': 'high',
                    'title': 'Increase Popular Reward Availability',
                    'description': f'Top reward "{popular_rewards[0]["name"]}" has high demand',
                    'action': 'Increase quantity or create similar rewards',
                    'impact': 'Higher customer satisfaction and engagement'
                })

            # Underperforming rewards
            underperforming = reward_analytics['underperforming_rewards']
            if underperforming:
                recommendations.append({
                    'type': 'catalog_optimization',
                    'priority': 'medium',
                    'title': 'Remove or Improve Underperforming Rewards',
                    'description': f'{len(underperforming)} rewards have low redemption rates',
                    'action': 'Review pricing, descriptions, or remove entirely',
                    'impact': 'Better catalog efficiency and customer experience'
                })

            # Pricing optimization
            pricing_insights = await self._analyze_reward_pricing(organization_id, db)
            if pricing_insights['overpriced_items']:
                recommendations.append({
                    'type': 'pricing_optimization',
                    'priority': 'medium',
                    'title': 'Adjust Overpriced Rewards',
                    'description': f'{len(pricing_insights["overpriced_items"])} rewards may be overpriced',
                    'action': 'Reduce point requirements by 10-20%',
                    'impact': 'Increased redemption rates and customer satisfaction'
                })

            # Seasonal recommendations
            seasonal_opportunities = await self._identify_seasonal_opportunities(
                organization_id, db
            )
            recommendations.extend(seasonal_opportunities)

            return {
                'organization_id': organization_id,
                'optimization_score': self._calculate_catalog_score(reward_analytics),
                'analytics': reward_analytics,
                'customer_preferences': customer_preferences,
                'recommendations': recommendations,
                'generated_at': datetime.utcnow().isoformat()
            }

        except Exception as e:
            logger.error(f"Error optimizing reward catalog: {str(e)}")
            return {'error': str(e)}

    # Private helper methods

    async def _calculate_base_points(self,
                                   amount: Decimal,
                                   program: LoyaltyProgram,
                                   tier: str) -> float:
        """Calculate base points for transaction"""
        tier_multiplier = self.tier_multipliers.get(tier, 1.0)
        base_rate = program.point_earning_rules.get('base_rate', self.base_point_rate) if program.point_earning_rules else self.base_point_rate

        return float(amount) * base_rate * tier_multiplier

    async def _calculate_category_bonuses(self,
                                        items: List[Dict],
                                        program: LoyaltyProgram) -> float:
        """Calculate category-specific bonuses"""
        if not items or not program.point_earning_rules:
            return 0.0

        category_rules = program.point_earning_rules.get('category_bonuses', {})
        total_bonus = 0.0

        for item in items:
            category = item.get('category', 'general')
            amount = item.get('price', 0)
            bonus_rate = category_rules.get(category, 0)
            total_bonus += amount * bonus_rate

        return total_bonus

    async def _calculate_location_bonuses(self,
                                        location_id: Optional[int],
                                        amount: Decimal,
                                        db: Session) -> float:
        """Calculate location-specific bonuses"""
        if not location_id:
            return 0.0

        # This could include special location bonuses, happy hour multipliers, etc.
        # For now, return a simple bonus for premium locations
        location = db.query(Location).filter(Location.id == location_id).first()
        if location and location.location_type == 'premium':
            return float(amount) * 0.1  # 10% bonus for premium locations

        return 0.0

    async def _calculate_time_bonuses(self,
                                    timestamp: datetime,
                                    program: LoyaltyProgram) -> float:
        """Calculate time-based bonuses (happy hours, special events)"""
        hour = timestamp.hour
        day_of_week = timestamp.weekday()

        # Happy hour bonus (5-7 PM)
        if 17 <= hour <= 19:
            return 50.0  # Bonus points

        # Weekend bonus
        if day_of_week >= 5:  # Saturday or Sunday
            return 25.0

        return 0.0

    async def _calculate_behavioral_bonuses(self,
                                          customer_id: int,
                                          transaction_data: Dict,
                                          db: Session) -> float:
        """Calculate bonuses based on customer behavior"""
        bonus = 0.0

        # First purchase of the day bonus
        today = datetime.utcnow().date()
        today_purchases = db.query(CustomerTransaction).filter(
            and_(
                CustomerTransaction.customer_id == customer_id,
                func.date(CustomerTransaction.transaction_date) == today
            )
        ).count()

        if today_purchases == 0:  # First purchase today
            bonus += 20.0

        # Consecutive days bonus
        consecutive_days = await self._calculate_consecutive_purchase_days(customer_id, db)
        if consecutive_days >= 3:
            bonus += consecutive_days * 5.0

        return bonus

    async def _calculate_personalized_bonuses(self,
                                            customer_id: int,
                                            transaction_data: Dict,
                                            db: Session) -> float:
        """Calculate AI-driven personalized bonuses"""
        # This would integrate with the AI service for personalization
        # For now, return a simple bonus based on customer segment
        customer = db.query(Customer).filter(Customer.id == customer_id).first()

        if customer and customer.customer_segment == 'high_value_loyal':
            return 100.0  # VIP bonus
        elif customer and customer.customer_segment == 'at_risk':
            return 75.0   # Retention bonus

        return 0.0

    async def _check_milestones(self,
                              customer_id: int,
                              transaction_data: Dict,
                              points_earned: int,
                              db: Session) -> List[Dict]:
        """Check for milestone achievements"""
        milestones = []

        # Transaction count milestones
        total_transactions = db.query(CustomerTransaction).filter(
            CustomerTransaction.customer_id == customer_id
        ).count()

        milestone_counts = [1, 5, 10, 25, 50, 100, 500, 1000]
        if total_transactions in milestone_counts:
            milestones.append({
                'type': 'transaction_milestone',
                'milestone': f'{total_transactions}_transactions',
                'title': f'{total_transactions} Purchases Milestone!',
                'bonus_points': total_transactions * 10,
                'badge': f'{total_transactions}_purchase_hero'
            })

        # Spending milestones
        total_spent = db.query(func.sum(CustomerTransaction.amount)).filter(
            CustomerTransaction.customer_id == customer_id
        ).scalar() or 0

        spending_milestones = [100, 500, 1000, 5000, 10000]
        for milestone in spending_milestones:
            if total_spent >= milestone and total_spent - transaction_data.get('amount', 0) < milestone:
                milestones.append({
                    'type': 'spending_milestone',
                    'milestone': f'{milestone}_spent',
                    'title': f'${milestone} Spending Milestone!',
                    'bonus_points': milestone // 10,
                    'badge': f'big_spender_{milestone}'
                })

        return milestones

    async def _generate_surprise_rewards(self,
                                       customer_id: int,
                                       transaction_data: Dict,
                                       db: Session) -> List[Dict]:
        """Generate random surprise rewards to delight customers"""
        import random

        # 5% chance of surprise reward
        if random.random() < 0.05:
            surprise_rewards = [
                {
                    'type': 'surprise_points',
                    'title': 'Lucky Day!',
                    'description': 'You won bonus points!',
                    'bonus_points': random.randint(50, 200)
                },
                {
                    'type': 'surprise_discount',
                    'title': 'Surprise Discount!',
                    'description': '15% off your next purchase',
                    'discount_percentage': 15,
                    'expiry_days': 7
                }
            ]
            return [random.choice(surprise_rewards)]

        return []

    def _days_to_birthday(self, birth_date: datetime) -> int:
        """Calculate days until next birthday"""
        today = datetime.utcnow().date()
        this_year_birthday = birth_date.replace(year=today.year).date()

        if this_year_birthday < today:
            next_birthday = birth_date.replace(year=today.year + 1).date()
        else:
            next_birthday = this_year_birthday

        return (next_birthday - today).days

    # Additional helper methods would continue here...


# Singleton instance
reward_engine = AdvancedRewardEngine()