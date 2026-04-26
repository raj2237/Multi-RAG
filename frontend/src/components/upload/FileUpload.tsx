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
  borderColor,
}: FileUploadProps) {
  const [state, setState] = useState<UploadState>('idle')
  const [message, setMessage] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)

  const handleFile = useCallback(
    async (f: File) => {
      if (!f.name.endsWith('.pdf')) {
        setMessage('Only PDF files are supported')
        setState('error')
        return
      }
      setFile(f)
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

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  return (
    <div className="space-y-3">
      <label
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        className={cn(
          'relative flex flex-col items-center justify-center w-full h-36 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200',
          isDragging
            ? cn('border-current bg-current/10', accentColor)
            : 'border-white/10 bg-white/3 hover:border-white/20 hover:bg-white/5',
          state === 'uploading' && 'pointer-events-none',
        )}
      >
        <input
          type="file"
          accept=".pdf"
          className="absolute inset-0 opacity-0 cursor-pointer"
          onChange={onInputChange}
          disabled={state === 'uploading'}
        />
        {state === 'uploading' ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 className={cn('w-8 h-8 animate-spin', accentColor)} />
            <p className="text-xs text-white/50">Processing PDF...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center px-4">
            <Upload className={cn('w-7 h-7 transition-colors', isDragging ? accentColor : 'text-white/30')} />
            <div>
              <p className="text-xs font-medium text-white/70">Drop PDF here or click to upload</p>
              <p className="text-xs text-white/30 mt-0.5">Max 50MB</p>
            </div>
          </div>
        )}
      </label>

      {state !== 'idle' && (
        <div
          className={cn(
            'flex items-start gap-2 p-3 rounded-lg border text-xs',
            state === 'success' && 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
            state === 'error' && 'border-red-500/20 bg-red-500/10 text-red-400',
            state === 'uploading' && 'border-white/10 bg-white/5 text-white/50',
          )}
        >
          {state === 'success' && <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />}
          {state === 'error' && <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
          {state === 'uploading' && <Loader2 className="w-4 h-4 mt-0.5 shrink-0 animate-spin" />}
          <span>{message}</span>
        </div>
      )}

      {state === 'success' && (
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs"
          onClick={() => { setState('idle'); setFile(null); setMessage('') }}
        >
          <FileText className="w-3.5 h-3.5 mr-1.5" />
          Upload another PDF
        </Button>
      )}
    </div>
  )
}
