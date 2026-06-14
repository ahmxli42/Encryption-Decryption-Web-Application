from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class CipherRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=10000)
    cipher: str # caesar, vigenere, atbash, railfence, playfair, rot13, aes, rsa, sha256, md5, sha512
    operation: str # encrypt, decrypt, hash
    key: Optional[str] = None
    shift: Optional[int] = None
    rails: Optional[int] = None

class CipherResponse(BaseModel):
    result: str
    cipher: str
    operation: str
    input_length: int
    output_length: int
    execution_time_ms: float
    extra: Optional[Dict[str, Any]] = None

class BruteForceRequest(BaseModel):
    text: str
    cipher: str = "caesar"

class BruteForceItem(BaseModel):
    shift: int
    result: str
    score: int
    is_likely_english: bool

class BruteForceResponse(BaseModel):
    results: List[BruteForceItem]
    execution_time_ms: float

class KeyGenRequest(BaseModel):
    type: str # aes, rsa, passphrase
    passphrase: Optional[str] = None
    key_size: Optional[int] = 256

class FrequencyRequest(BaseModel):
    text: str
