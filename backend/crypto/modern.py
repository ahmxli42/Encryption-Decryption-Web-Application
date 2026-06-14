from Crypto.Cipher import AES, PKCS1_OAEP
from Crypto.PublicKey import RSA
from Crypto.Random import get_random_bytes
from Crypto.Util.Padding import pad, unpad
import base64
import binascii

def aes_generate_key(key_size: int = 256) -> dict:
    key = get_random_bytes(key_size // 8)
    return {"key_hex": binascii.hexlify(key).decode(), "key_size": key_size}

def aes_encrypt(text: str, key_hex: str) -> dict:
    try:
        key = binascii.unhexlify(key_hex)
        cipher = AES.new(key, AES.MODE_GCM)
        ciphertext, tag = cipher.encrypt_and_digest(text.encode())
        return {
            "ciphertext_b64": base64.b64encode(ciphertext).decode(),
            "iv_hex": binascii.hexlify(cipher.nonce).decode(),
            "tag_hex": binascii.hexlify(tag).decode()
        }
    except Exception as e:
        raise ValueError(f"AES Encryption failed: {str(e)}")

def aes_decrypt(ciphertext_b64: str, key_hex: str, iv_hex: str, tag_hex: str) -> str:
    try:
        key = binascii.unhexlify(key_hex)
        iv = binascii.unhexlify(iv_hex)
        tag = binascii.unhexlify(tag_hex)
        ciphertext = base64.b64encode(ciphertext_b64.encode()) # Wait, ciphertext_b64 is already b64
        ciphertext = base64.b64decode(ciphertext_b64)
        
        cipher = AES.new(key, AES.MODE_GCM, nonce=iv)
        plaintext = cipher.decrypt_and_verify(ciphertext, tag)
        return plaintext.decode()
    except Exception as e:
        raise ValueError(f"AES Decryption failed: {str(e)}")

def rsa_generate_keypair(key_size: int = 2048) -> dict:
    key = RSA.generate(key_size)
    private_key = key.export_key().decode()
    public_key = key.publickey().export_key().decode()
    return {
        "public_key_pem": public_key,
        "private_key_pem": private_key,
        "key_size": key_size
    }

def rsa_encrypt(text: str, public_key_pem: str) -> dict:
    try:
        key = RSA.import_key(public_key_pem)
        cipher = PKCS1_OAEP.new(key)
        ciphertext = cipher.encrypt(text.encode())
        return {"ciphertext_b64": base64.b64encode(ciphertext).decode()}
    except Exception as e:
        raise ValueError(f"RSA Encryption failed: {str(e)}")

def rsa_decrypt(ciphertext_b64: str, private_key_pem: str) -> str:
    try:
        key = RSA.import_key(private_key_pem)
        cipher = PKCS1_OAEP.new(key)
        ciphertext = base64.b64decode(ciphertext_b64)
        plaintext = cipher.decrypt(ciphertext)
        return plaintext.decode()
    except Exception as e:
        raise ValueError(f"RSA Decryption failed: {str(e)}")
