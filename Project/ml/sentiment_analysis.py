import sys
import json
import random

# Mock Sentiment Analysis using "Virtual NLP"
def analyze_sentiment(text):
    # In reality, this would use NLTK, TextBlob, or a Transformer model
    positive_words = ["great", "awesome", "fast", "love", "excellent", "premium"]
    negative_words = ["bad", "slow", "broke", "worst", "hate", "terrible"]
    
    score = 0.5 # Neutral
    text_lower = text.lower()
    
    for word in positive_words:
        if word in text_lower: score += 0.1
    for word in negative_words:
        if word in text_lower: score -= 0.1
        
    score = max(0.0, min(1.0, score))
    
    sentiment = "NEUTRAL"
    if score > 0.6: sentiment = "POSITIVE"
    elif score < 0.4: sentiment = "NEGATIVE"
    
    return {
        "text": text[:50] + "...",
        "sentiment": sentiment,
        "trust_score": round(score, 2)
    }

if __name__ == "__main__":
    try:
        input_data = json.load(sys.stdin)
        reviews = input_data.get("reviews", [])
        
        results = [analyze_sentiment(r) for r in reviews]
        
        print(json.dumps({
            "status": "success",
            "processor": "NeuralNLP-X",
            "results": results
        }))
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))
