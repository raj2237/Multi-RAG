import RAGLayout from '@/components/rag/RAGLayout'
import { RAG_CONFIGS } from '@/config/ragConfigs'

const config = RAG_CONFIGS.find((r) => r.id === 'conversational')!

export default function ConversationalRAG() {
  return <RAGLayout config={config} />
}
