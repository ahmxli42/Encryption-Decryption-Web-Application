import aiosqlite
import os
from contextlib import asynccontextmanager

DATABASE_URL = os.path.join(os.path.dirname(__file__), "..", "encryption_app.db")
SCHEMA_FILE = os.path.join(os.path.dirname(__file__), "schema.sql")

@asynccontextmanager
async def get_db():
    db = await aiosqlite.connect(DATABASE_URL)
    db.row_factory = aiosqlite.Row
    try:
        yield db
    finally:
        await db.close()

async def init_db():
    if not os.path.exists(SCHEMA_FILE):
        print(f"Schema file not found at {SCHEMA_FILE}")
        return

    with open(SCHEMA_FILE, 'r') as f:
        schema = f.read()

    async with aiosqlite.connect(DATABASE_URL) as db:
        await db.executescript(schema)
        await db.commit()

async def execute_query(query, params=()):
    async with get_db() as db:
        cursor = await db.execute(query, params)
        await db.commit()
        return cursor.lastrowid

async def fetch_one(query, params=()):
    async with get_db() as db:
        cursor = await db.execute(query, params)
        row = await cursor.fetchone()
        return dict(row) if row else None

async def fetch_all(query, params=()):
    async with get_db() as db:
        cursor = await db.execute(query, params)
        rows = await cursor.fetchall()
        return [dict(row) for row in rows]
