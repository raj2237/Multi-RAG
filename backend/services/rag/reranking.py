import json
import asyncio
from typing import AsyncIterator
from langchain_pinecone import PineconeVectorStore
from langchain_groq import ChatGroq


async def _score_doc(question: str, doc_content: str, llm: ChatGroq) -> float:
    result = await llm.ainvoke([
        ("system", "Rate how relevant this document is to the question. Respond with ONLY a number between 1 and 10. Nothing else."),
        ("human", f"Question: {question}\n\nDocument excerpt:\n{doc_content[:600]}"),
    ])
    try:
        return float(result.content.strip().split()[0])
    except (ValueError, IndexError):
        return 5.0


async def rerank_documents(question: str, docs: list, llm: ChatGroq, top_k: int = 4) -> list:
    scores = await asyncio.gather(*[
        _score_doc(question, doc.page_content, llm) for doc in docs
    ])
    ranked = sorted(zip(docs, scores), key=lambda x: x[1], reverse=True)
    return [doc for doc, _ in ranked[:top_k]]


async def stream_query(
    question: str,
    vectorstore: PineconeVectorStore,
    llm: ChatGroq,
) -> AsyncIterator[str]:
    yield f"data: {json.dumps({'type': 'status', 'content': 'Retrieving candidate documents (top-10)...'})}\n\n"

    candidate_docs = vectorstore.similarity_search(question, k=10)

    yield f"data: {json.dumps({'type': 'status', 'content': f'LLM re-ranking {len(candidate_docs)} documents...'})}\n\n"

    reranked_docs = await rerank_documents(question, candidate_docs, llm, top_k=4)

    yield f"data: {json.dumps({'type': 'rerank_info', 'content': {'before': len(candidate_docs), 'after': len(reranked_docs)}})}\n\n"
    yield f"data: {json.dumps({'type': 'status', 'content': f'Generating from top-{len(reranked_docs)} re-ranked documents...'})}\n\n"

    context = "\n\n---\n\n".join(d.page_content for d in reranked_docs)

    async for chunk in llm.astream([
        ("system", f"Answer based on these carefully re-ranked documents:\n\n{context}"),
        ("human", question),
    ]):
        if chunk.content:
            yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

    sources = [
        {"source": d.metadata.get("source", "unknown"), "page": d.metadata.get("page", 1)}
        for d in reranked_docs
    ]
    if sources:
        yield f"data: {json.dumps({'type': 'sources', 'content': sources})}\n\n"

    yield f"data: {json.dumps({'type': 'done'})}\n\n"
