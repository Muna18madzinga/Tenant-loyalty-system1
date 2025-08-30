from typing import List, Dict, Any
import pandas as pd
from datetime import datetime, timedelta
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import numpy as np

class AIService:
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.scaler = StandardScaler()
        self.is_trained = False

    async def predict_churn_risk(self, customer_data: Dict[str, Any]) -> float:
        """
        Predict the churn risk of a customer (0-1 scale)
        """
        if not self.is_trained:
            await self._train_model()
            
        # Prepare features for prediction
        features = self._prepare_features(customer_data)
        return float(self.model.predict_proba([features])[0][1])

    async def get_personalized_recommendations(self, customer_id: str, transaction_history: List[Dict]) -> List[Dict]:
        """
        Generate personalized recommendations based on transaction history
        """
        if not transaction_history:
            return []
            
        # Simple recommendation logic - can be enhanced with more sophisticated algorithms
        last_transaction = max(transaction_history, key=lambda x: x['created_at'])
        
        recommendations = []
        
        # Example recommendation logic
        if last_transaction['points'] > 1000:
            recommendations.append({
                'type': 'reward_redemption',
                'message': 'You have enough points for a free coffee!',
                'priority': 'high'
            })
            
        # Add more recommendation rules based on your business logic
        
        return recommendations

    async def _train_model(self):
        """
        Train the AI model with sample data
        In a real application, this would use your actual customer data
        """
        # This is a placeholder - replace with your actual training data
        X = np.random.rand(100, 5)  # 100 samples, 5 features
        y = np.random.randint(0, 2, 100)  # Binary target
        
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled, y)
        self.is_trained = True

    def _prepare_features(self, customer_data: Dict[str, Any]) -> List[float]:
        """
        Prepare customer data for model prediction
        """
        # Extract and transform relevant features
        # This is a simplified example - adjust based on your actual data
        return [
            customer_data.get('total_transactions', 0),
            customer_data.get('avg_transaction_value', 0),
            customer_data.get('days_since_last_transaction', 30),
            customer_data.get('total_points', 0),
            customer_data.get('points_balance', 0)
        ]

# Singleton instance
ai_service = AIService()
