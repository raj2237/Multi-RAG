from langchain_nomic import NomicEmbeddings
from config import settings

_embeddings = None


def get_embeddings() -> NomicEmbeddings:
    global _embeddings
    if _embeddings is None:
        _embeddings = NomicEmbeddings(
            model=settings.EMBEDDING_MODEL,
            nomic_api_key=settings.NOMIC_API_KEY,
        )
    return _embeddings
