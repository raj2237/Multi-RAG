# Multi-RAG Systems

7 RAG architectures in one platform. Backend: FastAPI. Frontend: React + Tailwind + Shadcn. LLM: Groq. Vectors: Pinecone.

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Fill in GROQ_API_KEY and PINECONE_API_KEY in .env

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GROQ_API_KEY` | From console.groq.com |
| `PINECONE_API_KEY` | From app.pinecone.io |
| `PINECONE_INDEX_NAME` | Index name (auto-created) |
| `GROQ_MODEL` | Default: `llama-3.1-70b-versatile` |
| `GROQ_TOOL_MODEL` | Default: `llama3-groq-70b-8192-tool-use-preview` |

## RAG Systems

| System | Description |
|--------|-------------|
| Standard RAG | Basic retrieve → generate |
| Conversational RAG | Chat history + question condensation |
| RAG with Memory | Server-side persistent memory + summarization |
| Corrective RAG | Relevance grading + query rewriting loop |
| Agentic RAG | ReAct agent with retrieval tool |
| Adaptive RAG | Auto-routes to simple/complex/direct strategy |
| Re-ranking RAG | Cross-encoder re-ranking for precision |
