import json
from typing import AsyncIterator
from langchain_pinecone import PineconeVectorStore
from langchain_groq import ChatGroq


async def stream_query(
    question: str,
    vectorstore: PineconeVectorStore,
    llm: ChatGroq,
) -> AsyncIterator[str]:
    yield f"data: {json.dumps({'type': 'status', 'content': 'Retrieving relevant documents...'})}\n\n"

    docs = vectorstore.similarity_search(question, k=4)
    context = "\n\n---\n\n".join(d.page_content for d in docs)
    sources = [
        {"source": d.metadata.get("source", "unknown"), "page": d.metadata.get("page", 1)}
        for d in docs
    ]

    messages = [
        ("system", f"You are a helpful assistant. Answer the question based on the provided context.\nIf the context doesn't contain enough information, say so clearly.\n\nContext:\n{context}"),
        ("human", question),
    ]

    async for chunk in llm.astream(messages):
        if chunk.content:
            yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

    if sources:
        yield f"data: {json.dumps({'type': 'sources', 'content': sources})}\n\n"
    yield f"data: {json.dumps({'type': 'done'})}\n\n"
