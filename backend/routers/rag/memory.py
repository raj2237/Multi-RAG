from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from models.schemas import MemoryQueryRequest
from services.pinecone_service import get_vectorstore, build_namespace
from services.llm import get_llm
from services.rag import memory_rag as memory_service

router = APIRouter(prefix="/api/rag/memory", tags=["memory-rag"])


@router.post("/query")
async def query(request: MemoryQueryRequest):
    namespace = build_namespace("memory", request.session_id)
    try:
        vectorstore = get_vectorstore(namespace)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    llm = get_llm(streaming=True)

    return StreamingResponse(
        memory_service.stream_query(request.question, request.session_id, vectorstore, llm),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.delete("/clear/{session_id}")
async def clear_memory(session_id: str):
    memory_service.clear_session_memory(session_id)
    return {"success": True, "message": f"Memory cleared for session {session_id}"}
