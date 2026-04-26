import json
from typing import AsyncIterator
from langchain_pinecone import PineconeVectorStore
from langchain_groq import ChatGroq

MEMORY_STORE: dict[str, dict] = {}


def get_session_memory(session_id: str) -> dict:
    if session_id not in MEMORY_STORE:
        MEMORY_STORE[session_id] = {"history": [], "summary": ""}
    return MEMORY_STORE[session_id]


def update_session_memory(session_id: str, human: str, ai: str) -> None:
    store = get_session_memory(session_id)
    store["history"].append({"role": "user", "content": human})
    store["history"].append({"role": "assistant", "content": ai})
    if len(store["history"]) > 20:
        MEMORY_STORE[session_id]["history"] = store["history"][-20:]


async def maybe_summarize(session_id: str, llm: ChatGroq) -> None:
    store = get_session_memory(session_id)
    if len(store["history"]) > 12:
        old = store["history"][:8]
        old_text = "\n".join(f"{m['role']}: {m['content']}" for m in old)
        result = await llm.ainvoke([
            ("system", "Summarize this conversation in 2-3 sentences, preserving key facts."),
            ("human", old_text),
        ])
        MEMORY_STORE[session_id]["summary"] = result.content
        MEMORY_STORE[session_id]["history"] = store["history"][8:]


def clear_session_memory(session_id: str) -> None:
    MEMORY_STORE.pop(session_id, None)


async def stream_query(
    question: str,
    session_id: str,
    vectorstore: PineconeVectorStore,
    llm: ChatGroq,
) -> AsyncIterator[str]:
    yield f"data: {json.dumps({'type': 'status', 'content': 'Accessing memory and retrieving context...'})}\n\n"

    await maybe_summarize(session_id, llm)
    store = get_session_memory(session_id)

    # Condense question using history if present
    search_query = question
    if store["history"]:
        history_str = "\n".join(f"{m['role']}: {m['content']}" for m in store["history"][-8:])
        result = await llm.ainvoke([
            ("system", f"Given conversation history:\n{history_str}\n\nRephrase the follow-up as a standalone question. Return only the question."),
            ("human", question),
        ])
        search_query = result.content.strip()

    docs = vectorstore.similarity_search(search_query, k=4)
    context = "\n\n---\n\n".join(d.page_content for d in docs)
    sources = [
        {"source": d.metadata.get("source", "unknown"), "page": d.metadata.get("page", 1)}
        for d in docs
    ]

    # Build system prompt with memory summary
    system_parts = ["You are a helpful assistant with memory of past conversations."]
    if store["summary"]:
        system_parts.append(f"\nPrevious conversation summary:\n{store['summary']}")
    system_parts.append(f"\nAnswer based on context and conversation memory.\n\nContext:\n{context}")
    system_prompt = "\n".join(system_parts)

    messages: list = [("system", system_prompt)]
    for msg in store["history"][-8:]:
        role = "assistant" if msg["role"] == "assistant" else "human"
        messages.append((role, msg["content"]))
    messages.append(("human", question))

    full_answer = ""
    async for chunk in llm.astream(messages):
        if chunk.content:
            full_answer += chunk.content
            yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

    update_session_memory(session_id, question, full_answer)

    if sources:
        yield f"data: {json.dumps({'type': 'sources', 'content': sources})}\n\n"

    memory_info = {
        "turns": len(store["history"]) // 2 + 1,
        "has_summary": bool(store["summary"]),
    }
    yield f"data: {json.dumps({'type': 'memory_info', 'content': memory_info})}\n\n"
    yield f"data: {json.dumps({'type': 'done'})}\n\n"
