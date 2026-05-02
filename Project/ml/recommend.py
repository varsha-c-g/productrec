import sys
import json

# Mock ML Recommendation Logic
# In a real scenario, this would load a model using pickle/joblib/tensorflow
# and predict based on user_id or product_id

def get_recommendations(user_id):
    # Mock database/model lookup
    recommendations = [
        {"id": "rec-1", "name": "Premium Wireless Headphones", "score": 0.98},
        {"id": "rec-2", "name": "UltraWide Gaming Monitor", "score": 0.85},
        {"id": "rec-3", "name": "Mechanical RGB Keyboard", "score": 0.72}
    ]
    return recommendations

if __name__ == "__main__":
    # Get input from stdin
    try:
        input_data = json.load(sys.stdin)
        user_id = input_data.get("user_id", "guest")
        
        results = get_recommendations(user_id)
        
        # Output JSON to stdout
        print(json.dumps({"status": "success", "data": results}))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))
