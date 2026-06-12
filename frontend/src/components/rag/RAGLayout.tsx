import { useState, useMemo } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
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
    <div className="min-h-screen pt-12 flex flex-col lg:flex-row">

      {/* Left Panel */}
      <aside className="w-full lg:w-72 xl:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.07] flex flex-col">

        {/* RAG Header */}
        <div className="p-5 border-b border-white/[0.07]">
          <div className="flex items-center justify-between mb-4">
            <span className={cn(
              'text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded border border-current/20 bg-current/[0.06]',
              config.color,
            )}>
              {config.icon}
            </span>
            <span className="text-[11px] text-white/20 font-medium uppercase tracking-[0.12em]">
              RAG Architecture
            </span>
          </div>
          <h1 className="text-base font-semibold text-white/85 mb-2.5">{config.title}</h1>
          <p className="text-xs text-white/38 leading-relaxed">{config.longDescription}</p>
        </div>

        {/* Features */}
        <div className="p-5 border-b border-white/[0.07]">
          <p className="text-[11px] font-medium text-white/20 uppercase tracking-[0.12em] mb-3">
            Features
          </p>
          <ul className="space-y-2.5">
            {config.features.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-xs text-white/45">
                <span className={cn('w-1 h-1 rounded-full shrink-0 bg-current', config.color)} />
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Upload */}
        <div className="p-5 border-b border-white/[0.07]">
          <p className="text-[11px] font-medium text-white/20 uppercase tracking-[0.12em] mb-3">
            Document
          </p>
          <FileUpload
            ragType={config.id}
            sessionId={sessionId}
            onUploadSuccess={(count) => setDocCount((prev) => prev + count)}
            accentColor={config.color}
            borderColor={config.borderColor}
          />
          {isDocLoaded && (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-white/40">
              <CheckCircle2 className={cn('w-3 h-3 shrink-0', config.color)} />
              {docCount} chunks indexed
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 mt-auto">
          <p className="text-[11px] text-white/15 font-mono">
            {sessionId.slice(0, 8)}
          </p>
        </div>

      </aside>

      {/* Right Panel */}
      <main className="flex-1 flex flex-col min-h-0 h-[calc(100vh-3rem)]">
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
