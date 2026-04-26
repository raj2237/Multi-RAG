from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from models.schemas import ConversationalQueryRequest
from services.pinecone_service import get_vectorstore, build_namespace
from services.llm import get_llm
from services.rag import conversational as conv_service

router = APIRouter(prefix="/api/rag/conversational", tags=["conversational-rag"])


@router.post("/query")
async def query(request: ConversationalQueryRequest):
    namespace = build_namespace("conversational", request.session_id)
    try:
        vectorstore = get_vectorstore(namespace)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    llm = get_llm(streaming=True)

    return StreamingResponse(
        conv_service.stream_query(request.question, request.chat_history, vectorstore, llm),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
