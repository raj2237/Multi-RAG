import RAGLayout from '@/components/rag/RAGLayout'
import { RAG_CONFIGS } from '@/config/ragConfigs'

const config = RAG_CONFIGS.find((r) => r.id === 'reranking')!

export default function RerankingRAG() {
  return <RAGLayout config={config} />
}
