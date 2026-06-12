import { Link, useLocation } from 'react-router-dom'
import { Brain, Home } from 'lucide-react'
import { RAG_CONFIGS } from '@/config/ragConfigs'
import { cn } from '@/lib/utils'

export default function Navbar() {
  const location = useLocation()
  const currentRag = RAG_CONFIGS.find((r) => r.path === location.pathname)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-12 border-b border-white/[0.07] bg-[#0a0a0a]/95 backdrop-blur-sm">
      <div className="flex h-full items-center px-5 gap-2.5">

        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-5 h-5 rounded flex items-center justify-center bg-white/6 group-hover:bg-white/10 transition-colors">
            <Brain className="w-3 h-3 text-white/45 group-hover:text-white/70 transition-colors" />
          </div>
          <span className="text-sm font-semibold text-white/60 group-hover:text-white/85 transition-colors">
            Multi-RAG
          </span>
        </Link>

        {currentRag && (
          <>
            <span className="text-white/15 text-sm select-none">/</span>
            <div className="flex items-center gap-2">
              <span className={cn('text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded border border-current/20 bg-current/[0.06]', currentRag.color)}>
                {currentRag.icon}
              </span>
              <span className="text-sm text-white/45">{currentRag.shortTitle}</span>
            </div>
          </>
        )}

        <div className="ml-auto">
          <Link
            to="/"
            className="flex items-center justify-center w-8 h-8 rounded-md text-white/30 hover:text-white/65 hover:bg-white/5 transition-all"
          >
            <Home className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </nav>
  )
}
