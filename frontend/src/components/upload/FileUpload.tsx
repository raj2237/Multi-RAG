import { useState, useCallback } from 'react'
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { uploadPDF } from '@/services/api'
import type { RagType } from '@/types'

interface FileUploadProps {
  ragType: RagType
  sessionId: string
  onUploadSuccess: (docCount: number) => void
  accentColor: string
  borderColor: string
}

type UploadState = 'idle' | 'uploading' | 'success' | 'error'

export default function FileUpload({
  ragType,
  sessionId,
  onUploadSuccess,
  accentColor,
}: FileUploadProps) {
  const [state, setState] = useState<UploadState>('idle')
  const [message, setMessage] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = useCallback(
    async (f: File) => {
      if (!f.name.endsWith('.pdf')) {
        setMessage('Only PDF files are supported')
        setState('error')
        return
      }
      setState('uploading')
      setMessage(`Uploading "${f.name}"...`)
      try {
        const res = await uploadPDF(f, ragType, sessionId)
        setState('success')
        setMessage(res.message)
        onUploadSuccess(res.doc_count)
      } catch (err) {
        setState('error')
        setMessage(err instanceof Error ? err.message : 'Upload failed')
      }
    },
    [ragType, sessionId, onUploadSuccess],
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const f = e.dataTransfer.files[0]
      if (f) handleFile(f)
    },
    [handleFile],
  )

  return (
    <div className="space-y-2.5">
      <label
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        className={cn(
          'relative flex flex-col items-center justify-center w-full h-28 rounded-lg border border-dashed cursor-pointer transition-all duration-200',
          isDragging
            ? cn('border-current/40 bg-current/[0.05]', accentColor)
            : 'border-white/[0.09] bg-white/[0.015] hover:border-white/[0.16] hover:bg-white/[0.03]',
          state === 'uploading' && 'pointer-events-none',
        )}
      >
        <input
          type="file"
          accept=".pdf"
          className="absolute inset-0 opacity-0 cursor-pointer"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
          disabled={state === 'uploading'}
        />
        {state === 'uploading' ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className={cn('w-5 h-5 animate-spin', accentColor)} />
            <p className="text-xs text-white/35">Processing...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center px-4">
            <Upload className={cn('w-5 h-5 transition-colors', isDragging ? accentColor : 'text-white/25')} />
            <div>
              <p className="text-xs text-white/50">Drop PDF or click to upload</p>
              <p className="text-[11px] text-white/22 mt-0.5">Max 50 MB</p>
            </div>
          </div>
        )}
      </label>

      {state !== 'idle' && (
        <div className={cn(
          'flex items-start gap-2 p-2.5 rounded-lg border text-xs',
          state === 'success' && 'border-emerald-900/30 bg-emerald-950/20 text-emerald-400/80',
          state === 'error' && 'border-red-900/30 bg-red-950/20 text-red-400/80',
          state === 'uploading' && 'border-white/[0.07] bg-white/[0.02] text-white/40',
        )}>
          {state === 'success' && <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />}
          {state === 'error' && <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />}
          {state === 'uploading' && <Loader2 className="w-3.5 h-3.5 mt-0.5 shrink-0 animate-spin" />}
          <span className="leading-relaxed">{message}</span>
        </div>
      )}

      {state === 'success' && (
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs h-8 border-white/[0.08] bg-transparent text-white/40 hover:text-white/65 hover:bg-white/[0.04] hover:border-white/[0.13]"
          onClick={() => { setState('idle'); setMessage('') }}
        >
          <FileText className="w-3.5 h-3.5 mr-1.5" />
          Upload another PDF
        </Button>
      )}
    </div>
  )
}
