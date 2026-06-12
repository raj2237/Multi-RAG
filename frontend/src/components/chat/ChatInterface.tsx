import { useState, useRef, useEffect, useCallback } from 'react'
import { Trash2 } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import { streamQuery } from '@/services/api'
import type { Message, RagType, Source } from '@/types'
import { cn } from '@/lib/utils'

interface ChatInterfaceProps {
  ragType: RagType
  sessionId: string
  isDocumentLoaded: boolean
  accentColor: string
  borderColor: string
  sendHistory?: boolean
}

export default function ChatInterface({
  ragType,
  sessionId,
  isDocumentLoaded,
  accentColor,
  borderColor,
  sendHistory = false,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const abortRef = useRef<boolean>(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(
    async (question: string) => {
      if (isStreaming) return

      const userMsg: Message = {
        id: uuidv4(),
        role: 'user',
        content: question,
        timestamp: new Date(),
      }

      const aiMsgId = uuidv4()
      const aiMsg: Message = {
        id: aiMsgId,
        role: 'assistant',
        content: '',
        isStreaming: true,
        statusLog: [],
        toolCalls: [],
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMsg, aiMsg])
      setIsStreaming(true)
      abortRef.current = false

      const chatHistory = sendHistory
        ? messages.map((m) => ({ role: m.role, content: m.content }))
        : undefined

      try {
        const stream = streamQuery(ragType, question, sessionId, chatHistory)

        for await (const event of stream) {
          if (abortRef.current) break

          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== aiMsgId) return m

              if (event.type === 'token') return { ...m, content: m.content + (event.content as string) }
              if (event.type === 'status') return { ...m, statusLog: [...(m.statusLog || []), event.content as string] }
              if (event.type === 'tool_call') return { ...m, toolCalls: [...(m.toolCalls || []), event.content as string] }
              if (event.type === 'sources') return { ...m, sources: event.content as Source[] }
              if (event.type === 'strategy') return { ...m, strategy: event.content as string }
              if (event.type === 'memory_info') return { ...m, memoryInfo: event.content as Message['memoryInfo'] }
              if (event.type === 'rerank_info') return { ...m, rerankInfo: event.content as Message['rerankInfo'] }
              if (event.type === 'done') return { ...m, isStreaming: false }
              return m
            }),
          )
        }
      } catch (err) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? { ...m, content: `Error: ${err instanceof Error ? err.message : 'Something went wrong'}`, isStreaming: false }
              : m,
          ),
        )
      } finally {
        setMessages((prev) => prev.map((m) => (m.id === aiMsgId ? { ...m, isStreaming: false } : m)))
        setIsStreaming(false)
      }
    },
    [isStreaming, messages, ragType, sessionId, sendHistory],
  )

  return (
    <div className="flex flex-col h-full">

      {/* Toolbar */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-white/[0.07]">
        <span className="text-[11px] text-white/25 font-medium uppercase tracking-[0.12em]">
          Conversation
        </span>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-white/25 hover:text-white/55 hover:bg-white/5"
            onClick={() => setMessages([])}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-5 py-5">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[280px] text-center gap-3">
            <div className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center text-base border',
              isDocumentLoaded
                ? cn('border-current/20 bg-current/[0.05]', accentColor)
                : 'border-white/[0.07] bg-white/[0.02]',
            )}>
              {isDocumentLoaded ? '↩' : '↑'}
            </div>
            <div>
              <p className="text-sm font-medium text-white/40 mb-1">
                {isDocumentLoaded ? 'Document indexed' : 'No document loaded'}
              </p>
              <p className="text-xs text-white/22 max-w-[200px] leading-relaxed">
                {isDocumentLoaded
                  ? 'Ask anything about your document'
                  : 'Upload a PDF in the left panel to begin'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                accentColor={accentColor}
                borderColor={borderColor}
              />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </ScrollArea>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        isStreaming={isStreaming}
        onStop={() => { abortRef.current = true }}
        disabled={!isDocumentLoaded}
        accentColor={accentColor}
      />

    </div>
  )
}
