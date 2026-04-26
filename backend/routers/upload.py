import uuid
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from services.pdf_processor import process_pdf
from services.pinecone_service import get_vectorstore, build_namespace
from models.schemas import UploadResponse

router = APIRouter(prefix="/api", tags=["upload"])

VALID_RAG_TYPES = {"standard", "conversational", "memory", "corrective", "agentic", "adaptive", "reranking"}


@router.post("/upload", response_model=UploadResponse)
async def upload_pdf(
    file: UploadFile = File(...),
    rag_type: str = Form(...),
    session_id: str = Form(default=""),
):
    if not file.filename or not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    if rag_type not in VALID_RAG_TYPES:
        raise HTTPException(status_code=400, detail=f"Invalid RAG type. Choose from: {VALID_RAG_TYPES}")

    if not session_id:
        session_id = str(uuid.uuid4())

    file_bytes = await file.read()
    if len(file_bytes) > 50 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large. Max 50MB.")

    try:
        docs = await process_pdf(file_bytes, file.filename)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Failed to process PDF: {str(e)}")

    if not docs:
        raise HTTPException(status_code=422, detail="No text content extracted from PDF")

    namespace = build_namespace(rag_type, session_id)

    try:
        vectorstore = get_vectorstore(namespace)
        vectorstore.add_documents(docs)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to store embeddings: {str(e)}")

    return UploadResponse(
        success=True,
        session_id=session_id,
        doc_count=len(docs),
        namespace=namespace,
        message=f"Successfully processed {len(docs)} chunks from '{file.filename}'",
    )
