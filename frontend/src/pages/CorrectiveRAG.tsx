import RAGLayout from '@/components/rag/RAGLayout'
import { RAG_CONFIGS } from '@/config/ragConfigs'

const config = RAG_CONFIGS.find((r) => r.id === 'corrective')!

export default function CorrectiveRAG() {
  return <RAGLayout config={config} />
}
