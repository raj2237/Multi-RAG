import RAGLayout from '@/components/rag/RAGLayout'
import { RAG_CONFIGS } from '@/config/ragConfigs'

const config = RAG_CONFIGS.find((r) => r.id === 'agentic')!

export default function AgenticRAG() {
  return <RAGLayout config={config} />
}
