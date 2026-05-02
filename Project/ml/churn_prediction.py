import sys
import json
import random

# Mock User Churn Analysis
# Predicts the probability of a user leaving based on their activity
def predict_churn(user_stats):
    # Stats: last_login_days, total_orders, support_tickets
    last_login = user_stats.get("last_login_days", 5)
    orders = user_stats.get("total_orders", 2)
    
    # Simple logic: long time since login + few orders = high churn
    churn_probability = (last_login * 0.1) - (orders * 0.05)
    churn_probability = max(0.01, min(0.99, churn_probability))
    
    risk_level = "LOW"
    if churn_probability > 0.7: risk_level = "CRITICAL"
    elif churn_probability > 0.4: risk_level = "MEDIUM"
    
    return {
        "churn_probability": round(churn_probability, 2),
        "risk_level": risk_level,
        "recommended_action": "Send 20% Discount Coupon" if risk_level != "LOW" else "N/A"
    }

if __name__ == "__main__":
    try:
        input_data = json.load(sys.stdin)
        users = input_data.get("users", [])
        
        results = [predict_churn(u) for u in users]
        
        print(json.dumps({
            "status": "success",
            "analysis_type": "Identity Retention",
            "results": results
        }))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))
