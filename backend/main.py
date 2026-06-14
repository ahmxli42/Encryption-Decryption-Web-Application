import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from backend.database.db import init_db
from backend.auth import auth_router, limiter
from backend.routes.cipher import cipher_router
from backend.routes.history import history_router
from backend.routes.keygen import keygen_router
from backend.routes.ai import ai_router
from backend.middleware.rate_limit import rate_limit_exceeded_handler

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(
    title="Encryption-Decryption API",
    description="Backend for Encryption-Decryption Web Application — Information Security Project",
    version="1.0.0",
    lifespan=lifespan
)

# Rate limiter setup
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)

# CORS
app.add_middleware(CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.add_middleware(GZipMiddleware, minimum_size=1000)

# Include routers
app.include_router(auth_router)
app.include_router(cipher_router)
app.include_router(history_router)
app.include_router(keygen_router)
app.include_router(ai_router)

@app.get("/")
async def root():
    return {"message": "Encryption API running", "docs": "/docs", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "ok", "database": "connected"}

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Log the exception here if needed
    print(f"Global Exception: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "detail": str(exc) if os.getenv("ENVIRONMENT") == "development" else None}
    )
