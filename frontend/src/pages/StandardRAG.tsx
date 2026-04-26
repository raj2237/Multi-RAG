import RAGLayout from '@/components/rag/RAGLayout'
import { RAG_CONFIGS } from '@/config/ragConfigs'

const config = RAG_CONFIGS.find((r) => r.id === 'standard')!

export default function StandardRAG() {
  return <RAGLayout config={config} />
}
