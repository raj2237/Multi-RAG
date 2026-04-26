from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    GROQ_API_KEY: str
    PINECONE_API_KEY: str
    PINECONE_INDEX_NAME: str = "multi-rag"
    GROQ_MODEL: str = "llama-3.1-70b-versatile"
    GROQ_TOOL_MODEL: str = "llama3-groq-70b-8192-tool-use-preview"
    NOMIC_API_KEY: str
    EMBEDDING_MODEL: str = "nomic-embed-text-v1.5"
    EMBEDDING_DIMENSION: int = 768

    class Config:
        env_file = ".env"


settings = Settings()
