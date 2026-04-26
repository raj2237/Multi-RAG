import json
from typing import AsyncIterator
from langchain_pinecone import PineconeVectorStore
from langchain_groq import ChatGroq


def _build_history_str(chat_history: list[dict], max_turns: int = 6) -> str:
    recent = chat_history[-(max_turns * 2):]
    return "\n".join(f"{m['role'].capitalize()}: {m['content']}" for m in recent)


async def stream_query(
    question: str,
    chat_history: list[dict],
    vectorstore: PineconeVectorStore,
    llm: ChatGroq,
) -> AsyncIterator[str]:
    yield f"data: {json.dumps({'type': 'status', 'content': 'Analyzing conversation context...'})}\n\n"

    # Condense follow-up question using history
    search_query = question
    if chat_history:
        history_str = _build_history_str(chat_history)
        condense_result = await llm.ainvoke([
            ("system", f"Given this conversation history:\n{history_str}\n\nRephrase the follow-up question as a standalone, self-contained question. Return only the rephrased question."),
            ("human", question),
        ])
        search_query = condense_result.content.strip()

    yield f"data: {json.dumps({'type': 'status', 'content': 'Retrieving relevant documents...'})}\n\n"

    docs = vectorstore.similarity_search(search_query, k=4)
    context = "\n\n---\n\n".join(d.page_content for d in docs)
    sources = [
        {"source": d.metadata.get("source", "unknown"), "page": d.metadata.get("page", 1)}
        for d in docs
    ]

    # Build message list with history
    messages: list = [
        ("system", f"You are a helpful assistant. Answer based on context.\n\nContext:\n{context}"),
    ]
    for msg in chat_history[-(6 * 2):]:
        role = "assistant" if msg["role"] == "assistant" else "human"
        messages.append((role, msg["content"]))
    messages.append(("human", question))

    async for chunk in llm.astream(messages):
        if chunk.content:
            yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

    if sources:
        yield f"data: {json.dumps({'type': 'sources', 'content': sources})}\n\n"
    yield f"data: {json.dumps({'type': 'done'})}\n\n"
