from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from models.schemas import QueryRequest
from services.pinecone_service import get_vectorstore, build_namespace
from services.llm import get_llm
from services.rag import reranking as reranking_service

router = APIRouter(prefix="/api/rag/reranking", tags=["reranking-rag"])


@router.post("/query")
async def query(request: QueryRequest):
    namespace = build_namespace("reranking", request.session_id)
    try:
        vectorstore = get_vectorstore(namespace)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    llm = get_llm(streaming=True)

    return StreamingResponse(
        reranking_service.stream_query(request.question, vectorstore, llm),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
