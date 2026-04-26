from pydantic import BaseModel
from typing import Optional


class UploadResponse(BaseModel):
    success: bool
    session_id: str
    doc_count: int
    namespace: str
    message: str


class QueryRequest(BaseModel):
    question: str
    session_id: str


class ConversationalQueryRequest(BaseModel):
    question: str
    session_id: str
    chat_history: list[dict] = []


class MemoryQueryRequest(BaseModel):
    question: str
    session_id: str


class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
