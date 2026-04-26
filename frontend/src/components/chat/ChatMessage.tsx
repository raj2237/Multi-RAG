import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { FileText, Wrench, Zap, Brain } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import type { Message } from '@/types'

interface ChatMessageProps {
  message: Message
  accentColor: string
  borderColor: string
}

export default function ChatMessage({ message, accentColor, borderColor }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex gap-3 animate-slide-up', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
          isUser
            ? 'bg-white/10 text-white/60'
            : cn('border', borderColor, 'bg-current/5'),
        )}
      >
        {isUser ? 'U' : <span className={accentColor}>AI</span>}
      </div>

      <div className={cn('flex flex-col gap-1.5 max-w-[85%]', isUser && 'items-end')}>
        {message.statusLog && message.statusLog.length > 0 && (
          <div className="flex flex-col gap-1 mb-1">
            {message.statusLog.map((log, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-white/40">
                <span className="w-1 h-1 rounded-full bg-white/20" />
                {log}
              </div>
            ))}
          </div>
        )}

        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="flex flex-col gap-1 mb-1">
            {message.toolCalls.map((call, i) => (
              <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
                <Wrench className="w-3 h-3" />
                {call}
              </div>
            ))}
          </div>
        )}

        {message.strategy && (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-400 mb-1">
            <Zap className="w-3 h-3" />
            Strategy: {message.strategy.replace('_', ' ').toUpperCase()}
          </div>
        )}

        <div
          className={cn(
            'rounded-xl px-4 py-3 text-sm leading-relaxed',
            isUser
              ? 'bg-white/10 text-white/90 rounded-tr-sm'
              : 'bg-white/5 border border-white/8 text-white/85 rounded-tl-sm',
            message.isStreaming && !message.content && 'min-w-[60px] min-h-[40px]',
          )}
        >
          {message.content ? (
            <ReactMarkdown
              components={{
                code({ node, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  const isInline = !match
                  return isInline ? (
                    <code className="px-1.5 py-0.5 rounded bg-white/10 text-xs font-mono" {...props}>
                      {children}
                    </code>
                  ) : (
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag="div"
                      className="rounded-lg !mt-2 !mb-2 text-xs"
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  )
                },
                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-1">{children}</ol>,
                h3: ({ children }) => <h3 className="font-semibold text-white/90 mb-1">{children}</h3>,
              }}
            >
              {message.content}
            </ReactMarkdown>
          ) : message.isStreaming ? (
            <span className="typing-cursor text-white/40" />
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {message.sources && message.sources.length > 0 && (
            <>
              {message.sources.slice(0, 4).map((s, i) => (
                <Badge key={i} variant="outline" className="text-xs gap-1">
                  <FileText className="w-2.5 h-2.5" />
                  {s.source.split('/').pop()?.split('\\').pop()} p.{s.page}
                </Badge>
              ))}
            </>
          )}
          {message.memoryInfo && (
            <Badge variant="outline" className="text-xs gap-1 text-emerald-400 border-emerald-500/30">
              <Brain className="w-2.5 h-2.5" />
              Turn {message.memoryInfo.turns}{message.memoryInfo.has_summary ? ' · summarized' : ''}
            </Badge>
          )}
          {message.rerankInfo && (
            <Badge variant="outline" className="text-xs gap-1 text-indigo-400 border-indigo-500/30">
              📊 {message.rerankInfo.before} → {message.rerankInfo.after} docs
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}
