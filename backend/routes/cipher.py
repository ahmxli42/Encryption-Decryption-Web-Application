import time
from fastapi import APIRouter, Depends, HTTPException
from typing import List
from backend.auth import get_current_user
from backend.models.cipher import CipherRequest, CipherResponse, BruteForceRequest, BruteForceResponse, FrequencyRequest
from backend.crypto import classical, modern, hashing
from backend.database.db import execute_query

cipher_router = APIRouter(prefix="/api", tags=["cipher"])

async def save_history(user_id: int, cipher_name: str, operation: str, input_text: str, output_text: str, key_used: str, execution_time: float):
    await execute_query(
        """INSERT INTO encryption_history 
        (user_id, cipher_name, operation, input_text, output_text, key_used, input_length, output_length, execution_time_ms) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (user_id, cipher_name, operation, input_text, output_text, key_used, len(input_text), len(output_text), execution_time)
    )

@cipher_router.post("/encrypt", response_model=CipherResponse)
async def encrypt(request: CipherRequest, current_user: dict = Depends(get_current_user)):
    start_time = time.perf_counter()
    result = ""
    extra = {}
    
    try:
        if request.cipher == "caesar":
            if request.shift is None: raise ValueError("Shift required for Caesar")
            result = classical.caesar_encrypt(request.text, request.shift)
        elif request.cipher == "vigenere":
            if not request.key: raise ValueError("Key required for Vigenere")
            res = classical.vigenere_encrypt(request.text, request.key)
            result, extra = res["result"], {"steps": res["steps"]}
        elif request.cipher == "atbash":
            result = classical.atbash_encrypt(request.text)
        elif request.cipher == "railfence":
            if request.rails is None: raise ValueError("Rails required for Rail Fence")
            res = classical.railfence_encrypt(request.text, request.rails)
            result, extra = res["result"], {"rail_visualization": res["rail_visualization"]}
        elif request.cipher == "playfair":
            if not request.key: raise ValueError("Key required for Playfair")
            res = classical.playfair_encrypt(request.text, request.key)
            result, extra = res["result"], {"key_square": res["key_square"]}
        elif request.cipher == "rot13":
            result = classical.rot13_encrypt(request.text)
        elif request.cipher == "aes":
            if not request.key: raise ValueError("Key required for AES")
            res = modern.aes_encrypt(request.text, request.key)
            result = res["ciphertext_b64"]
            extra = {"iv_hex": res["iv_hex"], "tag_hex": res["tag_hex"]}
        elif request.cipher == "rsa":
            if not request.key: raise ValueError("Public key required for RSA")
            res = modern.rsa_encrypt(request.text, request.key)
            result = res["ciphertext_b64"]
        else:
            raise HTTPException(status_code=422, detail=f"Unsupported cipher: {request.cipher}")
            
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
        
    execution_time = (time.perf_counter() - start_time) * 1000
    
    key_used = str(request.key if request.key else (request.shift if request.shift is not None else (request.rails if request.rails is not None else "")))
    await save_history(current_user["id"], request.cipher, "encrypt", request.text, result, key_used, execution_time)
    
    return CipherResponse(
        result=result,
        cipher=request.cipher,
        operation="encrypt",
        input_length=len(request.text),
        output_length=len(result),
        execution_time_ms=execution_time,
        extra=extra
    )

@cipher_router.post("/decrypt", response_model=CipherResponse)
async def decrypt(request: CipherRequest, current_user: dict = Depends(get_current_user)):
    start_time = time.perf_counter()
    result = ""
    extra = {}
    
    try:
        if request.cipher == "caesar":
            if request.shift is None: raise ValueError("Shift required for Caesar")
            result = classical.caesar_decrypt(request.text, request.shift)
        elif request.cipher == "vigenere":
            if not request.key: raise ValueError("Key required for Vigenere")
            res = classical.vigenere_decrypt(request.text, request.key)
            result, extra = res["result"], {"steps": res["steps"]}
        elif request.cipher == "atbash":
            result = classical.atbash_decrypt(request.text)
        elif request.cipher == "railfence":
            if request.rails is None: raise ValueError("Rails required for Rail Fence")
            res = classical.railfence_decrypt(request.text, request.rails)
            result, extra = res["result"], {"rail_visualization": res["rail_visualization"]}
        elif request.cipher == "playfair":
            if not request.key: raise ValueError("Key required for Playfair")
            res = classical.playfair_decrypt(request.text, request.key)
            result, extra = res["result"], {"key_square": res["key_square"]}
        elif request.cipher == "rot13":
            result = classical.rot13_decrypt(request.text)
        elif request.cipher == "aes":
            if not request.key: raise ValueError("Key required for AES")
            # For AES, we expect IV and Tag in the request? The CipherRequest model doesn't have them.
            # I'll assume they are passed in the 'key' field as a JSON or separated by something?
            # Actually, the prompt says: CipherRequest has key: Optional[str]
            # Let's assume the frontend sends key|iv|tag
            parts = request.key.split("|")
            if len(parts) != 3: raise ValueError("AES decryption requires key|iv|tag")
            result = modern.aes_decrypt(request.text, parts[0], parts[1], parts[2])
        elif request.cipher == "rsa":
            if not request.key: raise ValueError("Private key required for RSA")
            result = modern.rsa_decrypt(request.text, request.key)
        else:
            raise HTTPException(status_code=422, detail=f"Unsupported cipher: {request.cipher}")
            
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
        
    execution_time = (time.perf_counter() - start_time) * 1000
    
    key_used = str(request.key if request.key else (request.shift if request.shift is not None else (request.rails if request.rails is not None else "")))
    await save_history(current_user["id"], request.cipher, "decrypt", request.text, result, key_used, execution_time)
    
    return CipherResponse(
        result=result,
        cipher=request.cipher,
        operation="decrypt",
        input_length=len(request.text),
        output_length=len(result),
        execution_time_ms=execution_time,
        extra=extra
    )

@cipher_router.post("/hash")
async def compute_hash(request: dict, current_user: dict = Depends(get_current_user)):
    start_time = time.perf_counter()
    text = request.get("text")
    algorithm = request.get("algorithm", "").lower()
    
    if not text: raise HTTPException(status_code=400, detail="Text required")
    
    if algorithm == "sha256":
        res = hashing.sha256_hash(text)
    elif algorithm == "sha512":
        res = hashing.sha512_hash(text)
    elif algorithm == "md5":
        res = hashing.md5_hash(text)
    else:
        raise HTTPException(status_code=422, detail=f"Unsupported hash algorithm: {algorithm}")
        
    execution_time = (time.perf_counter() - start_time) * 1000
    await save_history(current_user["id"], algorithm, "hash", text, res["hash_hex"], None, execution_time)
    
    return res

@cipher_router.post("/bruteforce", response_model=BruteForceResponse)
async def bruteforce(request: BruteForceRequest, current_user: dict = Depends(get_current_user)):
    if request.cipher != "caesar":
        raise HTTPException(status_code=400, detail="Only Caesar brute force is supported")
    
    start_time = time.perf_counter()
    results = classical.caesar_bruteforce(request.text)
    execution_time = (time.perf_counter() - start_time) * 1000
    
    await save_history(current_user["id"], "caesar", "bruteforce", request.text, results[0]["result"], None, execution_time)
    
    return BruteForceResponse(results=results, execution_time_ms=execution_time)

@cipher_router.post("/frequency")
async def frequency(request: FrequencyRequest):
    return classical.frequency_analysis(request.text)

@cipher_router.get("/ciphers")
async def get_ciphers():
    return [
        {"name": "Caesar", "type": "Classical", "description": "Shift cipher", "requires_key": True, "key_description": "Shift amount (0-25)", "security_score": 1, "year_created": -50},
        {"name": "Vigenere", "type": "Classical", "description": "Polyalphabetic substitution", "requires_key": True, "key_description": "Keyword", "security_score": 2, "year_created": 1553},
        {"name": "Atbash", "type": "Classical", "description": "Substitution cipher", "requires_key": False, "key_description": None, "security_score": 1, "year_created": -500},
        {"name": "Rail Fence", "type": "Classical", "description": "Transposition cipher", "requires_key": True, "key_description": "Number of rails", "security_score": 1, "year_created": -100},
        {"name": "Playfair", "type": "Classical", "description": "Digraph substitution", "requires_key": True, "key_description": "Keyword", "security_score": 2, "year_created": 1854},
        {"name": "ROT13", "type": "Classical", "description": "Shift cipher (13)", "requires_key": False, "key_description": None, "security_score": 1, "year_created": 1970},
        {"name": "AES", "type": "Modern", "description": "Symmetric-key block cipher", "requires_key": True, "key_description": "256-bit Hex Key", "security_score": 10, "year_created": 1998},
        {"name": "RSA", "type": "Modern", "description": "Asymmetric-key cryptosystem", "requires_key": True, "key_description": "Public/Private Key PEM", "security_score": 10, "year_created": 1977},
        {"name": "SHA-256", "type": "Hash", "description": "Secure Hash Algorithm", "requires_key": False, "key_description": None, "security_score": 10, "year_created": 2001}
    ]
