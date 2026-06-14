from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict

class HistoryResponse(BaseModel):
    id: int
    cipher_name: str
    operation: str
    input_text: str
    output_text: str
    key_used: Optional[str]
    input_length: int
    output_length: int
    execution_time_ms: float
    created_at: datetime
    is_favorite: bool
    label: Optional[str]

    class Config:
        from_attributes = True

class HistoryFilter(BaseModel):
    cipher: Optional[str] = None
    operation: Optional[str] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None

class HistoryUpdate(BaseModel):
    is_favorite: Optional[bool] = None
    label: Optional[str] = None

class HistoryStats(BaseModel):
    total_operations: int
    favorite_count: int
    most_used_cipher: Optional[str]
    total_chars_encrypted: int
    operations_by_cipher: Dict[str, int]
    operations_by_type: Dict[str, int]
    recent_7_days: int
