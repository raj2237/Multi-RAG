import time
from pinecone import Pinecone, ServerlessSpec
from langchain_pinecone import PineconeVectorStore
from config import settings
from services.embeddings import get_embeddings

_pinecone_client: Pinecone | None = None


def get_pinecone_client() -> Pinecone:
    global _pinecone_client
    if _pinecone_client is None:
        _pinecone_client = Pinecone(api_key=settings.PINECONE_API_KEY)
        existing = [idx.name for idx in _pinecone_client.list_indexes()]
        if settings.PINECONE_INDEX_NAME not in existing:
            _pinecone_client.create_index(
                name=settings.PINECONE_INDEX_NAME,
                dimension=settings.EMBEDDING_DIMENSION,
                metric="cosine",
                spec=ServerlessSpec(cloud="aws", region="us-east-1"),
            )
            while not _pinecone_client.describe_index(settings.PINECONE_INDEX_NAME).status["ready"]:
                time.sleep(1)
    return _pinecone_client


def get_vectorstore(namespace: str) -> PineconeVectorStore:
    pc = get_pinecone_client()
    index = pc.Index(settings.PINECONE_INDEX_NAME)
    return PineconeVectorStore(
        index=index,
        embedding=get_embeddings(),
        namespace=namespace,
    )


def build_namespace(rag_type: str, session_id: str) -> str:
    return f"{rag_type}_{session_id}"
