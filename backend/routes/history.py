from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from backend.auth import get_current_user
from backend.models.history import HistoryResponse, HistoryUpdate, HistoryStats
from backend.database.db import fetch_all, fetch_one, execute_query
import math

history_router = APIRouter(prefix="/history", tags=["history"])

@history_router.get("/", response_model=dict)
async def get_history(
    page: int = 1,
    per_page: int = 20,
    cipher: Optional[str] = None,
    operation: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    offset = (page - 1) * per_page
    query = "SELECT * FROM encryption_history WHERE user_id = ?"
    params = [current_user["id"]]
    
    if cipher:
        query += " AND cipher_name = ?"
        params.append(cipher)
    if operation:
        query += " AND operation = ?"
        params.append(operation)
        
    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    params.extend([per_page, offset])
    
    items = await fetch_all(query, tuple(params))
    
    count_query = "SELECT COUNT(*) as count FROM encryption_history WHERE user_id = ?"
    count_params = [current_user["id"]]
    if cipher:
        count_query += " AND cipher_name = ?"
        count_params.append(cipher)
    if operation:
        count_query += " AND operation = ?"
        count_params.append(operation)
        
    total_count_res = await fetch_one(count_query, tuple(count_params))
    total_count = total_count_res["count"]
    
    return {
        "items": items,
        "total": total_count,
        "page": page,
        "pages": math.ceil(total_count / per_page)
    }

@history_router.get("/{history_id}", response_model=HistoryResponse)
async def get_history_item(history_id: int, current_user: dict = Depends(get_current_user)):
    item = await fetch_one("SELECT * FROM encryption_history WHERE id = ? AND user_id = ?", (history_id, current_user["id"]))
    if not item:
        raise HTTPException(status_code=404, detail="History item not found")
    return item

@history_router.delete("/{history_id}")
async def delete_history_item(history_id: int, current_user: dict = Depends(get_current_user)):
    item = await fetch_one("SELECT * FROM encryption_history WHERE id = ? AND user_id = ?", (history_id, current_user["id"]))
    if not item:
        raise HTTPException(status_code=404, detail="History item not found")
    
    await execute_query("DELETE FROM encryption_history WHERE id = ?", (history_id,))
    return {"message": "Deleted"}

@history_router.delete("/clear/all")
async def clear_all_history(current_user: dict = Depends(get_current_user)):
    # count first
    count_res = await fetch_one("SELECT COUNT(*) as count FROM encryption_history WHERE user_id = ?", (current_user["id"],))
    count = count_res["count"]
    await execute_query("DELETE FROM encryption_history WHERE user_id = ?", (current_user["id"],))
    return {"message": f"Cleared {count} records"}

@history_router.patch("/{history_id}", response_model=HistoryResponse)
async def update_history_item(history_id: int, update: HistoryUpdate, current_user: dict = Depends(get_current_user)):
    item = await fetch_one("SELECT * FROM encryption_history WHERE id = ? AND user_id = ?", (history_id, current_user["id"]))
    if not item:
        raise HTTPException(status_code=404, detail="History item not found")
    
    fields = []
    params = []
    if update.is_favorite is not None:
        fields.append("is_favorite = ?")
        params.append(1 if update.is_favorite else 0)
    if update.label is not None:
        fields.append("label = ?")
        params.append(update.label)
        
    if not fields:
        return item
        
    params.append(history_id)
    query = f"UPDATE encryption_history SET {', '.join(fields)} WHERE id = ?"
    await execute_query(query, tuple(params))
    
    return await fetch_one("SELECT * FROM encryption_history WHERE id = ?", (history_id,))

@history_router.get("/favorites", response_model=dict)
async def get_favorites(page: int = 1, per_page: int = 20, current_user: dict = Depends(get_current_user)):
    offset = (page - 1) * per_page
    items = await fetch_all(
        "SELECT * FROM encryption_history WHERE user_id = ? AND is_favorite = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?",
        (current_user["id"], per_page, offset)
    )
    total_count_res = await fetch_one("SELECT COUNT(*) as count FROM encryption_history WHERE user_id = ? AND is_favorite = 1", (current_user["id"],))
    total_count = total_count_res["count"]
    
    return {
        "items": items,
        "total": total_count,
        "page": page,
        "pages": math.ceil(total_count / per_page)
    }

@history_router.get("/stats", response_model=HistoryStats)
async def get_stats(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    
    total_ops_res = await fetch_one("SELECT COUNT(*) as count FROM encryption_history WHERE user_id = ?", (user_id,))
    fav_count_res = await fetch_one("SELECT COUNT(*) as count FROM encryption_history WHERE user_id = ? AND is_favorite = 1", (user_id,))
    most_used_res = await fetch_one("SELECT cipher_name, COUNT(*) as count FROM encryption_history WHERE user_id = ? GROUP BY cipher_name ORDER BY count DESC LIMIT 1", (user_id,))
    total_chars_res = await fetch_one("SELECT SUM(input_length) as sum FROM encryption_history WHERE user_id = ?", (user_id,))
    
    ops_by_cipher = await fetch_all("SELECT cipher_name, COUNT(*) as count FROM encryption_history WHERE user_id = ? GROUP BY cipher_name", (user_id,))
    ops_by_type = await fetch_all("SELECT operation, COUNT(*) as count FROM encryption_history WHERE user_id = ? GROUP BY operation", (user_id,))
    
    recent_7_days_res = await fetch_one("SELECT COUNT(*) as count FROM encryption_history WHERE user_id = ? AND created_at >= datetime('now', '-7 days')", (user_id,))
    
    return {
        "total_operations": total_ops_res["count"],
        "favorite_count": fav_count_res["count"],
        "most_used_cipher": most_used_res["cipher_name"] if most_used_res else None,
        "total_chars_encrypted": total_chars_res["sum"] or 0,
        "operations_by_cipher": {row["cipher_name"]: row["count"] for row in ops_by_cipher},
        "operations_by_type": {row["operation"]: row["count"] for row in ops_by_type},
        "recent_7_days": recent_7_days_res["count"]
    }
