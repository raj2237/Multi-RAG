import RAGLayout from '@/components/rag/RAGLayout'
import { RAG_CONFIGS } from '@/config/ragConfigs'

const config = RAG_CONFIGS.find((r) => r.id === 'memory')!

export default function MemoryRAG() {
  return <RAGLayout config={config} />
}
