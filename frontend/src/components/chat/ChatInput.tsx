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
    <div className="flex gap-2 items-end p-3 border-t border-white/5 bg-black/20">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled || isStreaming}
        placeholder={disabled ? 'Upload a PDF to start chatting...' : placeholder}
        rows={1}
        className={cn(
          'flex-1 resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white/90 placeholder:text-white/25 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all min-h-[42px] max-h-[120px]',
          'disabled:cursor-not-allowed disabled:opacity-40',
        )}
      />
      <Button
        onClick={isStreaming ? onStop : handleSend}
        disabled={disabled || (!isStreaming && !input.trim())}
        size="icon"
        className={cn(
          'shrink-0 h-[42px] w-[42px] rounded-lg transition-all',
          isStreaming
            ? 'bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400'
            : cn('bg-current/10 border', `border-current/20`, accentColor, 'hover:bg-current/20'),
        )}
      >
        {isStreaming ? <Square className="w-4 h-4" /> : <Send className="w-4 h-4" />}
      </Button>
    </div>
  )
}
