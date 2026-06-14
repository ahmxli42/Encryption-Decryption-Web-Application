from Crypto.Hash import SHA256, SHA512, MD5
import hmac

def sha256_hash(text: str) -> dict:
    h = SHA256.new(text.encode())
    hex_digest = h.hexdigest()
    formatted = " ".join([hex_digest[i:i+8] for i in range(0, len(hex_digest), 8)])
    return {
        "hash_hex": hex_digest,
        "hash_formatted": formatted,
        "algorithm": "SHA-256",
        "input_length": len(text)
    }

def sha512_hash(text: str) -> dict:
    h = SHA512.new(text.encode())
    hex_digest = h.hexdigest()
    formatted = " ".join([hex_digest[i:i+8] for i in range(0, len(hex_digest), 8)])
    return {
        "hash_hex": hex_digest,
        "hash_formatted": formatted,
        "algorithm": "SHA-512",
        "input_length": len(text)
    }

def md5_hash(text: str) -> dict:
    h = MD5.new(text.encode())
    return {
        "hash_hex": h.hexdigest(),
        "algorithm": "MD5",
        "input_length": len(text),
        "warning": "MD5 is cryptographically broken"
    }

def compare_hash(text: str, hash_hex: str, algorithm: str) -> dict:
    if algorithm.upper() == "SHA-256":
        current_hash = SHA256.new(text.encode()).hexdigest()
    elif algorithm.upper() == "SHA-512":
        current_hash = SHA512.new(text.encode()).hexdigest()
    elif algorithm.upper() == "MD5":
        current_hash = MD5.new(text.encode()).hexdigest()
    else:
        raise ValueError("Unsupported algorithm")
    
    match = hmac.compare_digest(current_hash, hash_hex)
    return {"match": match, "algorithm": algorithm}

def hash_strength_rating(algorithm: str) -> dict:
    ratings = {
        "SHA-256": {"score": 9, "broken": False, "recommended": True, "notes": "Strong and widely used."},
        "SHA-512": {"score": 10, "broken": False, "recommended": True, "notes": "Very strong, suitable for high security."},
        "MD5": {"score": 2, "broken": True, "recommended": False, "notes": "Broken, use only for integrity checks where security isn't a concern."}
    }
    return ratings.get(algorithm.upper(), {"score": 0, "broken": True, "recommended": False, "notes": "Unknown algorithm"})
