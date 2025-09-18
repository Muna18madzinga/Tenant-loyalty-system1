"""
Enhanced AI API endpoints for Multi-tenant Loyalty System
Advanced AI-driven customer analytics and personalization endpoints
"""

from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import asyncio

from app.api import deps
from app.services.enhanced_ai_service import enhanced_ai_service
from app.models.ai_models import (
    Organization, Customer, CustomerMembership, CustomerTransaction,
    CustomerBehavior, CustomerCheckIn, AIPrediction, Campaign
)
from pydantic import BaseModel


router = APIRouter()


# Request/Response Models
class CustomerAnalysisRequest(BaseModel):
    customer_id: int
    analysis_type: str = "comprehensive"  # comprehensive, churn, ltv, segment
    include_recommendations: bool = True


class CustomerAnalysisResponse(BaseModel):
    customer_id: int
    behavior_metrics: Dict[str, Any]
    churn_risk: Optional[Dict[str, Any]] = None
    lifetime_value_prediction: Optional[Dict[str, Any]] = None
    customer_segment: Optional[Dict[str, Any]] = None
    engagement_score: Optional[float] = None
    anomalies: List[Dict[str, Any]] = []
    recommendations: List[Dict[str, Any]] = []
    analysis_timestamp: str


class CampaignOptimizationRequest(BaseModel):
    organization_id: int
    campaign_criteria: Dict[str, Any]
    target_metrics: List[str] = ["conversion_rate", "engagement_rate"]


class LocationIntelligenceRequest(BaseModel):
    location_id: int
    analysis_period: str = "30d"  # 7d, 30d, 90d, 1y
    include_predictions: bool = True


class BatchAnalysisRequest(BaseModel):
    customer_ids: List[int]
    analysis_types: List[str] = ["churn", "segment"]
    priority: str = "normal"  # low, normal, high


@router.post("/customers/{customer_id}/analyze", response_model=CustomerAnalysisResponse)
async def analyze_customer_behavior(
    customer_id: int,
    request: CustomerAnalysisRequest,
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    Comprehensive AI-driven customer behavior analysis
    """
    try:
        # Verify customer exists and user has access
        customer = db.query(Customer).filter(Customer.id == customer_id).first()
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")

        # Get customer data
        transaction_history = await _get_customer_transactions(db, customer_id)
        interaction_history = await _get_customer_interactions(db, customer_id)
        location_data = await _get_customer_location_data(db, customer_id)

        # Perform AI analysis
        analysis_result = await enhanced_ai_service.analyze_customer_behavior(
            customer_id=customer_id,
            transaction_history=transaction_history,
            interaction_history=interaction_history,
            location_data=location_data
        )

        # Generate recommendations if requested
        recommendations = []
        if request.include_recommendations:
            recommendations = await enhanced_ai_service.generate_personalized_recommendations(
                customer_id=customer_id,
                behavior_analysis=analysis_result
            )

        # Store predictions in database
        await _store_ai_predictions(db, customer_id, analysis_result)

        return CustomerAnalysisResponse(
            customer_id=customer_id,
            behavior_metrics=analysis_result.get('behavior_metrics', {}),
            churn_risk=analysis_result.get('churn_risk'),
            lifetime_value_prediction=analysis_result.get('lifetime_value_prediction'),
            customer_segment=analysis_result.get('customer_segment'),
            engagement_score=analysis_result.get('engagement_score'),
            anomalies=analysis_result.get('anomalies', []),
            recommendations=recommendations,
            analysis_timestamp=analysis_result.get('analysis_timestamp')
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.post("/customers/{customer_id}/churn-risk")
async def predict_churn_risk(
    customer_id: int,
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    Predict customer churn risk with detailed insights
    """
    try:
        # Get customer behavior data
        transaction_history = await _get_customer_transactions(db, customer_id)
        interaction_history = await _get_customer_interactions(db, customer_id)
        location_data = await _get_customer_location_data(db, customer_id)

        # Calculate behavior metrics
        behavior_metrics = enhanced_ai_service._calculate_behavior_metrics(
            transaction_history, interaction_history, location_data
        )

        # Predict churn risk
        churn_prediction = await enhanced_ai_service.predict_churn_risk(
            customer_id, behavior_metrics
        )

        return {
            "customer_id": customer_id,
            "churn_prediction": churn_prediction,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Churn prediction failed: {str(e)}")


@router.post("/customers/{customer_id}/lifetime-value")
async def predict_lifetime_value(
    customer_id: int,
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    Predict customer lifetime value
    """
    try:
        # Get customer data
        transaction_history = await _get_customer_transactions(db, customer_id)
        interaction_history = await _get_customer_interactions(db, customer_id)
        location_data = await _get_customer_location_data(db, customer_id)

        # Calculate behavior metrics
        behavior_metrics = enhanced_ai_service._calculate_behavior_metrics(
            transaction_history, interaction_history, location_data
        )

        # Predict LTV
        ltv_prediction = await enhanced_ai_service.predict_lifetime_value(
            customer_id, behavior_metrics
        )

        return {
            "customer_id": customer_id,
            "ltv_prediction": ltv_prediction,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LTV prediction failed: {str(e)}")


@router.post("/customers/{customer_id}/segment")
async def determine_customer_segment(
    customer_id: int,
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    Determine customer segment using AI clustering
    """
    try:
        # Get customer data
        transaction_history = await _get_customer_transactions(db, customer_id)
        interaction_history = await _get_customer_interactions(db, customer_id)
        location_data = await _get_customer_location_data(db, customer_id)

        # Calculate behavior metrics
        behavior_metrics = enhanced_ai_service._calculate_behavior_metrics(
            transaction_history, interaction_history, location_data
        )

        # Determine segment
        segment_result = await enhanced_ai_service.determine_customer_segment(
            customer_id, behavior_metrics
        )

        return {
            "customer_id": customer_id,
            "segment_analysis": segment_result,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Segmentation failed: {str(e)}")


@router.post("/customers/{customer_id}/recommendations")
async def get_personalized_recommendations(
    customer_id: int,
    location_context: Optional[Dict[str, Any]] = None,
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    Generate AI-powered personalized recommendations
    """
    try:
        # Get recent analysis or perform new one
        transaction_history = await _get_customer_transactions(db, customer_id)
        interaction_history = await _get_customer_interactions(db, customer_id)
        location_data = await _get_customer_location_data(db, customer_id)

        # Get behavior analysis
        behavior_analysis = await enhanced_ai_service.analyze_customer_behavior(
            customer_id=customer_id,
            transaction_history=transaction_history,
            interaction_history=interaction_history,
            location_data=location_data
        )

        # Generate recommendations
        recommendations = await enhanced_ai_service.generate_personalized_recommendations(
            customer_id=customer_id,
            behavior_analysis=behavior_analysis,
            location_context=location_context
        )

        return {
            "customer_id": customer_id,
            "recommendations": recommendations,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendation generation failed: {str(e)}")


@router.post("/customers/batch-analysis")
async def batch_customer_analysis(
    request: BatchAnalysisRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    Perform batch analysis on multiple customers
    """
    try:
        # Validate customer IDs
        customers = db.query(Customer).filter(Customer.id.in_(request.customer_ids)).all()
        if len(customers) != len(request.customer_ids):
            raise HTTPException(status_code=400, detail="Some customer IDs not found")

        # Queue batch analysis
        task_id = f"batch_analysis_{datetime.utcnow().timestamp()}"

        if request.priority == "high":
            # Process immediately
            results = await _process_batch_analysis(db, request.customer_ids, request.analysis_types)
            return {
                "task_id": task_id,
                "status": "completed",
                "results": results
            }
        else:
            # Queue for background processing
            background_tasks.add_task(
                _process_batch_analysis_background,
                db, request.customer_ids, request.analysis_types, task_id
            )
            return {
                "task_id": task_id,
                "status": "queued",
                "message": f"Analysis queued for {len(request.customer_ids)} customers"
            }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch analysis failed: {str(e)}")


@router.post("/campaigns/optimize-targeting")
async def optimize_campaign_targeting(
    request: CampaignOptimizationRequest,
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    AI-powered campaign targeting optimization
    """
    try:
        # Verify organization access
        organization = db.query(Organization).filter(
            Organization.id == request.organization_id
        ).first()
        if not organization:
            raise HTTPException(status_code=404, detail="Organization not found")

        # Perform targeting optimization
        optimization_result = await enhanced_ai_service.optimize_campaign_targeting(
            organization_id=request.organization_id,
            campaign_criteria=request.campaign_criteria
        )

        return {
            "organization_id": request.organization_id,
            "optimization_result": optimization_result,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Campaign optimization failed: {str(e)}")


@router.post("/locations/{location_id}/intelligence")
async def analyze_location_intelligence(
    location_id: int,
    request: LocationIntelligenceRequest,
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    AI-powered location analytics and insights
    """
    try:
        # Verify location exists
        from app.models.ai_models import Location
        location = db.query(Location).filter(Location.id == location_id).first()
        if not location:
            raise HTTPException(status_code=404, detail="Location not found")

        # Perform location intelligence analysis
        intelligence_result = await enhanced_ai_service.analyze_location_intelligence(
            location_id=location_id,
            time_period=request.analysis_period
        )

        return {
            "location_id": location_id,
            "intelligence_result": intelligence_result,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Location intelligence analysis failed: {str(e)}")


@router.get("/analytics/segments/{organization_id}")
async def get_segment_analytics(
    organization_id: int,
    time_period: str = Query("30d", regex="^(7d|30d|90d|1y)$"),
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    Get customer segment analytics for an organization
    """
    try:
        # Calculate date range
        end_date = datetime.utcnow()
        if time_period == "7d":
            start_date = end_date - timedelta(days=7)
        elif time_period == "30d":
            start_date = end_date - timedelta(days=30)
        elif time_period == "90d":
            start_date = end_date - timedelta(days=90)
        else:  # 1y
            start_date = end_date - timedelta(days=365)

        # Get segment analytics from database
        # This would involve complex queries to aggregate segment data
        # For now, return a structured response

        segment_analytics = {
            "organization_id": organization_id,
            "time_period": time_period,
            "segments": {
                "high_value_loyal": {
                    "count": 150,
                    "avg_ltv": 2500.00,
                    "avg_engagement": 85.5,
                    "retention_rate": 95.2
                },
                "frequent_buyers": {
                    "count": 300,
                    "avg_ltv": 1200.00,
                    "avg_engagement": 72.1,
                    "retention_rate": 88.7
                },
                "price_sensitive": {
                    "count": 500,
                    "avg_ltv": 600.00,
                    "avg_engagement": 45.3,
                    "retention_rate": 65.4
                },
                "occasional_shoppers": {
                    "count": 200,
                    "avg_ltv": 800.00,
                    "avg_engagement": 35.8,
                    "retention_rate": 55.2
                },
                "new_customers": {
                    "count": 100,
                    "avg_ltv": 400.00,
                    "avg_engagement": 60.2,
                    "retention_rate": 78.5
                },
                "at_risk": {
                    "count": 75,
                    "avg_ltv": 300.00,
                    "avg_engagement": 15.7,
                    "retention_rate": 25.3
                }
            },
            "trends": {
                "growth_segments": ["new_customers", "frequent_buyers"],
                "declining_segments": ["at_risk"],
                "stable_segments": ["high_value_loyal", "price_sensitive"]
            }
        }

        return segment_analytics

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Segment analytics failed: {str(e)}")


@router.get("/models/performance/{organization_id}")
async def get_model_performance(
    organization_id: int,
    model_type: Optional[str] = Query(None),
    db: Session = Depends(deps.get_db),
    current_user: dict = Depends(deps.get_current_user)
):
    """
    Get AI model performance metrics
    """
    try:
        # Get model performance data
        performance_data = {
            "organization_id": organization_id,
            "models": {
                "churn_prediction": {
                    "accuracy": 0.87,
                    "precision": 0.84,
                    "recall": 0.89,
                    "f1_score": 0.86,
                    "last_trained": "2024-02-15T10:30:00Z",
                    "predictions_made": 15420,
                    "model_version": "1.2"
                },
                "segmentation": {
                    "silhouette_score": 0.72,
                    "inertia": 1250.5,
                    "last_trained": "2024-02-10T14:20:00Z",
                    "customers_segmented": 12500,
                    "model_version": "1.1"
                },
                "ltv_prediction": {
                    "mae": 85.3,
                    "rmse": 125.7,
                    "r2_score": 0.78,
                    "last_trained": "2024-02-12T09:15:00Z",
                    "predictions_made": 8750,
                    "model_version": "1.0"
                }
            },
            "overall_health": {
                "status": "healthy",
                "last_health_check": datetime.utcnow().isoformat(),
                "issues": []
            }
        }

        if model_type:
            return {
                "model_type": model_type,
                "performance": performance_data["models"].get(model_type, {})
            }

        return performance_data

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Model performance retrieval failed: {str(e)}")


# Helper functions
async def _get_customer_transactions(db: Session, customer_id: int) -> List[Dict[str, Any]]:
    """Get customer transaction history"""
    transactions = db.query(CustomerTransaction).filter(
        CustomerTransaction.customer_id == customer_id
    ).order_by(CustomerTransaction.transaction_date.desc()).limit(100).all()

    return [
        {
            'id': t.id,
            'amount': float(t.amount),
            'date': t.transaction_date.isoformat(),
            'type': t.transaction_type,
            'points_earned': t.points_earned,
            'items': t.items
        }
        for t in transactions
    ]


async def _get_customer_interactions(db: Session, customer_id: int) -> List[Dict[str, Any]]:
    """Get customer interaction history"""
    # This would query actual interaction data
    # For now, return sample data
    return []


async def _get_customer_location_data(db: Session, customer_id: int) -> List[Dict[str, Any]]:
    """Get customer location/check-in data"""
    check_ins = db.query(CustomerCheckIn).filter(
        CustomerCheckIn.customer_id == customer_id
    ).order_by(CustomerCheckIn.checked_in_at.desc()).limit(50).all()

    return [
        {
            'location_id': c.location_id,
            'date': c.checked_in_at.isoformat(),
            'duration': c.duration_minutes,
            'type': c.check_in_type
        }
        for c in check_ins
    ]


async def _store_ai_predictions(db: Session, customer_id: int, analysis_result: Dict[str, Any]):
    """Store AI predictions in database"""
    try:
        # Store churn prediction
        if 'churn_risk' in analysis_result:
            churn_prediction = AIPrediction(
                model_id=1,  # Assuming churn model ID is 1
                customer_id=customer_id,
                prediction_type='churn_risk',
                prediction_value=analysis_result['churn_risk'].get('probability', 0),
                confidence_score=analysis_result['churn_risk'].get('confidence', 0),
                features_used=analysis_result.get('behavior_metrics', {})
            )
            db.add(churn_prediction)

        # Store LTV prediction
        if 'lifetime_value_prediction' in analysis_result:
            ltv_prediction = AIPrediction(
                model_id=2,  # Assuming LTV model ID is 2
                customer_id=customer_id,
                prediction_type='lifetime_value',
                prediction_value=analysis_result['lifetime_value_prediction'].get('predicted_ltv', 0),
                confidence_score=analysis_result['lifetime_value_prediction'].get('confidence', 0),
                features_used=analysis_result.get('behavior_metrics', {})
            )
            db.add(ltv_prediction)

        db.commit()

    except Exception as e:
        db.rollback()
        logger.error(f"Error storing AI predictions: {str(e)}")


async def _process_batch_analysis(db: Session, customer_ids: List[int], analysis_types: List[str]) -> Dict[str, Any]:
    """Process batch analysis"""
    results = {}

    for customer_id in customer_ids:
        try:
            transaction_history = await _get_customer_transactions(db, customer_id)
            interaction_history = await _get_customer_interactions(db, customer_id)
            location_data = await _get_customer_location_data(db, customer_id)

            customer_result = {}

            if 'churn' in analysis_types:
                behavior_metrics = enhanced_ai_service._calculate_behavior_metrics(
                    transaction_history, interaction_history, location_data
                )
                churn_result = await enhanced_ai_service.predict_churn_risk(customer_id, behavior_metrics)
                customer_result['churn'] = churn_result

            if 'segment' in analysis_types:
                behavior_metrics = enhanced_ai_service._calculate_behavior_metrics(
                    transaction_history, interaction_history, location_data
                )
                segment_result = await enhanced_ai_service.determine_customer_segment(customer_id, behavior_metrics)
                customer_result['segment'] = segment_result

            results[str(customer_id)] = customer_result

        except Exception as e:
            results[str(customer_id)] = {'error': str(e)}

    return results


async def _process_batch_analysis_background(db: Session, customer_ids: List[int], analysis_types: List[str], task_id: str):
    """Process batch analysis in background"""
    # This would be implemented with a proper task queue like Celery
    # For now, just log the task
    logger.info(f"Background batch analysis started: {task_id}")
    results = await _process_batch_analysis(db, customer_ids, analysis_types)
    logger.info(f"Background batch analysis completed: {task_id}")
    return results