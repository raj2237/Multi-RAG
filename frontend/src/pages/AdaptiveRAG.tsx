import RAGLayout from '@/components/rag/RAGLayout'
import { RAG_CONFIGS } from '@/config/ragConfigs'

const config = RAG_CONFIGS.find((r) => r.id === 'adaptive')!

export default function AdaptiveRAG() {
  return <RAGLayout config={config} />
}
