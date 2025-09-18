from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any
from app.services.ai_service import ai_service
from app.api.deps import get_current_user
from app import models

router = APIRouter()

@router.get("/customer/{customer_id}/churn-risk")
async def get_customer_churn_risk(
    customer_id: str,
    current_user: models.User = Depends(get_current_user)
):
    """
    Get churn risk prediction for a specific customer
    """
    try:
        # In a real app, fetch customer data from your database
        customer_data = {
            "customer_id": customer_id,
            "total_transactions": 10,  # Example data
            "avg_transaction_value": 50.0,
            "days_since_last_transaction": 15,
            "total_points": 500,
            "points_balance": 250
        }
        
        risk_score = await ai_service.predict_churn_risk(customer_data)
        return {
            "customer_id": customer_id,
            "churn_risk": risk_score,
            "risk_level": "high" if risk_score > 0.7 else "medium" if risk_score > 0.4 else "low"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/customer/{customer_id}/recommendations")
async def get_customer_recommendations(
    customer_id: str,
    current_user: models.User = Depends(get_current_user)
):
    """
    Get personalized recommendations for a customer
    """
    try:
        # In a real app, fetch transaction history from your database
        transaction_history = [
            {
                "id": "1",
                "customer_id": customer_id,
                "points": 100,
                "type": "earn",
                "created_at": "2023-01-01T12:00:00",
                "description": "Purchase"
            },
            # Add more example transactions as needed
        ]
        
        recommendations = await ai_service.get_personalized_recommendations(
            customer_id, 
            transaction_history
        )
        
        return {
            "customer_id": customer_id,
            "recommendations": recommendations,
            "generated_at": "2023-01-01T12:00:00"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
