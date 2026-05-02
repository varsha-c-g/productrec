import sys
import json
import random

# Mock Dynamic Pricing ML Model
# Adjusts prices based on inventory levels and demand velocity
def calculate_dynamic_price(base_price, inventory, view_count):
    # Logic: 
    # - Low inventory (< 10) = +10% price (Scarcity)
    # - High demand (> 100 views) = +5% price (Popularity)
    # - High inventory (> 50) = -5% price (Clearance)
    
    adjustment = 1.0
    
    if inventory < 10: adjustment += 0.10
    elif inventory > 50: adjustment -= 0.05
    
    if view_count > 100: adjustment += 0.05
    
    new_price = base_price * adjustment
    return round(new_price, 2)

if __name__ == "__main__":
    try:
        input_data = json.load(sys.stdin)
        products = input_data.get("products", [])
        
        results = []
        for p in products:
            dp = calculate_dynamic_price(
                p.get("base_price", 100),
                p.get("inventory", 20),
                p.get("views", 50)
            )
            results.append({
                "id": p.get("id"),
                "name": p.get("name"),
                "original_price": p.get("base_price"),
                "ai_price": dp,
                "reason": "High Demand" if dp > p.get("base_price") else "Stock Optimization"
            })
            
        print(json.dumps({
            "status": "success",
            "algorithm": "DynamicGlow-Pricing",
            "results": results
        }))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))
