import json
from typing import AsyncIterator, TypedDict
from pydantic import BaseModel
from typing import Literal
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_pinecone import PineconeVectorStore
from langchain_groq import ChatGroq
from langchain_core.documents import Document
from langgraph.graph import StateGraph, END, START


class GradeDoc(BaseModel):
    binary_score: Literal["yes", "no"]


class CRAGState(TypedDict):
    question: str
    documents: list[Document]
    generation: str
    retries: int
    status_log: list[str]


GRADER_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """Assess if the document is relevant to the question.
Score 'yes' if clearly relevant, 'no' otherwise. Be strict."""),
    ("human", "Document:\n{document}\n\nQuestion: {question}"),
])

REWRITE_PROMPT = ChatPromptTemplate.from_messages([
    ("system", "Rewrite the question to improve retrieval. Make it more specific."),
    ("human", "Original question: {question}"),
])

GENERATE_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """Answer based on the provided context. Be thorough.

Context:
{context}"""),
    ("human", "{question}"),
])


def build_crag_graph(vectorstore: PineconeVectorStore, llm: ChatGroq):
    grader = GRADER_PROMPT | llm.with_structured_output(GradeDoc)
    rewriter = REWRITE_PROMPT | llm | StrOutputParser()
    generator = GENERATE_PROMPT | llm | StrOutputParser()

    def retrieve(state: CRAGState) -> dict:
        docs = vectorstore.similarity_search(state["question"], k=5)
        return {"documents": docs, "status_log": state.get("status_log", []) + [f"Retrieved {len(docs)} documents"]}

    def grade_documents(state: CRAGState) -> dict:
        relevant = []
        for doc in state["documents"]:
            result = grader.invoke({"document": doc.page_content[:500], "question": state["question"]})
            if result.binary_score == "yes":
                relevant.append(doc)
        log = state.get("status_log", []) + [f"Graded documents: {len(relevant)}/{len(state['documents'])} relevant"]
        return {"documents": relevant, "status_log": log}

    def decide_to_generate(state: CRAGState) -> str:
        if len(state["documents"]) == 0 and state.get("retries", 0) < 2:
            return "transform_query"
        return "generate"

    def transform_query(state: CRAGState) -> dict:
        new_q = rewriter.invoke({"question": state["question"]})
        retries = state.get("retries", 0) + 1
        log = state.get("status_log", []) + [f"Query rewritten (attempt {retries})"]
        return {"question": new_q, "retries": retries, "status_log": log}

    def generate(state: CRAGState) -> dict:
        context = "\n\n".join([d.page_content for d in state["documents"]])
        if not context:
            context = "No relevant documents found. Answering from general knowledge."
        answer = generator.invoke({"context": context, "question": state["question"]})
        log = state.get("status_log", []) + ["Generated final answer"]
        return {"generation": answer, "status_log": log}

    workflow = StateGraph(CRAGState)
    workflow.add_node("retrieve", retrieve)
    workflow.add_node("grade_documents", grade_documents)
    workflow.add_node("transform_query", transform_query)
    workflow.add_node("generate", generate)

    workflow.add_edge(START, "retrieve")
    workflow.add_edge("retrieve", "grade_documents")
    workflow.add_conditional_edges(
        "grade_documents",
        decide_to_generate,
        {"transform_query": "transform_query", "generate": "generate"},
    )
    workflow.add_edge("transform_query", "retrieve")
    workflow.add_edge("generate", END)

    return workflow.compile()


async def stream_query(
    question: str,
    vectorstore: PineconeVectorStore,
    llm: ChatGroq,
) -> AsyncIterator[str]:
    yield f"data: {json.dumps({'type': 'status', 'content': 'Initializing Corrective RAG pipeline...'})}\n\n"

    graph = build_crag_graph(vectorstore, llm)
    final_state = None

    async for state in graph.astream(
        {"question": question, "documents": [], "generation": "", "retries": 0, "status_log": []}
    ):
        for node_name, node_output in state.items():
            if "status_log" in node_output:
                logs = node_output["status_log"]
                if logs:
                    yield f"data: {json.dumps({'type': 'status', 'content': logs[-1]})}\n\n"
            final_state = node_output

    if final_state and "generation" in final_state:
        answer = final_state["generation"]
        words = answer.split()
        for i, word in enumerate(words):
            token = word if i == len(words) - 1 else word + " "
            yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"

        docs = final_state.get("documents", [])
        if docs:
            sources = [
                {"source": d.metadata.get("source", "unknown"), "page": d.metadata.get("page", 1)}
                for d in docs
            ]
            yield f"data: {json.dumps({'type': 'sources', 'content': sources})}\n\n"

    yield f"data: {json.dumps({'type': 'done'})}\n\n"
