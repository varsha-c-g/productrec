import sys
import json
import random

# Mock Sales Forecasting Model
# Predicts sales for the next 7 days based on historical data
def forecast_sales(historical_sales):
    # In reality, this would use an ARIMA or Prophet model
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    base_sales = historical_sales[-1] if historical_sales else 1000
    
    forecast = []
    for day in days:
        # Add some random "growth" and noise
        prediction = base_sales * (1 + random.uniform(-0.05, 0.1))
        forecast.append({"day": day, "value": round(prediction, 2)})
        base_sales = prediction
        
    return forecast

if __name__ == "__main__":
    try:
        input_data = json.load(sys.stdin)
        historical_data = input_data.get("history", [500, 600, 550, 700])
        
        results = forecast_sales(historical_data)
        
        print(json.dumps({
            "status": "success", 
            "model": "SalesProphet-V1",
            "forecast": results,
            "confidence": 0.92
        }))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))
