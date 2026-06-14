# Gemini CLI Prompt — Backend + Auth + Missing Modules
# This prompt EXTENDS the existing encryption-app frontend.
# Run this AFTER the frontend prompt is complete.
# All backend code connects directly to the existing frontend via fetch() API calls.

---

## CONTEXT

The frontend (index.html, CSS, JS ciphers) already exists in the `encryption-app/` folder.
Now you must build:
1. A full Python FastAPI backend with PyCryptodome for ALL cipher operations
2. User authentication system (register, login, JWT sessions)
3. Encryption history saved per user to SQLite database
4. User dashboard (saved history, favorites, account settings)
5. Rate limiting and input validation
6. Connect the existing frontend to the backend by replacing all in-browser cipher calls with fetch() API calls
7. CORS configured so frontend talks to backend on localhost:8000

Do NOT rewrite the UI. Do NOT touch CSS or animations. Only ADD to what exists.

---

## FINAL FOLDER STRUCTURE (after this prompt)

```
encryption-app/
├── index.html                    ← existing (add login modal + history tab)
├── login.html                    ← NEW — standalone login/register page
├── styles/
│   ├── main.css                  ← existing
│   ├── animations.css            ← existing
│   ├── components.css            ← existing
│   └── auth.css                  ← NEW — login page styles
├── js/
│   ├── app.js                    ← MODIFY — replace cipher calls with fetch()
│   ├── ui.js                     ← existing
│   ├── api.js                    ← NEW — all fetch() calls to backend
│   ├── auth.js                   ← NEW — login/register/logout/JWT handling
│   ├── history.js                ← NEW — fetch and render history
│   ├── ciphers/                  ← existing (keep as fallback)
│   ├── modern/                   ← existing (keep as fallback)
│   └── analysis/                 ← existing (keep as fallback)
├── backend/
│   ├── main.py                   ← FastAPI app entry point
│   ├── auth.py                   ← JWT auth routes (/register, /login, /me)
│   ├── routes/
│   │   ├── cipher.py             ← all cipher API endpoints
│   │   ├── history.py            ← history CRUD endpoints
│   │   └── keygen.py             ← key generation endpoints
│   ├── models/
│   │   ├── user.py               ← User Pydantic models
│   │   ├── cipher.py             ← Cipher request/response models
│   │   └── history.py            ← History Pydantic models
│   ├── database/
│   │   ├── db.py                 ← SQLite connection + init
│   │   └── schema.sql            ← full DB schema
│   ├── crypto/
│   │   ├── classical.py          ← Caesar, Vigenere, Atbash, Rail Fence, Playfair, ROT13
│   │   ├── modern.py             ← AES, RSA using PyCryptodome
│   │   └── hashing.py            ← SHA-256, MD5, SHA-512
│   ├── middleware/
│   │   └── rate_limit.py         ← rate limiting middleware
│   ├── requirements.txt
│   └── .env.example
└── README.md                     ← UPDATE with backend setup instructions
```

---

## MODULE A — backend/requirements.txt

```
fastapi==0.111.0
uvicorn==0.29.0
pycryptodome==3.20.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.9
aiosqlite==0.20.0
python-dotenv==1.0.1
slowapi==0.1.9
pydantic[email]==2.7.1
```

---

## MODULE B — backend/database/schema.sql

```sql
-- Create ALL tables:

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    hashed_password TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    is_active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS encryption_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    cipher_name TEXT NOT NULL,
    operation TEXT NOT NULL,           -- 'encrypt' or 'decrypt' or 'hash' or 'bruteforce'
    input_text TEXT NOT NULL,
    output_text TEXT NOT NULL,
    key_used TEXT,                     -- NULL for ciphers with no key, store as-is
    input_length INTEGER NOT NULL,
    output_length INTEGER NOT NULL,
    execution_time_ms REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_favorite INTEGER DEFAULT 0,
    label TEXT,                        -- user can name a saved operation
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token_jti TEXT UNIQUE NOT NULL,    -- JWT ID for blacklisting
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_revoked INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_history_user_id ON encryption_history(user_id);
CREATE INDEX IF NOT EXISTS idx_history_created_at ON encryption_history(created_at);
CREATE INDEX IF NOT EXISTS idx_sessions_jti ON user_sessions(token_jti);
```

---

## MODULE C — backend/database/db.py

```python
# Implement FULLY:
# - DATABASE_URL = "encryption_app.db" (SQLite file in backend/ folder)
# - async get_db() → async context manager using aiosqlite
# - async init_db() → reads schema.sql and executes it on startup
# - Row factory: rows return as dict (sqlite3.Row style)
# - Helper: async execute_query(query, params) → for INSERT/UPDATE/DELETE, returns lastrowid
# - Helper: async fetch_one(query, params) → returns single dict or None
# - Helper: async fetch_all(query, params) → returns list of dicts
```

---

## MODULE D — backend/models/ (ALL Pydantic models)

### models/user.py
```python
# UserCreate: username (3-20 chars, alphanumeric + underscore), email, password (min 8 chars)
# UserLogin: email, password
# UserResponse: id, username, email, created_at (NO password field ever)
# TokenResponse: access_token, token_type="bearer", expires_in=3600, user: UserResponse
# UserUpdate: optional username, optional email (for profile update)
```

### models/cipher.py
```python
# CipherRequest:
#   - text: str (min 1 char, max 10000 chars)
#   - cipher: str (must be one of: caesar, vigenere, atbash, railfence, playfair, rot13, aes, rsa, sha256, md5, sha512)
#   - operation: str (must be "encrypt" or "decrypt" or "hash")
#   - key: Optional[str] = None
#   - shift: Optional[int] = None  (for caesar)
#   - rails: Optional[int] = None  (for railfence)
#
# CipherResponse:
#   - result: str
#   - cipher: str
#   - operation: str
#   - input_length: int
#   - output_length: int
#   - execution_time_ms: float
#   - extra: Optional[dict] = None  (for key square, rails visualization, steps etc.)
#
# BruteForceRequest:
#   - text: str
#   - cipher: str = "caesar"  (only caesar supported for now)
#
# BruteForceResponse:
#   - results: list of {shift: int, result: str, score: int, is_likely_english: bool}
#   - execution_time_ms: float
#
# KeyGenRequest:
#   - type: str  (must be "aes" or "rsa" or "passphrase")
#   - passphrase: Optional[str] = None  (for passphrase-to-key)
#   - key_size: Optional[int] = 256  (for AES: 128 or 256)
#
# FrequencyRequest:
#   - text: str
```

### models/history.py
```python
# HistoryResponse: id, cipher_name, operation, input_text, output_text,
#                  key_used, input_length, output_length, execution_time_ms,
#                  created_at, is_favorite, label
# HistoryFilter: cipher (optional), operation (optional), date_from (optional), date_to (optional)
# HistoryUpdate: is_favorite (optional bool), label (optional str)
# HistoryStats: total_operations, favorite_count, most_used_cipher, total_chars_encrypted
```

---

## MODULE E — backend/crypto/classical.py

```python
# Implement ALL classical ciphers in Python — FULLY WORKING:

# caesar_encrypt(text: str, shift: int) → str
# caesar_decrypt(text: str, shift: int) → str
# caesar_bruteforce(text: str) → list[dict]  
#   Each dict: {shift, result, score, is_likely_english}
#   Score = count of common English words found
#   Common words: ["the","and","is","in","it","of","to","a","that","was","for","on","are","with"]

# vigenere_encrypt(text: str, keyword: str) → dict {result, steps}
#   steps = [{char, key_char, shift, output}] for first 20 chars max
# vigenere_decrypt(text: str, keyword: str) → dict {result, steps}

# atbash_encrypt(text: str) → str  (same as decrypt)
# atbash_decrypt(text: str) → str

# railfence_encrypt(text: str, rails: int) → dict {result, rail_visualization}
#   rail_visualization = list of lists showing each rail's characters
# railfence_decrypt(text: str, rails: int) → dict {result, rail_visualization}

# playfair_encrypt(text: str, keyword: str) → dict {result, key_square}
#   key_square = 5x5 list of lists
# playfair_decrypt(text: str, keyword: str) → dict {result, key_square}
# generate_playfair_square(keyword: str) → list[list[str]]

# rot13_encrypt(text: str) → str
# rot13_decrypt(text: str) → str  (same as encrypt)

# frequency_analysis(text: str) → dict
#   {frequencies: {A: float, B: float...}, most_common: [str], index_of_coincidence: float,
#    comparison_to_english: float, detected_cipher: str}

# Validate all inputs — raise ValueError with descriptive messages on invalid input
```

---

## MODULE F — backend/crypto/modern.py

```python
# Use PyCryptodome for ALL modern crypto — FULLY WORKING:

# --- AES ---
# aes_generate_key(key_size: int = 256) → dict {key_hex: str, key_size: int}
#   Uses: get_random_bytes(key_size // 8)
#
# aes_encrypt(text: str, key_hex: str) → dict {ciphertext_b64: str, iv_hex: str, tag_hex: str}
#   Uses: AES.new(key_bytes, AES.MODE_GCM) — GCM mode for authenticated encryption
#   IV: randomly generated (16 bytes) per call
#   Returns: ciphertext as base64, IV as hex, auth tag as hex
#
# aes_decrypt(ciphertext_b64: str, key_hex: str, iv_hex: str, tag_hex: str) → str
#   Verifies authentication tag — raises ValueError if tampered
#   Returns: plaintext string

# --- RSA ---
# rsa_generate_keypair(key_size: int = 2048) → dict
#   {public_key_pem: str, private_key_pem: str, key_size: int}
#   Uses: RSA.generate(key_size)
#   Export keys as PEM format
#
# rsa_encrypt(text: str, public_key_pem: str) → dict {ciphertext_b64: str}
#   Uses: PKCS1_OAEP cipher with SHA-256 hash
#   Returns: ciphertext as base64
#   Validate: text must be < 190 bytes for 2048-bit key
#
# rsa_decrypt(ciphertext_b64: str, private_key_pem: str) → str
#   Uses: PKCS1_OAEP cipher
#   Returns: plaintext string

# --- All functions raise descriptive exceptions on failure ---
# --- Never let PyCryptodome exceptions bubble up raw to the API ---
```

---

## MODULE G — backend/crypto/hashing.py

```python
# Implement ALL hash functions using PyCryptodome:

# sha256_hash(text: str) → dict
#   {hash_hex: str, hash_formatted: str, algorithm: "SHA-256", input_length: int}
#   hash_formatted: 64-char hex split into 8-char groups with spaces for readability
#   Uses: SHA256.new(text.encode()).hexdigest()

# sha512_hash(text: str) → dict
#   {hash_hex: str, hash_formatted: str, algorithm: "SHA-512", input_length: int}

# md5_hash(text: str) → dict
#   {hash_hex: str, algorithm: "MD5", input_length: int, warning: "MD5 is cryptographically broken"}

# compare_hash(text: str, hash_hex: str, algorithm: str) → dict
#   {match: bool, algorithm: str}
#   Constant-time comparison using hmac.compare_digest()

# hash_strength_rating(algorithm: str) → dict
#   {algorithm, score: int, broken: bool, recommended: bool, notes: str}
#   SHA-256: score=9, broken=false, recommended=true
#   SHA-512: score=10, broken=false, recommended=true
#   MD5: score=2, broken=true, recommended=false
```

---

## MODULE H — backend/auth.py

```python
# Implement FULL JWT authentication:

# SECRET_KEY: loaded from .env file
# ALGORITHM: "HS256"
# ACCESS_TOKEN_EXPIRE_MINUTES: 60

# --- Password hashing ---
# hash_password(password: str) → str   (bcrypt via passlib)
# verify_password(plain: str, hashed: str) → bool

# --- JWT ---
# create_access_token(data: dict, expires_delta: timedelta) → str
#   Payload includes: sub (user email), jti (unique token ID), exp, iat
#   Store jti in user_sessions table on creation
#
# decode_token(token: str) → dict   (raises HTTPException 401 on invalid/expired)
# get_current_user(token from Authorization header) → UserResponse
#   Check token not revoked in user_sessions table

# --- Routes (prefix: /auth) ---
# POST /auth/register
#   Body: UserCreate
#   Validate: email unique, username unique
#   Hash password, insert user, return TokenResponse
#   On duplicate: raise HTTPException 400 with clear message

# POST /auth/login
#   Body: UserLogin
#   Find user by email, verify password
#   Update last_login timestamp
#   Return TokenResponse with fresh JWT

# POST /auth/logout
#   Requires: Authorization Bearer token
#   Mark token as revoked in user_sessions table
#   Return: {message: "Logged out successfully"}

# GET /auth/me
#   Requires: Authorization Bearer token
#   Return: UserResponse (current user info)

# PUT /auth/update
#   Requires: Authorization Bearer token
#   Body: UserUpdate
#   Update username or email if provided
#   Return: updated UserResponse
```

---

## MODULE I — backend/routes/cipher.py

```python
# ALL cipher API routes (prefix: /api)
# All routes require valid JWT — use Depends(get_current_user)
# After every successful operation, save to encryption_history table automatically

# POST /api/encrypt
#   Body: CipherRequest (operation must be "encrypt")
#   Route to correct crypto function based on cipher field
#   Measure execution time with time.perf_counter()
#   Save to history
#   Return: CipherResponse

# POST /api/decrypt
#   Body: CipherRequest (operation must be "decrypt")
#   Same as above but decrypt direction

# POST /api/hash
#   Body: {text: str, algorithm: str}  algorithm: sha256 | sha512 | md5
#   Route to hashing.py functions
#   Save to history
#   Return: hash result dict

# POST /api/bruteforce
#   Body: BruteForceRequest
#   Only caesar supported — return 400 if other cipher requested
#   Save to history as operation="bruteforce"
#   Return: BruteForceResponse

# POST /api/frequency
#   Body: FrequencyRequest
#   Call frequency_analysis() from classical.py
#   Return: frequency analysis dict (do NOT save to history)

# GET /api/ciphers
#   No auth required
#   Returns: list of all supported ciphers with metadata
#   [{name, type, description, requires_key, key_description, security_score, year_created}]

# Input validation on ALL routes:
#   - text cannot be empty
#   - text max 10000 characters (return 413 if exceeded)
#   - cipher must be valid name (return 422 with clear error)
#   - key required if cipher needs it (return 400 with clear error)
```

---

## MODULE J — backend/routes/history.py

```python
# History routes (prefix: /history)
# All routes require JWT auth

# GET /history
#   Query params: page=1, per_page=20, cipher=None, operation=None
#   Returns: paginated history for current user
#   {items: [HistoryResponse], total: int, page: int, pages: int}

# GET /history/{id}
#   Returns single history item (must belong to current user, else 403)

# DELETE /history/{id}
#   Delete single history item (must belong to current user)
#   Return: {message: "Deleted"}

# DELETE /history/clear/all
#   Deletes ALL history for current user
#   Return: {message: "Cleared N records"}

# PATCH /history/{id}
#   Body: HistoryUpdate (toggle favorite, set label)
#   Return: updated HistoryResponse

# GET /history/favorites
#   Returns all history items where is_favorite=1 for current user
#   Same pagination as GET /history

# GET /history/stats
#   Returns: HistoryStats for current user
#   {total_operations, favorite_count, most_used_cipher, total_chars_encrypted,
#    operations_by_cipher: {caesar: 5, aes: 3, ...},
#    operations_by_type: {encrypt: 8, decrypt: 4, hash: 2},
#    recent_7_days: int}
```

---

## MODULE K — backend/routes/keygen.py

```python
# Key generation routes (prefix: /keygen)
# All routes require JWT auth

# POST /keygen/aes
#   Body: {key_size: int = 256}  (128 or 256 only)
#   Returns: {key_hex: str, key_size: int, generated_at: str}

# POST /keygen/rsa
#   Body: {key_size: int = 2048}  (1024, 2048, or 4096)
#   Returns: {public_key_pem: str, private_key_pem: str, key_size: int}
#   Note: 4096 is slow — add warning in response: {warning: "4096-bit key generation may take several seconds"}

# POST /keygen/passphrase
#   Body: {passphrase: str}
#   Returns: {derived_key_hex: str, sha256_hash: str, strength_score: int, notes: str}
#   strength_score: 1-10 based on passphrase length and complexity

# GET /keygen/random-passphrase
#   No body
#   Generates a random strong passphrase: 4 random words + random number
#   Word list: use 50 common strong words built into the function
#   Returns: {passphrase: str, strength_score: 10}
```

---

## MODULE L — backend/middleware/rate_limit.py

```python
# Implement rate limiting using slowapi:

# Limits:
# - POST /auth/register: 5 requests per minute per IP
# - POST /auth/login: 10 requests per minute per IP
# - POST /api/encrypt, /api/decrypt, /api/hash: 60 requests per minute per user
# - POST /api/bruteforce: 10 requests per minute per user (heavy operation)
# - POST /keygen/rsa: 5 requests per minute per user (heavy operation)
# - All other routes: 120 requests per minute per IP

# On rate limit exceeded: return HTTP 429 with:
# {error: "Rate limit exceeded", retry_after: seconds, message: "Too many requests"}

# Setup:
# limiter = Limiter(key_func=get_remote_address)
# Add SlowAPIMiddleware to FastAPI app
# Add @limiter.limit() decorators to each route
```

---

## MODULE M — backend/main.py

```python
# Full FastAPI app setup:

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from contextlib import asynccontextmanager
# import all routers

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()   # run schema.sql on startup
    yield

app = FastAPI(
    title="Encryption-Decryption API",
    description="Backend for Encryption-Decryption Web Application — Information Security Project",
    version="1.0.0",
    lifespan=lifespan
)

# CORS — allow frontend on localhost (any port) and file:// protocol
app.add_middleware(CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5500",
                   "http://127.0.0.1:5500", "http://localhost:8080", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.add_middleware(GZipMiddleware, minimum_size=1000)

# Include all routers:
app.include_router(auth_router)
app.include_router(cipher_router)
app.include_router(history_router)
app.include_router(keygen_router)

# Root endpoint
@app.get("/")
async def root():
    return {"message": "Encryption API running", "docs": "/docs", "version": "1.0.0"}

# Health check
@app.get("/health")
async def health():
    return {"status": "ok", "database": "connected"}

# Global exception handler — never expose stack traces to client
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(status_code=500, content={"error": "Internal server error"})
```

---

## MODULE N — backend/.env.example

```
SECRET_KEY=your-super-secret-key-change-this-in-production-minimum-32-chars
DATABASE_URL=encryption_app.db
ACCESS_TOKEN_EXPIRE_MINUTES=60
MAX_TEXT_LENGTH=10000
ENVIRONMENT=development
```

---

## MODULE O — js/api.js (Frontend API layer)

```javascript
// Central API module — ALL fetch calls go through here
// This replaces direct cipher module calls in app.js

const API_BASE = 'http://localhost:8000';

// Token management
const getToken = () => localStorage.getItem('crypt_token');
const setToken = (token) => localStorage.setItem('crypt_token', token);
const removeToken = () => localStorage.removeItem('crypt_token');

// Base fetch wrapper with auth headers + error handling
async function apiFetch(endpoint, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers
    };
    
    const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    
    if (response.status === 401) {
        removeToken();
        window.location.href = 'login.html';
        return;
    }
    
    if (response.status === 429) {
        const data = await response.json();
        throw new Error(`Rate limit: ${data.message}. Retry in ${data.retry_after}s`);
    }
    
    if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: 'Request failed' }));
        throw new Error(err.detail || err.error || 'Request failed');
    }
    
    return response.json();
}

// Implement ALL of these functions:

// Auth API
export const authAPI = {
    register: (username, email, password) =>
        apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) }),
    
    login: (email, password) =>
        apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    
    logout: () =>
        apiFetch('/auth/logout', { method: 'POST' }),
    
    getMe: () =>
        apiFetch('/auth/me'),
    
    update: (data) =>
        apiFetch('/auth/update', { method: 'PUT', body: JSON.stringify(data) })
};

// Cipher API
export const cipherAPI = {
    encrypt: (text, cipher, key, shift, rails) =>
        apiFetch('/api/encrypt', { method: 'POST', body: JSON.stringify({ text, cipher, operation: 'encrypt', key, shift, rails }) }),
    
    decrypt: (text, cipher, key, shift, rails) =>
        apiFetch('/api/decrypt', { method: 'POST', body: JSON.stringify({ text, cipher, operation: 'decrypt', key, shift, rails }) }),
    
    hash: (text, algorithm) =>
        apiFetch('/api/hash', { method: 'POST', body: JSON.stringify({ text, algorithm }) }),
    
    bruteForce: (text) =>
        apiFetch('/api/bruteforce', { method: 'POST', body: JSON.stringify({ text, cipher: 'caesar' }) }),
    
    frequency: (text) =>
        apiFetch('/api/frequency', { method: 'POST', body: JSON.stringify({ text }) }),
    
    getCiphers: () =>
        apiFetch('/api/ciphers')
};

// History API
export const historyAPI = {
    getAll: (page = 1, perPage = 20, cipher = null, operation = null) => {
        const params = new URLSearchParams({ page, per_page: perPage });
        if (cipher) params.append('cipher', cipher);
        if (operation) params.append('operation', operation);
        return apiFetch(`/history?${params}`);
    },
    
    getOne: (id) => apiFetch(`/history/${id}`),
    
    delete: (id) => apiFetch(`/history/${id}`, { method: 'DELETE' }),
    
    clearAll: () => apiFetch('/history/clear/all', { method: 'DELETE' }),
    
    update: (id, data) => apiFetch(`/history/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    
    getFavorites: () => apiFetch('/history/favorites'),
    
    getStats: () => apiFetch('/history/stats')
};

// Keygen API
export const keygenAPI = {
    generateAES: (keySize = 256) =>
        apiFetch('/keygen/aes', { method: 'POST', body: JSON.stringify({ key_size: keySize }) }),
    
    generateRSA: (keySize = 2048) =>
        apiFetch('/keygen/rsa', { method: 'POST', body: JSON.stringify({ key_size: keySize }) }),
    
    deriveFromPassphrase: (passphrase) =>
        apiFetch('/keygen/passphrase', { method: 'POST', body: JSON.stringify({ passphrase }) }),
    
    randomPassphrase: () =>
        apiFetch('/keygen/random-passphrase')
};

export { getToken, setToken, removeToken };
```

---

## MODULE P — js/auth.js (Frontend auth controller)

```javascript
// Implement ALL of:

// checkAuthOnLoad()
//   → called on DOMContentLoaded in index.html
//   → if no token → redirect to login.html
//   → if token → call authAPI.getMe()
//     → if valid: show username in sidebar top, continue
//     → if 401: removeToken(), redirect to login.html

// showUserInfo(user)
//   → updates sidebar: replace ">_ CRYPT" logo area to show
//     ">_ CRYPT" logo + below it: small avatar circle with username initial + username text
//   → add logout button at very bottom of sidebar

// handleLogout()
//   → call authAPI.logout()
//   → removeToken()
//   → redirect to login.html

// Store user object in module-level variable: let currentUser = null
// Export: { checkAuthOnLoad, handleLogout, currentUser }
```

---

## MODULE Q — js/history.js (Frontend history controller)

```javascript
// Implement ALL of:

// loadHistory(page, filters)
//   → calls historyAPI.getAll()
//   → renders history list in the History section
//   → each item shows: cipher badge, operation badge, truncated input (40 chars), timestamp, star button

// renderHistoryItem(item)
//   → returns HTML string for one history item
//   → click on item: opens a modal showing full input, output, key, execution time
//   → star button: toggles is_favorite via historyAPI.update()
//   → delete button (trash icon): calls historyAPI.delete(), removes item from DOM

// loadStats()
//   → calls historyAPI.getStats()
//   → renders stat cards: total ops, favorites, most used cipher, total chars encrypted
//   → renders mini bar chart of operations_by_cipher using CSS divs

// loadFavorites()
//   → calls historyAPI.getFavorites()
//   → renders in Favorites sub-tab

// initHistorySection()
//   → called when user clicks "History" in sidebar
//   → sets up filter dropdowns (by cipher, by operation)
//   → loads first page of history
//   → loads stats
//   → pagination controls: Previous / Next buttons

// historyItemModal(item)
//   → full-screen modal overlay (dark)
//   → shows: Cipher, Operation, Input (full), Output (full, monospace), Key Used, Time, Date
//   → Copy Output button
//   → Close button (X top-right)
//   → Animation: modal scales in from 0.9 → 1.0 with opacity 0 → 1

// Export: { initHistorySection, loadHistory, loadStats }
```

---

## MODULE R — login.html (Standalone auth page)

```html
<!-- Full standalone HTML page — same dark theme as index.html -->
<!-- Same CSS variables, same fonts (Space Mono + DM Sans + JetBrains Mono) -->
<!-- Same color palette -->

<!-- Layout: centered card on full dark bg -->
<!-- Card: 400px wide, bg-card, border border, no border-radius for sharp corners -->

<!-- Top of card: ">_ CRYPT" logo glowing green -->
<!-- Below logo: Tab switcher [LOGIN] [REGISTER] with sliding underline animation -->

<!-- LOGIN TAB: -->
<!--   Email input field -->
<!--   Password input field (show/hide toggle eye icon) -->
<!--   [LOGIN] button full width — green, Space Mono, shimmer on hover -->
<!--   Error message area (hidden by default, shows red text) -->
<!--   Loading spinner inside button while request in progress -->

<!-- REGISTER TAB: -->
<!--   Username input (shows live validation: green check or red X) -->
<!--   Email input -->
<!--   Password input -->
<!--   Confirm password input -->
<!--   Password strength bar (same animated bar style as main app) -->
<!--   [CREATE ACCOUNT] button -->
<!--   Error message area -->

<!-- Bottom of card: "For educational purposes only" in muted text -->

<!-- Animations: -->
<!--   Card appears with fadeSlideUp on page load -->
<!--   Input fields: focus triggers left border glow (accent-green) -->
<!--   Tab switch: sliding underline moves smoothly -->
<!--   Error message: shakes horizontally (CSS keyframes shake) -->
<!--   Success: button morphs to checkmark + green, then redirect after 1s -->

<!-- JS (inline script in login.html): -->
<!--   import { authAPI, setToken } from './js/api.js' -->
<!--   handleLogin(email, password): -->
<!--     → show loading state on button -->
<!--     → call authAPI.login() -->
<!--     → on success: setToken(token), redirect to index.html -->
<!--     → on error: show error message with shake animation -->
<!--   handleRegister(username, email, password): -->
<!--     → validate passwords match (client side) -->
<!--     → validate username (alphanumeric, 3-20 chars) -->
<!--     → call authAPI.register() -->
<!--     → on success: setToken(token), redirect to index.html -->
<!--     → on error: show error message -->
<!--   passwordStrength(password): -->
<!--     → returns score 0-4 based on length, has uppercase, has number, has special char -->
<!--     → updates strength bar in real time as user types -->
<!--   checkAuthOnLoad(): -->
<!--     → if token exists → redirect to index.html immediately (already logged in) -->
```

---

## MODULE S — Modify js/app.js (wire frontend to backend)

```javascript
// ADD to the top of existing app.js:
// import { authAPI, cipherAPI, historyAPI } from './api.js'
// import { checkAuthOnLoad, handleLogout } from './auth.js'
// import { initHistorySection } from './history.js'

// ON DOMContentLoaded — ADD before existing code:
// await checkAuthOnLoad()  ← redirects to login if not authenticated

// MODIFY handleEncrypt() and handleDecrypt():
// Instead of calling caesar.encrypt(text, shift) etc. directly:
// → call cipherAPI.encrypt(text, selectedCipher, key, shift, rails)
// → on success: show result with typewriter, update stats panel
// → on error: ui.showNotification(error.message, "error")
// → Keep the original JS cipher modules as FALLBACK:
//   if API call fails (network error), call the browser cipher directly
//   show small warning: "⚠ Running offline mode"

// ADD sidebar nav item "📋 History" between Key Generator and Cipher Library
// When clicked: call initHistorySection()

// ADD logout handler:
// Bottom of sidebar: logout button calls handleLogout()

// MODIFY keygen page buttons:
// "Generate AES Key" → call keygenAPI.generateAES() instead of Web Crypto
// "Generate RSA Key Pair" → call keygenAPI.generateRSA() instead of Web Crypto
// "Derive from passphrase" → call keygenAPI.deriveFromPassphrase()
// "Random passphrase" → call keygenAPI.randomPassphrase()
```

---

## MODULE T — Add History section to index.html

```html
<!-- ADD this section to index.html (hidden by default, shown when nav item clicked) -->
<!-- Place it as a sibling to the existing sections -->

<section id="section-history" class="app-section" style="display:none">
  
  <!-- Stats row -->
  <div id="history-stats-row">
    <!-- 4 stat cards: Total Ops, Favorites, Most Used Cipher, Total Chars -->
    <!-- Same .stat-number style as right panel -->
  </div>

  <!-- Filters bar -->
  <div id="history-filters">
    <!-- Cipher filter dropdown -->
    <!-- Operation filter dropdown (encrypt/decrypt/hash/bruteforce) -->
    <!-- Clear filters button -->
    <!-- "Clear All History" danger button (right aligned, red) -->
  </div>

  <!-- Sub-tabs: [All] [Favorites] -->
  <div id="history-tabs">...</div>

  <!-- History list -->
  <div id="history-list">
    <!-- Rendered by history.js -->
  </div>

  <!-- Pagination -->
  <div id="history-pagination">
    <!-- Previous | Page X of Y | Next -->
  </div>

</section>
```

---

## MODULE U — README.md (UPDATE)

Add a new section "Backend Setup" with these exact steps:

```markdown
## Backend Setup

### Prerequisites
- Python 3.10+
- pip

### Install dependencies
cd backend
pip install -r requirements.txt

### Configure environment
cp .env.example .env
# Edit .env and set a strong SECRET_KEY (minimum 32 random characters)

### Run the backend
uvicorn main:app --reload --port 8000

### Run the frontend
Open index.html in browser
OR use VS Code Live Server on port 5500

### API Documentation
Visit http://localhost:8000/docs for interactive Swagger UI

### First time use
1. Open login.html
2. Click Register
3. Create your account
4. You will be redirected to the main app
```

---

## FINAL CHECKLIST — verify before finishing:

- [ ] All 4 backend route files created and working (auth, cipher, history, keygen)
- [ ] All 3 crypto files implemented (classical.py, modern.py, hashing.py)
- [ ] SQLite database initializes automatically on first run
- [ ] JWT auth works: register → get token → use token → logout → token revoked
- [ ] All 9 ciphers work via API (POST /api/encrypt and /api/decrypt)
- [ ] Brute force works via API (POST /api/bruteforce)
- [ ] Frequency analysis works via API (POST /api/frequency)
- [ ] History saves automatically after every cipher operation
- [ ] History page renders in frontend with pagination
- [ ] Stats endpoint returns correct aggregated data
- [ ] Key generation works for AES, RSA, passphrase via API
- [ ] Rate limiting active on all routes
- [ ] CORS configured — frontend can call backend from file:// or localhost
- [ ] login.html works — register and login both functional
- [ ] Redirect to login.html if no token on index.html load
- [ ] Logout button works and clears token
- [ ] Frontend api.js handles 401 → auto redirect to login
- [ ] Frontend falls back to browser ciphers if backend offline
- [ ] .env.example included, actual .env never committed
- [ ] /health and /docs endpoints working
- [ ] Global exception handler prevents stack trace leaks
- [ ] uvicorn main:app --reload --port 8000 starts with no errors

---

## START COMMAND

You already have the frontend in encryption-app/. Now build the backend by creating the backend/ folder and all files inside it, then create login.html, js/api.js, js/auth.js, js/history.js, and finally modify js/app.js to wire everything together. Build each file completely before moving to the next. Do NOT skip any module. Do NOT use placeholder comments like "# implement this". Every function must be fully written and working.
