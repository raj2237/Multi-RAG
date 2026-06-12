import { useState, useRef, useEffect } from 'react'
import { Send, Square } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface ChatInputProps {
  onSend: (message: string) => void
  isStreaming: boolean
  onStop?: () => void
  disabled?: boolean
  accentColor: string
  placeholder?: string
}

export default function ChatInput({
  onSend,
  isStreaming,
  onStop,
  disabled,
  accentColor,
  placeholder = 'Ask a question about your document...',
}: ChatInputProps) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px'
    }
  }, [input])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || disabled || isStreaming) return
    onSend(trimmed)
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex gap-2.5 items-end px-4 py-3 border-t border-white/[0.07]">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled || isStreaming}
        placeholder={disabled ? 'Upload a PDF to start chatting...' : placeholder}
        rows={1}
        className="flex-1 resize-none rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm text-white/85 placeholder:text-white/22 focus:outline-none focus:border-white/[0.15] transition-colors min-h-[42px] max-h-[120px] disabled:cursor-not-allowed disabled:opacity-40"
      />
      <Button
        onClick={isStreaming ? onStop : handleSend}
        disabled={disabled || (!isStreaming && !input.trim())}
        size="icon"
        className={cn(
          'shrink-0 h-[42px] w-[42px] rounded-lg transition-all border',
          isStreaming
            ? 'bg-transparent hover:bg-white/5 border-white/10 text-white/40 hover:text-white/65'
            : cn('bg-transparent hover:bg-current/[0.07] border-current/20', accentColor),
        )}
      >
        {isStreaming ? <Square className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
      </Button>
    </div>
  )
}
