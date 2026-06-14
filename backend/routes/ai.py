from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from groq import Groq
import os
from backend.auth import get_current_user

ai_router = APIRouter(prefix="/ai", tags=["ai"])

class AIAnalysisRequest(BaseModel):
    cipher: str
    input_text: str
    output_text: str
    key: str = ""

class AIAnalysisResponse(BaseModel):
    analysis: str
    entropy_score: float
    leakage_detected: bool
    recommendation: str

@ai_router.post("/analyze", response_model=AIAnalysisResponse)
async def analyze_security(request: AIAnalysisRequest, current_user: dict = Depends(get_current_user)):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured on server")

    client = Groq(api_key=api_key)
    
    prompt = f"""
    You are a Cryptography and Information Security Expert. 
    Analyze the following encryption operation for potential information leakage and entropy issues.
    
    Cipher Used: {request.cipher}
    Input Plaintext: {request.input_text}
    Output Ciphertext: {request.output_text}
    Key Used: {request.key if request.key else "No key / Hidden"}
    
    Provide your analysis in the following JSON format:
    {{
        "analysis": "A brief technical explanation of the security state (2-3 sentences).",
        "entropy_score": (A float between 0.0 and 1.0 representing the randomness of the output),
        "leakage_detected": (true or false),
        "recommendation": "A specific action the user can take to improve security."
    }}
    
    Focus on:
    1. Pattern repetition in the ciphertext.
    2. Key strength (if applicable).
    3. Known vulnerabilities of the specific cipher.
    4. Shannon entropy of the output.
    
    Return ONLY the JSON.
    """

    try:
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a specialized cryptography analysis agent. Return valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        import json
        result = json.loads(completion.choices[0].message.content)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Analysis failed: {str(e)}")
