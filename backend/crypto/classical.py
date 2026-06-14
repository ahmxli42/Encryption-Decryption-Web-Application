import math
import re

COMMON_WORDS = ["the","and","is","in","it","of","to","a","that","was","for","on","are","with"]

def caesar_encrypt(text: str, shift: int) -> str:
    result = ""
    for char in text:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            result += chr((ord(char) - base + shift) % 26 + base)
        else:
            result += char
    return result

def caesar_decrypt(text: str, shift: int) -> str:
    return caesar_encrypt(text, -shift)

def caesar_bruteforce(text: str) -> list[dict]:
    results = []
    for shift in range(26):
        decrypted = caesar_decrypt(text, shift)
        score = sum(1 for word in COMMON_WORDS if word in decrypted.lower())
        results.append({
            "shift": shift,
            "result": decrypted,
            "score": score,
            "is_likely_english": score > 0
        })
    results.sort(key=lambda x: x["score"], reverse=True)
    return results

def vigenere_encrypt(text: str, keyword: str) -> dict:
    result = ""
    steps = []
    keyword = keyword.upper()
    key_idx = 0
    for char in text:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            key_char = keyword[key_idx % len(keyword)]
            shift = ord(key_char) - ord('A')
            output = chr((ord(char) - base + shift) % 26 + base)
            result += output
            if len(steps) < 20:
                steps.append({"char": char, "key_char": key_char, "shift": shift, "output": output})
            key_idx += 1
        else:
            result += char
    return {"result": result, "steps": steps}

def vigenere_decrypt(text: str, keyword: str) -> dict:
    result = ""
    steps = []
    keyword = keyword.upper()
    key_idx = 0
    for char in text:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            key_char = keyword[key_idx % len(keyword)]
            shift = ord(key_char) - ord('A')
            output = chr((ord(char) - base - shift) % 26 + base)
            result += output
            if len(steps) < 20:
                steps.append({"char": char, "key_char": key_char, "shift": shift, "output": output})
            key_idx += 1
        else:
            result += char
    return {"result": result, "steps": steps}

def atbash_encrypt(text: str) -> str:
    result = ""
    for char in text:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            result += chr(base + (25 - (ord(char) - base)))
        else:
            result += char
    return result

def atbash_decrypt(text: str) -> str:
    return atbash_encrypt(text)

def railfence_encrypt(text: str, rails: int) -> dict:
    if rails < 2: return {"result": text, "rail_visualization": [[text]]}
    fence = [[] for _ in range(rails)]
    rail = 0
    direction = 1
    for char in text:
        fence[rail].append(char)
        rail += direction
        if rail == rails - 1 or rail == 0:
            direction *= -1
    
    result = "".join(["".join(r) for r in fence])
    
    # Visualization
    viz = [[" " for _ in range(len(text))] for _ in range(rails)]
    rail = 0
    direction = 1
    for i, char in enumerate(text):
        viz[rail][i] = char
        rail += direction
        if rail == rails - 1 or rail == 0:
            direction *= -1
            
    return {"result": result, "rail_visualization": viz}

def railfence_decrypt(text: str, rails: int) -> dict:
    if rails < 2: return {"result": text, "rail_visualization": [[text]]}
    
    viz = [[" " for _ in range(len(text))] for _ in range(rails)]
    rail = 0
    direction = 1
    for i in range(len(text)):
        viz[rail][i] = "*"
        rail += direction
        if rail == rails - 1 or rail == 0:
            direction *= -1
            
    idx = 0
    for r in range(rails):
        for c in range(len(text)):
            if viz[r][c] == "*" and idx < len(text):
                viz[r][c] = text[idx]
                idx += 1
                
    result = ""
    rail = 0
    direction = 1
    for i in range(len(text)):
        result += viz[rail][i]
        rail += direction
        if rail == rails - 1 or rail == 0:
            direction *= -1
            
    return {"result": result, "rail_visualization": viz}

def generate_playfair_square(keyword: str) -> list[list[str]]:
    alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"
    keyword = "".join(dict.fromkeys(keyword.upper().replace("J", "I") + alphabet))
    return [list(keyword[i:i+5]) for i in range(0, 25, 5)]

def playfair_encrypt(text: str, keyword: str) -> dict:
    square = generate_playfair_square(keyword)
    text = text.upper().replace("J", "I")
    text = re.sub(r'[^A-Z]', '', text)
    
    prepared = ""
    i = 0
    while i < len(text):
        a = text[i]
        b = text[i+1] if i+1 < len(text) else 'X'
        if a == b:
            prepared += a + 'X'
            i += 1
        else:
            prepared += a + b
            i += 2
    if len(prepared) % 2 != 0: prepared += 'X'
    
    pos = {char: (r, c) for r, row in enumerate(square) for c, char in enumerate(row)}
    
    result = ""
    for i in range(0, len(prepared), 2):
        r1, c1 = pos[prepared[i]]
        r2, c2 = pos[prepared[i+1]]
        
        if r1 == r2:
            result += square[r1][(c1+1)%5] + square[r2][(c2+1)%5]
        elif c1 == c2:
            result += square[(r1+1)%5][c1] + square[(r2+1)%5][c2]
        else:
            result += square[r1][c2] + square[r2][c1]
            
    return {"result": result, "key_square": square}

def playfair_decrypt(text: str, keyword: str) -> dict:
    square = generate_playfair_square(keyword)
    text = text.upper().replace("J", "I")
    text = re.sub(r'[^A-Z]', '', text)
    
    pos = {char: (r, c) for r, row in enumerate(square) for c, char in enumerate(row)}
    
    result = ""
    for i in range(0, len(text), 2):
        r1, c1 = pos[text[i]]
        r2, c2 = pos[text[i+1]]
        
        if r1 == r2:
            result += square[r1][(c1-1)%5] + square[r2][(c2-1)%5]
        elif c1 == c2:
            result += square[(r1-1)%5][c1] + square[(r2-1)%5][c2]
        else:
            result += square[r1][c2] + square[r2][c1]
            
    return {"result": result, "key_square": square}

def rot13_encrypt(text: str) -> str:
    return caesar_encrypt(text, 13)

def rot13_decrypt(text: str) -> str:
    return caesar_decrypt(text, 13)

def frequency_analysis(text: str) -> dict:
    text = text.upper()
    total = sum(1 for char in text if char.isalpha())
    frequencies = {}
    for char in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
        count = text.count(char)
        frequencies[char] = (count / total * 100) if total > 0 else 0
        
    most_common = sorted(frequencies, key=frequencies.get, reverse=True)
    
    # Index of Coincidence
    counts = [text.count(char) for char in "ABCDEFGHIJKLMNOPQRSTUVWXYZ"]
    ic = sum(n * (n - 1) for n in counts) / (total * (total - 1)) if total > 1 else 0
    
    # Comparison to English (typical IC is ~0.0667)
    comparison = abs(ic - 0.0667)
    
    return {
        "frequencies": frequencies,
        "most_common": most_common[:5],
        "index_of_coincidence": ic,
        "comparison_to_english": comparison,
        "detected_cipher": "Caesar" if ic > 0.06 else "Polyalphabetic/Random"
    }
