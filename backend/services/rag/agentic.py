import json
from typing import AsyncIterator
from langchain_core.tools import tool
from langchain_core.prompts import ChatPromptTemplate
from langchain_pinecone import PineconeVectorStore
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent

AGENT_SYSTEM = """You are a research assistant with access to a document retrieval tool.
Use the retrieve tool to find relevant information, then provide a comprehensive answer.
Always cite your sources. If the tool returns insufficient info, explain what's missing."""


def build_agent(vectorstore: PineconeVectorStore, llm: ChatGroq):
    @tool
    def retrieve(query: str) -> str:
        """Search the document knowledge base for relevant information about the query."""
        docs = vectorstore.similarity_search(query, k=4)
        if not docs:
            return "No relevant documents found."
        results = []
        for i, doc in enumerate(docs, 1):
            source = doc.metadata.get("source", "unknown")
            page = doc.metadata.get("page", "?")
            results.append(f"[Source {i}: {source}, page {page}]\n{doc.page_content}")
        return "\n\n---\n\n".join(results)

    agent = create_react_agent(llm, [retrieve], state_modifier=AGENT_SYSTEM)
    return agent


async def stream_query(
    question: str,
    vectorstore: PineconeVectorStore,
    llm: ChatGroq,
) -> AsyncIterator[str]:
    yield f"data: {json.dumps({'type': 'status', 'content': 'Agent initializing...'})}\n\n"

    agent = build_agent(vectorstore, llm)
    sources_sent = False

    async for event in agent.astream_events(
        {"messages": [("human", question)]},
        version="v1",
    ):
        event_type = event.get("event", "")
        name = event.get("name", "")

        if event_type == "on_tool_start":
            tool_input = event.get("data", {}).get("input", {})
            query = tool_input.get("query", "") if isinstance(tool_input, dict) else str(tool_input)
            yield f"data: {json.dumps({'type': 'tool_call', 'content': f'Searching: \"{query}\"'})}\n\n"

        elif event_type == "on_tool_end":
            yield f"data: {json.dumps({'type': 'status', 'content': 'Processing retrieved documents...'})}\n\n"

        elif event_type == "on_chat_model_stream":
            chunk = event.get("data", {}).get("chunk")
            if chunk and hasattr(chunk, "content") and chunk.content:
                yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

    yield f"data: {json.dumps({'type': 'done'})}\n\n"
