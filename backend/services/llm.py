from langchain_groq import ChatGroq
from config import settings


def get_llm(streaming: bool = True) -> ChatGroq:
    return ChatGroq(
        groq_api_key=settings.GROQ_API_KEY,
        model_name=settings.GROQ_MODEL,
        streaming=streaming,
        temperature=0.1,
    )


def get_tool_llm(streaming: bool = False) -> ChatGroq:
    return ChatGroq(
        groq_api_key=settings.GROQ_API_KEY,
        model_name=settings.GROQ_TOOL_MODEL,
        streaming=streaming,
        temperature=0,
    )
