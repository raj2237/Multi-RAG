from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from models.schemas import QueryRequest
from services.pinecone_service import get_vectorstore, build_namespace
from services.llm import get_tool_llm
from services.rag import agentic as agentic_service

router = APIRouter(prefix="/api/rag/agentic", tags=["agentic-rag"])


@router.post("/query")
async def query(request: QueryRequest):
    namespace = build_namespace("agentic", request.session_id)
    try:
        vectorstore = get_vectorstore(namespace)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    llm = get_tool_llm(streaming=True)

    return StreamingResponse(
        agentic_service.stream_query(request.question, vectorstore, llm),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
