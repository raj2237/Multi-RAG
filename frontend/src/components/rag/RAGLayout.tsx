import { useState } from 'react'
import { useMemo } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import FileUpload from '@/components/upload/FileUpload'
import ChatInterface from '@/components/chat/ChatInterface'
import type { RagConfig } from '@/types'

interface RAGLayoutProps {
  config: RagConfig
}

export default function RAGLayout({ config }: RAGLayoutProps) {
  const [docCount, setDocCount] = useState(0)
  const sessionId = useMemo(() => {
    const key = `session_${config.id}`
    const existing = sessionStorage.getItem(key)
    if (existing) return existing
    const id = crypto.randomUUID()
    sessionStorage.setItem(key, id)
    return id
  }, [config.id])

  const isDocLoaded = docCount > 0

  return (
    <div className="min-h-screen pt-14 flex flex-col lg:flex-row">
      {/* Left Panel */}
      <aside className="w-full lg:w-80 xl:w-96 shrink-0 border-b lg:border-b-0 lg:border-r border-white/5 flex flex-col">
        {/* RAG Header */}
        <div className={cn('p-5 border-b border-white/5 bg-gradient-to-br', config.gradient)}>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">{config.icon}</span>
            <div>
              <h1 className={cn('text-lg font-bold', config.color)}>{config.title}</h1>
              <Badge variant="outline" className={cn('text-xs mt-0.5', config.borderColor, config.color)}>
                RAG Architecture
              </Badge>
            </div>
          </div>
          <p className="text-sm text-white/60 leading-relaxed">{config.longDescription}</p>
        </div>

        {/* Features */}
        <div className="p-4 border-b border-white/5">
          <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">Key Features</p>
          <ul className="space-y-2">
            {config.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-white/60">
                <CheckCircle2 className={cn('w-3.5 h-3.5 shrink-0', config.color)} />
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Upload */}
        <div className="p-4 border-b border-white/5">
          <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">
            Knowledge Base
          </p>
          <FileUpload
            ragType={config.id}
            sessionId={sessionId}
            onUploadSuccess={(count) => setDocCount((prev) => prev + count)}
            accentColor={config.color}
            borderColor={config.borderColor}
          />
          {isDocLoaded && (
            <div className={cn('mt-2 flex items-center gap-1.5 text-xs', config.color)}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              {docCount} chunks indexed
            </div>
          )}
        </div>

        {/* Session info */}
        <div className="p-4 mt-auto">
          <p className="text-xs text-white/20">
            Session: <span className="font-mono">{sessionId.slice(0, 8)}...</span>
          </p>
        </div>
      </aside>

      {/* Right Panel — Chat */}
      <main className="flex-1 flex flex-col min-h-0 h-[calc(100vh-3.5rem)]">
        <ChatInterface
          ragType={config.id}
          sessionId={sessionId}
          isDocumentLoaded={isDocLoaded}
          accentColor={config.color}
          borderColor={config.borderColor}
          sendHistory={config.id === 'conversational' || config.id === 'memory'}
        />
      </main>
    </div>
  )
}
