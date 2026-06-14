from fastapi import APIRouter, Depends, HTTPException
from backend.auth import get_current_user
from backend.crypto import modern, hashing
from datetime import datetime
import random
import binascii
from Crypto.Hash import SHA256

keygen_router = APIRouter(prefix="/keygen", tags=["keygen"])

@keygen_router.post("/aes")
async def generate_aes(request: dict, current_user: dict = Depends(get_current_user)):
    key_size = request.get("key_size", 256)
    if key_size not in [128, 256]:
        raise HTTPException(status_code=400, detail="Key size must be 128 or 256")
    res = modern.aes_generate_key(key_size)
    res["generated_at"] = datetime.utcnow().isoformat()
    return res

@keygen_router.post("/rsa")
async def generate_rsa(request: dict, current_user: dict = Depends(get_current_user)):
    key_size = request.get("key_size", 2048)
    if key_size not in [1024, 2048, 4096]:
        raise HTTPException(status_code=400, detail="Key size must be 1024, 2048, or 4096")
    
    warning = None
    if key_size == 4096:
        warning = "4096-bit key generation may take several seconds"
        
    res = modern.rsa_generate_keypair(key_size)
    if warning:
        res["warning"] = warning
    return res

@keygen_router.post("/passphrase")
async def derive_from_passphrase(request: dict, current_user: dict = Depends(get_current_user)):
    passphrase = request.get("passphrase")
    if not passphrase:
        raise HTTPException(status_code=400, detail="Passphrase required")
    
    # Simple derivation for demo purposes
    h = SHA256.new(passphrase.encode())
    derived_key = h.hexdigest()
    
    # Strength score logic
    score = 0
    if len(passphrase) >= 8: score += 2
    if len(passphrase) >= 12: score += 2
    if any(c.isupper() for c in passphrase): score += 2
    if any(c.isdigit() for c in passphrase): score += 2
    if any(not c.isalnum() for c in passphrase): score += 2
    
    return {
        "derived_key_hex": derived_key,
        "sha256_hash": derived_key,
        "strength_score": score,
        "notes": "Key derived using SHA-256"
    }

@keygen_router.get("/random-passphrase")
async def random_passphrase():
    words = [
        "crypt", "shield", "vault", "secure", "shadow", "matrix", "cipher", "binary",
        "quantum", "neural", "proxy", "daemon", "silence", "echo", "vector", "prism",
        "ghost", "titan", "omega", "alpha", "pulse", "static", "flux", "void", "core",
        "nexus", "shard", "blade", "storm", "frost", "ember", "flame", "iron", "steel"
    ]
    chosen = random.sample(words, 4)
    num = random.randint(1000, 9999)
    passphrase = "-".join(chosen) + f"-{num}"
    
    return {
        "passphrase": passphrase,
        "strength_score": 10
    }
