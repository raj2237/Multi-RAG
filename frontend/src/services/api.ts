import type { UploadResponse, RagType, Source } from '@/types'

const BASE_URL = (import.meta.env.VITE_API_URL ?? '') + '/api'

export interface StreamEvent {
  type: 'token' | 'status' | 'sources' | 'done' | 'tool_call' | 'strategy' | 'memory_info' | 'rerank_info'
  content?: string | Source[] | Record<string, unknown>
}

export async function uploadPDF(
  file: File,
  ragType: RagType,
  sessionId: string,
): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('rag_type', ragType)
  formData.append('session_id', sessionId)

  const response = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Upload failed' }))
    throw new Error(err.detail || 'Upload failed')
  }

  return response.json()
}

export async function* streamQuery(
  ragType: RagType,
  question: string,
  sessionId: string,
  chatHistory?: Array<{ role: string; content: string }>,
): AsyncGenerator<StreamEvent> {
  const body: Record<string, unknown> = { question, session_id: sessionId }
  if (chatHistory !== undefined) {
    body.chat_history = chatHistory
  }

  const response = await fetch(`${BASE_URL}/rag/${ragType}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Query failed' }))
    throw new Error(err.detail || 'Query failed')
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')

  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6).trim()
        if (data === '[DONE]') return
        try {
          const event = JSON.parse(data) as StreamEvent
          yield event
        } catch {
          // ignore malformed events
        }
      }
    }
  }
}

export async function clearMemory(sessionId: string): Promise<void> {
  await fetch(`${BASE_URL}/rag/memory/clear/${sessionId}`, { method: 'DELETE' })
}
