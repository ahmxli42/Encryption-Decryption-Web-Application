import os
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from dotenv import load_dotenv
from backend.database.db import execute_query, fetch_one
from backend.models.user import UserCreate, UserLogin, UserResponse, TokenResponse, UserUpdate
import uuid
from slowapi import Limiter
from slowapi.util import get_remote_address

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "your-super-secret-key-change-this-in-production-minimum-32-chars")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 60))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

limiter = Limiter(key_func=get_remote_address)

auth_router = APIRouter(prefix="/auth", tags=["auth"])

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    jti = str(uuid.uuid4())
    to_encode.update({"exp": expire, "jti": jti, "iat": datetime.utcnow()})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt, jti, expire

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        jti: str = payload.get("jti")
        if email is None or jti is None:
            raise credentials_exception
        
        # Check if token is revoked
        session = await fetch_one("SELECT * FROM user_sessions WHERE token_jti = ? AND is_revoked = 0", (jti,))
        if not session:
            raise credentials_exception
            
    except JWTError:
        raise credentials_exception
    
    user = await fetch_one("SELECT * FROM users WHERE email = ?", (email,))
    if user is None:
        raise credentials_exception
    return user

@auth_router.post("/register", response_model=TokenResponse)
async def register(user_in: UserCreate):
    print(f"Registration request for: {user_in.username}, {user_in.email}")
    existing_user = await fetch_one("SELECT * FROM users WHERE email = ? OR username = ?", (user_in.email, user_in.username))
    if existing_user:
        print(f"Registration failed: User already exists")
        raise HTTPException(status_code=400, detail="Username or email already registered")
    
    hashed_pwd = hash_password(user_in.password)
    user_id = await execute_query(
        "INSERT INTO users (username, email, hashed_password) VALUES (?, ?, ?)",
        (user_in.username, user_in.email, hashed_pwd)
    )
    print(f"User created with ID: {user_id}")
    
    user = await fetch_one("SELECT * FROM users WHERE id = ?", (user_id,))
    if not user:
        print(f"Error: Could not retrieve user after creation")
        raise HTTPException(status_code=500, detail="User creation failed")
        
    access_token, jti, expires_at = create_access_token(data={"sub": user["email"]})
    
    await execute_query(
        "INSERT INTO user_sessions (user_id, token_jti, expires_at) VALUES (?, ?, ?)",
        (user_id, jti, expires_at)
    )
    
    print(f"Registration successful for: {user['email']}")
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": user
    }

@auth_router.post("/login", response_model=TokenResponse)
async def login(user_in: UserLogin):
    user = await fetch_one("SELECT * FROM users WHERE email = ?", (user_in.email,))
    if not user or not verify_password(user_in.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    await execute_query("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?", (user["id"],))
    
    access_token, jti, expires_at = create_access_token(data={"sub": user["email"]})
    
    await execute_query(
        "INSERT INTO user_sessions (user_id, token_jti, expires_at) VALUES (?, ?, ?)",
        (user["id"], jti, expires_at)
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": user
    }

@auth_router.post("/logout")
async def logout(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        jti = payload.get("jti")
        await execute_query("UPDATE user_sessions SET is_revoked = 1 WHERE token_jti = ?", (jti,))
    except JWTError:
        pass
    return {"message": "Logged out successfully"}

@auth_router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

@auth_router.put("/update", response_model=UserResponse)
async def update_user(user_in: UserUpdate, current_user: dict = Depends(get_current_user)):
    update_data = []
    params = []
    if user_in.username:
        update_data.append("username = ?")
        params.append(user_in.username)
    if user_in.email:
        update_data.append("email = ?")
        params.append(user_in.email)
    
    if not update_data:
        return current_user
    
    params.append(current_user["id"])
    query = f"UPDATE users SET {', '.join(update_data)} WHERE id = ?"
    await execute_query(query, tuple(params))
    
    updated_user = await fetch_one("SELECT * FROM users WHERE id = ?", (current_user["id"],))
    return updated_user
