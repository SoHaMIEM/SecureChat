from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import sys
import os

# Add SPAM_PHISING_DETECTOR to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'detector'))

from detector.message_safety_checker import predict_message_safety

app = FastAPI(
    title="SafeChat ML Threat Detection Service",
    version="1.0",
    description="ML-powered spam and phishing detection for chat messages"
)

# CORS configuration for backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure properly in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    text: str = Field(..., description="Message text to analyze", min_length=1, max_length=10000)
    senderId: Optional[str] = Field(None, description="Sender user ID (for logging)")
    conversationId: Optional[str] = Field(None, description="Conversation ID (for logging)")

class PredictResponse(BaseModel):
    score: float = Field(..., description="Threat score from 0.0 (safe) to 1.0 (dangerous)")
    label: str = Field(..., description="Classification label: 'safe', 'spam', or 'phishing'")
    details: dict = Field(..., description="Additional metadata about the prediction")

@app.get("/")
async def root():
    return {
        "service": "SafeChat ML Threat Detection",
        "version": "1.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint for container orchestration"""
    return {"status": "healthy", "service": "model"}

@app.post("/predict", response_model=PredictResponse)
async def predict(request: PredictRequest):
    """
    Predict if a message is spam or phishing.
    
    Returns:
        - score: 0.0-1.0 threat level
        - label: 'safe', 'spam', or 'phishing'
        - details: reasons, features, and model metadata
    """
    try:
        text = request.text.strip()
        
        if not text:
            raise HTTPException(status_code=400, detail="Message text cannot be empty")
        
        # Call the ML detector
        result = predict_message_safety(text)
        
        # Extract results
        is_spam = result.get("is_spam", False)
        is_phishing = result.get("is_phising", False)  # Note: typo in original code
        
        # Calculate score and label
        if is_phishing:
            score = 0.9  # High threat
            label = "phishing"
            reasons = ["Phishing URL detected", "Message contains suspicious links"]
        elif is_spam:
            score = 0.7  # Medium-high threat
            label = "spam"
            reasons = ["Spam pattern detected", "Message matches known spam signatures"]
        else:
            score = 0.1  # Low threat (never completely 0)
            label = "safe"
            reasons = ["No threats detected"]
        
        # Build detailed response
        details = {
            "reasons": reasons,
            "is_spam": is_spam,
            "is_phishing": is_phishing,
            "model": "langgraph-sklearn-gemini",
            "features": {
                "text_length": len(text),
                "has_urls": is_phishing,
                "spam_indicators": is_spam
            }
        }
        
        return PredictResponse(
            score=score,
            label=label,
            details=details
        )
        
    except HTTPException:
        raise
    except Exception as e:
        # Log error in production
        print(f"Prediction error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error processing message: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
