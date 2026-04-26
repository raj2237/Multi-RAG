import json
from typing import AsyncIterator, Literal
from pydantic import BaseModel
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_pinecone import PineconeVectorStore
from langchain_groq import ChatGroq


class RouteDecision(BaseModel):
    strategy: Literal["simple", "complex", "no_retrieval"]
    reasoning: str


ROUTER_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """Classify the question into one of three retrieval strategies:
- "simple": Factual question answerable with direct document lookup
- "complex": Multi-part or analytical question needing synthesis across topics
- "no_retrieval": General knowledge question that doesn't need document retrieval"""),
    ("human", "{question}"),
])

DECOMPOSE_PROMPT = ChatPromptTemplate.from_messages([
    ("system", "Break this complex question into 2-3 focused sub-questions. Return as a numbered list, one per line."),
    ("human", "{question}"),
])


async def stream_query(
    question: str,
    vectorstore: PineconeVectorStore,
    llm: ChatGroq,
) -> AsyncIterator[str]:
    yield f"data: {json.dumps({'type': 'status', 'content': 'Analyzing query complexity...'})}\n\n"

    # Route query
    try:
        router = ROUTER_PROMPT | llm.with_structured_output(RouteDecision)
        decision = router.invoke({"question": question})
        strategy = decision.strategy
    except Exception:
        strategy = "simple"

    strategy_label = strategy.replace("_", " ").title()
    yield f"data: {json.dumps({'type': 'strategy', 'content': strategy})}\n\n"
    yield f"data: {json.dumps({'type': 'status', 'content': 'Strategy: ' + strategy_label})}\n\n"

    if strategy == "no_retrieval":
        async for chunk in llm.astream([
            ("system", "You are a knowledgeable assistant. Answer directly from your knowledge."),
            ("human", question),
        ]):
            if chunk.content:
                yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

    elif strategy == "simple":
        yield f"data: {json.dumps({'type': 'status', 'content': 'Retrieving relevant documents...'})}\n\n"
        docs = vectorstore.similarity_search(question, k=4)
        context = "\n\n---\n\n".join(d.page_content for d in docs)
        sources = [
            {"source": d.metadata.get("source", "unknown"), "page": d.metadata.get("page", 1)}
            for d in docs
        ]

        async for chunk in llm.astream([
            ("system", f"Answer based on context:\n\n{context}"),
            ("human", question),
        ]):
            if chunk.content:
                yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

        if sources:
            yield f"data: {json.dumps({'type': 'sources', 'content': sources})}\n\n"

    elif strategy == "complex":
        yield f"data: {json.dumps({'type': 'status', 'content': 'Decomposing complex question...'})}\n\n"
        decomposer = DECOMPOSE_PROMPT | llm | StrOutputParser()
        sub_text = decomposer.invoke({"question": question})
        lines = [l.strip() for l in sub_text.split("\n") if l.strip() and l[0].isdigit()]
        sub_questions = [l.lstrip("0123456789.). ").strip() for l in lines][:3]
        if not sub_questions:
            sub_questions = [question]

        all_docs = []
        for i, sub_q in enumerate(sub_questions, 1):
            yield f"data: {json.dumps({'type': 'status', 'content': f'Retrieving for sub-question {i}/{len(sub_questions)}...'})}\n\n"
            docs = vectorstore.similarity_search(sub_q, k=3)
            all_docs.extend(docs)

        unique_docs = list({d.page_content: d for d in all_docs}.values())[:8]
        context = "\n\n---\n\n".join(d.page_content for d in unique_docs)
        sources = [
            {"source": d.metadata.get("source", "unknown"), "page": d.metadata.get("page", 1)}
            for d in unique_docs
        ]

        yield f"data: {json.dumps({'type': 'status', 'content': 'Synthesizing comprehensive answer...'})}\n\n"
        async for chunk in llm.astream([
            ("system", f"Synthesize a comprehensive answer from these contexts:\n\n{context}"),
            ("human", question),
        ]):
            if chunk.content:
                yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

        if sources:
            yield f"data: {json.dumps({'type': 'sources', 'content': sources})}\n\n"

    yield f"data: {json.dumps({'type': 'done'})}\n\n"
