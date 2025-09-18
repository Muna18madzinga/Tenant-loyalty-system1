"""
Location-based Services for Multi-tenant Loyalty System
Advanced geofencing, proximity marketing, and location intelligence
"""

import math
import asyncio
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
import logging
import json

from app.models.ai_models import (
    Location, Customer, CustomerCheckIn, LocationAnalytics,
    CustomerTransaction, Organization
)

logger = logging.getLogger(__name__)


class LocationService:
    """
    Comprehensive location-based engagement and analytics service
    """

    def __init__(self):
        self.geofence_precision = 10  # meters
        self.check_in_cooldown = 300  # 5 minutes in seconds
        self.proximity_cache = {}

    async def check_proximity_and_trigger_engagement(self,
                                                   customer_id: int,
                                                   latitude: float,
                                                   longitude: float,
                                                   db: Session) -> Dict[str, Any]:
        """
        Check if customer is near any locations and trigger appropriate engagement
        """
        try:
            # Find nearby locations
            nearby_locations = await self.find_nearby_locations(
                latitude, longitude, db, radius_km=1.0
            )

            engagement_results = []

            for location_data in nearby_locations:
                location = location_data['location']
                distance = location_data['distance']

                # Check if within geofence radius
                if distance <= location.geofence_radius:
                    # Process geofence entry
                    engagement_result = await self._process_geofence_entry(
                        customer_id, location, latitude, longitude, distance, db
                    )
                    engagement_results.append(engagement_result)

                # Check for proximity marketing opportunities
                elif distance <= (location.geofence_radius * 2):
                    # Send proximity marketing
                    marketing_result = await self._send_proximity_marketing(
                        customer_id, location, distance, db
                    )
                    engagement_results.append(marketing_result)

            return {
                'customer_id': customer_id,
                'location': {'latitude': latitude, 'longitude': longitude},
                'nearby_locations': len(nearby_locations),
                'engagements_triggered': len(engagement_results),
                'results': engagement_results,
                'timestamp': datetime.utcnow().isoformat()
            }

        except Exception as e:
            logger.error(f"Error in proximity engagement for customer {customer_id}: {str(e)}")
            return {'error': str(e)}

    async def find_nearby_locations(self,
                                  latitude: float,
                                  longitude: float,
                                  db: Session,
                                  radius_km: float = 5.0,
                                  organization_id: Optional[int] = None) -> List[Dict[str, Any]]:
        """
        Find locations within specified radius using Haversine formula
        """
        try:
            # Build query
            query = db.query(Location).filter(Location.is_active == True)

            if organization_id:
                query = query.filter(Location.organization_id == organization_id)

            locations = query.all()

            nearby_locations = []

            for location in locations:
                distance = self._calculate_distance(
                    latitude, longitude,
                    location.latitude, location.longitude
                )

                if distance <= radius_km * 1000:  # Convert km to meters
                    nearby_locations.append({
                        'location': location,
                        'distance': distance,
                        'distance_km': distance / 1000
                    })

            # Sort by distance
            nearby_locations.sort(key=lambda x: x['distance'])

            return nearby_locations

        except Exception as e:
            logger.error(f"Error finding nearby locations: {str(e)}")
            return []

    async def process_customer_check_in(self,
                                      customer_id: int,
                                      location_id: int,
                                      check_in_type: str,
                                      latitude: float,
                                      longitude: float,
                                      db: Session) -> Dict[str, Any]:
        """
        Process customer check-in and award appropriate points/rewards
        """
        try:
            # Verify location exists
            location = db.query(Location).filter(Location.id == location_id).first()
            if not location:
                return {'error': 'Location not found'}

            # Check if customer exists
            customer = db.query(Customer).filter(Customer.id == customer_id).first()
            if not customer:
                return {'error': 'Customer not found'}

            # Check cooldown period
            recent_checkin = db.query(CustomerCheckIn).filter(
                and_(
                    CustomerCheckIn.customer_id == customer_id,
                    CustomerCheckIn.location_id == location_id,
                    CustomerCheckIn.checked_in_at > (datetime.utcnow() - timedelta(seconds=self.check_in_cooldown))
                )
            ).first()

            if recent_checkin:
                return {
                    'success': False,
                    'message': 'Check-in too recent, please wait before checking in again',
                    'cooldown_remaining': int((recent_checkin.checked_in_at + timedelta(seconds=self.check_in_cooldown) - datetime.utcnow()).total_seconds())
                }

            # Calculate distance from location
            distance = self._calculate_distance(
                latitude, longitude,
                location.latitude, location.longitude
            )

            # Verify within geofence
            if distance > location.geofence_radius and check_in_type != 'manual':
                return {
                    'success': False,
                    'message': 'Too far from location to check in',
                    'distance': distance,
                    'max_distance': location.geofence_radius
                }

            # Calculate points to award
            points_earned = await self._calculate_check_in_points(
                customer_id, location, check_in_type, db
            )

            # Create check-in record
            check_in = CustomerCheckIn(
                customer_id=customer_id,
                location_id=location_id,
                check_in_type=check_in_type,
                latitude=latitude,
                longitude=longitude,
                accuracy=distance,
                points_earned=points_earned,
                checked_in_at=datetime.utcnow()
            )

            db.add(check_in)

            # Update customer points if points were earned
            if points_earned > 0:
                await self._award_points(customer_id, points_earned, 'check_in', location_id, db)

            # Check for special rewards or achievements
            special_rewards = await self._check_check_in_achievements(customer_id, location_id, db)

            # Update location analytics
            await self._update_location_analytics(location_id, 'check_in', db)

            db.commit()

            return {
                'success': True,
                'check_in_id': check_in.id,
                'points_earned': points_earned,
                'special_rewards': special_rewards,
                'location_name': location.name,
                'check_in_time': check_in.checked_in_at.isoformat(),
                'message': f'Successfully checked in at {location.name}!'
            }

        except Exception as e:
            db.rollback()
            logger.error(f"Error processing check-in: {str(e)}")
            return {'error': str(e)}

    async def get_location_analytics(self,
                                   location_id: int,
                                   time_period: str,
                                   db: Session) -> Dict[str, Any]:
        """
        Get comprehensive location analytics and insights
        """
        try:
            location = db.query(Location).filter(Location.id == location_id).first()
            if not location:
                return {'error': 'Location not found'}

            # Calculate date range
            end_date = datetime.utcnow()
            if time_period == '7d':
                start_date = end_date - timedelta(days=7)
            elif time_period == '30d':
                start_date = end_date - timedelta(days=30)
            elif time_period == '90d':
                start_date = end_date - timedelta(days=90)
            else:  # 1y
                start_date = end_date - timedelta(days=365)

            # Get check-in analytics
            check_in_stats = await self._get_check_in_analytics(location_id, start_date, end_date, db)

            # Get transaction analytics
            transaction_stats = await self._get_location_transaction_analytics(location_id, start_date, end_date, db)

            # Get customer behavior analytics
            behavior_stats = await self._get_location_behavior_analytics(location_id, start_date, end_date, db)

            # Get foot traffic patterns
            traffic_patterns = await self._analyze_foot_traffic_patterns(location_id, start_date, end_date, db)

            # Get peak hours analysis
            peak_hours = await self._analyze_peak_hours(location_id, start_date, end_date, db)

            # Generate insights and recommendations
            insights = await self._generate_location_insights(
                location, check_in_stats, transaction_stats, behavior_stats, traffic_patterns
            )

            return {
                'location_id': location_id,
                'location_name': location.name,
                'analysis_period': time_period,
                'date_range': {
                    'start': start_date.isoformat(),
                    'end': end_date.isoformat()
                },
                'check_in_analytics': check_in_stats,
                'transaction_analytics': transaction_stats,
                'behavior_analytics': behavior_stats,
                'traffic_patterns': traffic_patterns,
                'peak_hours': peak_hours,
                'insights': insights,
                'generated_at': datetime.utcnow().isoformat()
            }

        except Exception as e:
            logger.error(f"Error getting location analytics: {str(e)}")
            return {'error': str(e)}

    async def get_location_recommendations(self,
                                         location_id: int,
                                         db: Session) -> Dict[str, Any]:
        """
        Generate AI-powered recommendations for location optimization
        """
        try:
            location = db.query(Location).filter(Location.id == location_id).first()
            if not location:
                return {'error': 'Location not found'}

            # Get recent analytics
            analytics = await self.get_location_analytics(location_id, '30d', db)

            recommendations = []

            # Analyze check-in patterns
            if analytics.get('check_in_analytics', {}).get('total_check_ins', 0) < 50:
                recommendations.append({
                    'type': 'engagement',
                    'priority': 'high',
                    'title': 'Increase Check-in Engagement',
                    'description': 'Low check-in activity detected. Consider increasing check-in rewards or implementing gamification.',
                    'suggested_actions': [
                        'Increase check-in points from current value',
                        'Add daily check-in bonuses',
                        'Create check-in challenges',
                        'Improve geofence accuracy'
                    ]
                })

            # Analyze peak hours
            peak_hours = analytics.get('peak_hours', {})
            if peak_hours:
                recommendations.append({
                    'type': 'operations',
                    'priority': 'medium',
                    'title': 'Optimize Staffing for Peak Hours',
                    'description': f'Peak activity detected during {peak_hours.get("busiest_hour", "unknown")} hours.',
                    'suggested_actions': [
                        'Adjust staffing levels during peak hours',
                        'Implement dynamic pricing during high-traffic periods',
                        'Create targeted promotions for off-peak hours'
                    ]
                })

            # Analyze conversion rates
            traffic_patterns = analytics.get('traffic_patterns', {})
            if traffic_patterns.get('conversion_rate', 0) < 0.2:
                recommendations.append({
                    'type': 'conversion',
                    'priority': 'high',
                    'title': 'Improve Visit-to-Purchase Conversion',
                    'description': 'Low conversion rate from visits to purchases.',
                    'suggested_actions': [
                        'Implement location-based offers',
                        'Create welcome promotions for new visitors',
                        'Improve in-store experience',
                        'Add purchase incentives for frequent visitors'
                    ]
                })

            # Geographic optimization
            nearby_competitors = await self._analyze_nearby_competition(location, db)
            if nearby_competitors['competitor_count'] > 3:
                recommendations.append({
                    'type': 'competitive',
                    'priority': 'medium',
                    'title': 'Address High Competition',
                    'description': f'{nearby_competitors["competitor_count"]} competitors detected within 1km radius.',
                    'suggested_actions': [
                        'Implement competitive pricing strategies',
                        'Create unique value propositions',
                        'Enhance customer loyalty programs',
                        'Focus on customer experience differentiation'
                    ]
                })

            return {
                'location_id': location_id,
                'total_recommendations': len(recommendations),
                'recommendations': recommendations,
                'generated_at': datetime.utcnow().isoformat()
            }

        except Exception as e:
            logger.error(f"Error generating location recommendations: {str(e)}")
            return {'error': str(e)}

    # Private helper methods

    def _calculate_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculate distance between two points using Haversine formula
        Returns distance in meters
        """
        # Convert to radians
        lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])

        # Haversine formula
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
        c = 2 * math.asin(math.sqrt(a))

        # Earth radius in meters
        R = 6371000

        return R * c

    async def _process_geofence_entry(self,
                                    customer_id: int,
                                    location: Location,
                                    latitude: float,
                                    longitude: float,
                                    distance: float,
                                    db: Session) -> Dict[str, Any]:
        """
        Process when customer enters a geofence
        """
        try:
            # Check if already checked in recently
            recent_checkin = db.query(CustomerCheckIn).filter(
                and_(
                    CustomerCheckIn.customer_id == customer_id,
                    CustomerCheckIn.location_id == location.id,
                    CustomerCheckIn.checked_in_at > (datetime.utcnow() - timedelta(hours=1))
                )
            ).first()

            if recent_checkin:
                return {
                    'type': 'geofence_entry',
                    'action': 'ignored',
                    'reason': 'Recent check-in exists'
                }

            # Auto check-in
            check_in_result = await self.process_customer_check_in(
                customer_id, location.id, 'geofence', latitude, longitude, db
            )

            # Send welcome message
            welcome_message = await self._create_welcome_message(customer_id, location, db)

            # Check for location-specific offers
            offers = await self._get_location_offers(customer_id, location.id, db)

            return {
                'type': 'geofence_entry',
                'action': 'check_in',
                'location_id': location.id,
                'location_name': location.name,
                'check_in_result': check_in_result,
                'welcome_message': welcome_message,
                'offers': offers
            }

        except Exception as e:
            logger.error(f"Error processing geofence entry: {str(e)}")
            return {'type': 'geofence_entry', 'action': 'error', 'error': str(e)}

    async def _send_proximity_marketing(self,
                                      customer_id: int,
                                      location: Location,
                                      distance: float,
                                      db: Session) -> Dict[str, Any]:
        """
        Send proximity-based marketing messages
        """
        try:
            # Get customer preferences
            customer = db.query(Customer).filter(Customer.id == customer_id).first()
            if not customer or not customer.marketing_opt_in:
                return {
                    'type': 'proximity_marketing',
                    'action': 'skipped',
                    'reason': 'No marketing opt-in'
                }

            # Check if already sent proximity message recently
            cache_key = f"proximity_{customer_id}_{location.id}"
            if cache_key in self.proximity_cache:
                last_sent = self.proximity_cache[cache_key]
                if (datetime.utcnow() - last_sent).total_seconds() < 3600:  # 1 hour cooldown
                    return {
                        'type': 'proximity_marketing',
                        'action': 'skipped',
                        'reason': 'Recent proximity message sent'
                    }

            # Get personalized offers
            offers = await self._get_proximity_offers(customer_id, location, distance, db)

            if offers:
                # Send notification (implement your notification service here)
                message = f"You're near {location.name}! {offers[0]['description']}"

                # Cache the sent message
                self.proximity_cache[cache_key] = datetime.utcnow()

                return {
                    'type': 'proximity_marketing',
                    'action': 'sent',
                    'location_id': location.id,
                    'distance_meters': distance,
                    'message': message,
                    'offers': offers
                }

            return {
                'type': 'proximity_marketing',
                'action': 'skipped',
                'reason': 'No relevant offers'
            }

        except Exception as e:
            logger.error(f"Error sending proximity marketing: {str(e)}")
            return {'type': 'proximity_marketing', 'action': 'error', 'error': str(e)}

    async def _calculate_check_in_points(self,
                                       customer_id: int,
                                       location: Location,
                                       check_in_type: str,
                                       db: Session) -> int:
        """
        Calculate points to award for check-in based on various factors
        """
        base_points = 10

        # Bonus for different check-in types
        type_bonuses = {
            'manual': 0,
            'geofence': 5,
            'beacon': 10,
            'qr_code': 3
        }

        points = base_points + type_bonuses.get(check_in_type, 0)

        # Frequency bonus (more points for regular visitors)
        monthly_checkins = db.query(CustomerCheckIn).filter(
            and_(
                CustomerCheckIn.customer_id == customer_id,
                CustomerCheckIn.location_id == location.id,
                CustomerCheckIn.checked_in_at > (datetime.utcnow() - timedelta(days=30))
            )
        ).count()

        if monthly_checkins >= 10:
            points += 15  # Loyalty bonus
        elif monthly_checkins >= 5:
            points += 5

        # First-time visitor bonus
        if monthly_checkins == 0:
            points += 20

        # Time-based bonuses (happy hours, etc.)
        current_hour = datetime.utcnow().hour
        if 17 <= current_hour <= 19:  # Happy hour
            points += 10

        return points

    async def _award_points(self,
                          customer_id: int,
                          points: int,
                          reason: str,
                          reference_id: int,
                          db: Session):
        """
        Award points to customer and update their balance
        """
        # This would integrate with your loyalty system
        # For now, just log the point award
        logger.info(f"Awarded {points} points to customer {customer_id} for {reason}")

    async def _check_check_in_achievements(self,
                                         customer_id: int,
                                         location_id: int,
                                         db: Session) -> List[Dict[str, Any]]:
        """
        Check if customer achieved any milestones with this check-in
        """
        achievements = []

        # Count total check-ins at this location
        total_checkins = db.query(CustomerCheckIn).filter(
            and_(
                CustomerCheckIn.customer_id == customer_id,
                CustomerCheckIn.location_id == location_id
            )
        ).count()

        # Check for milestone achievements
        milestones = [5, 10, 25, 50, 100]
        if total_checkins in milestones:
            achievements.append({
                'type': 'check_in_milestone',
                'title': f'{total_checkins} Check-ins',
                'description': f'Congratulations on your {total_checkins}th check-in!',
                'bonus_points': total_checkins * 2
            })

        return achievements

    async def _update_location_analytics(self, location_id: int, event_type: str, db: Session):
        """
        Update location analytics with new event
        """
        today = datetime.utcnow().date()

        # Get or create today's analytics record
        analytics = db.query(LocationAnalytics).filter(
            and_(
                LocationAnalytics.location_id == location_id,
                LocationAnalytics.date == today
            )
        ).first()

        if not analytics:
            analytics = LocationAnalytics(
                location_id=location_id,
                date=today
            )
            db.add(analytics)

        # Update metrics based on event type
        if event_type == 'check_in':
            analytics.check_ins += 1
            analytics.unique_visitors += 1  # Simplified - should check if unique

        db.commit()

    # Additional helper methods for analytics and insights...


# Singleton instance
location_service = LocationService()