import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { FileText, Wrench, Zap, Brain } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import type { Message } from '@/types'

function formatTime(date: Date): string {
  const diff = Date.now() - date.getTime()
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

interface ChatMessageProps {
  message: Message
  accentColor: string
  borderColor: string
}

export default function ChatMessage({ message, accentColor, borderColor }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex gap-3 animate-slide-up', isUser && 'flex-row-reverse')}>

      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-[10px] font-semibold uppercase tracking-wide',
        isUser
          ? 'bg-white/8 text-white/35'
          : cn('border bg-current/[0.05]', borderColor),
      )}>
        {isUser ? 'you' : <span className={accentColor}>ai</span>}
      </div>

      <div className={cn('flex flex-col gap-1.5 max-w-[87%]', isUser && 'items-end')}>

        {/* Status timeline */}
        {message.statusLog && message.statusLog.length > 0 && (
          <div className="flex flex-col mb-1">
            {message.statusLog.map((log, i) => {
              const isLast = i === message.statusLog!.length - 1
              return (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <div className="flex flex-col items-center shrink-0">
                    <span className={cn(
                      'w-1 h-1 rounded-full mt-1',
                      isLast && message.isStreaming ? 'bg-white/50 animate-pulse' : 'bg-white/15',
                    )} />
                    {!isLast && <span className="w-px flex-1 min-h-[10px] bg-white/6 my-0.5" />}
                  </div>
                  <span className={cn('pb-1', isLast ? 'text-white/40' : 'text-white/20')}>{log}</span>
                </div>
              )
            })}
          </div>
        )}

        {/* Tool calls */}
        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="flex flex-col gap-1 mb-1">
            {message.toolCalls.map((call, i) => (
              <div key={i} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/[0.03] border border-white/[0.07] text-xs text-white/45">
                <Wrench className="w-3 h-3 text-white/25 shrink-0" />
                {call}
              </div>
            ))}
          </div>
        )}

        {/* Strategy */}
        {message.strategy && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/[0.03] border border-white/[0.07] text-xs text-white/45 mb-1">
            <Zap className="w-3 h-3 text-white/25 shrink-0" />
            {message.strategy.replace(/_/g, ' ')}
          </div>
        )}

        {/* Bubble */}
        <div className={cn(
          'rounded-lg px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-white/[0.07] text-white/85'
            : 'border border-white/[0.07] text-white/78',
          message.isStreaming && !message.content && 'min-w-[50px] min-h-[40px]',
        )}>
          {message.content ? (
            <ReactMarkdown
              components={{
                code({ className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  const isInline = !match
                  return isInline ? (
                    <code className="px-1.5 py-0.5 rounded bg-white/[0.08] text-xs font-mono" {...props}>
                      {children}
                    </code>
                  ) : (
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag="div"
                      className="rounded-md !mt-2 !mb-2 text-xs"
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  )
                },
                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-1">{children}</ol>,
                h3: ({ children }) => <h3 className="font-semibold text-white/80 mb-1.5">{children}</h3>,
                strong: ({ children }) => <strong className="font-semibold text-white/90">{children}</strong>,
              }}
            >
              {message.content}
            </ReactMarkdown>
          ) : message.isStreaming ? (
            <span className="typing-cursor text-white/30" />
          ) : null}
        </div>

        {/* Metadata badges */}
        <div className="flex flex-wrap gap-1.5">
          {message.sources && message.sources.length > 0 && (
            message.sources.slice(0, 4).map((s, i) => (
              <Badge key={i} variant="outline" className="text-[11px] gap-1 text-white/40 border-white/[0.09] bg-transparent">
                <FileText className="w-2.5 h-2.5" />
                {s.source.split('/').pop()?.split('\\').pop()} p.{s.page}
              </Badge>
            ))
          )}
          {message.memoryInfo && (
            <Badge variant="outline" className="text-[11px] gap-1 text-emerald-400/70 border-emerald-900/30 bg-transparent">
              <Brain className="w-2.5 h-2.5" />
              Turn {message.memoryInfo.turns}{message.memoryInfo.has_summary ? ' · summarized' : ''}
            </Badge>
          )}
          {message.rerankInfo && (
            <Badge variant="outline" className="text-[11px] gap-1 text-violet-400/70 border-violet-900/30 bg-transparent">
              {message.rerankInfo.before} to {message.rerankInfo.after} docs
            </Badge>
          )}
        </div>

        {/* Timestamp */}
        {!message.isStreaming && (
          <p className="text-[10px] text-white/15">{formatTime(message.timestamp)}</p>
        )}

      </div>
    </div>
  )
}
