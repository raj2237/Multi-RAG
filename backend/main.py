from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.upload import router as upload_router
from routers.rag.standard import router as standard_router
from routers.rag.conversational import router as conversational_router
from routers.rag.memory import router as memory_router
from routers.rag.corrective import router as corrective_router
from routers.rag.agentic import router as agentic_router
from routers.rag.adaptive import router as adaptive_router
from routers.rag.reranking import router as reranking_router

app = FastAPI(
    title="Multi-RAG API",
    description="7 RAG architectures in one platform",
    version="1.0.0",
)

import os

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
    *[o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()],
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(standard_router)
app.include_router(conversational_router)
app.include_router(memory_router)
app.include_router(corrective_router)
app.include_router(agentic_router)
app.include_router(adaptive_router)
app.include_router(reranking_router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "Multi-RAG API"}
