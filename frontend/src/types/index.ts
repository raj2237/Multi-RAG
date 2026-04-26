export type RagType =
  | 'standard'
  | 'conversational'
  | 'memory'
  | 'corrective'
  | 'agentic'
  | 'adaptive'
  | 'reranking'

export type MessageRole = 'user' | 'assistant'

export type MessageEventType =
  | 'token'
  | 'status'
  | 'sources'
  | 'done'
  | 'tool_call'
  | 'strategy'
  | 'memory_info'
  | 'rerank_info'

export interface Source {
  source: string
  page: number
}

export interface Message {
  id: string
  role: MessageRole
  content: string
  sources?: Source[]
  statusLog?: string[]
  toolCalls?: string[]
  strategy?: string
  memoryInfo?: { turns: number; has_summary: boolean }
  rerankInfo?: { before: number; after: number }
  isStreaming?: boolean
  timestamp: Date
}

export interface UploadResponse {
  success: boolean
  session_id: string
  doc_count: number
  namespace: string
  message: string
}

export interface RagConfig {
  id: RagType
  title: string
  shortTitle: string
  description: string
  longDescription: string
  features: string[]
  color: string
  gradient: string
  borderColor: string
  bgGlow: string
  icon: string
  path: string
}
