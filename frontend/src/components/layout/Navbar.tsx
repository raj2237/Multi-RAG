import { Link, useLocation } from 'react-router-dom'
import { Brain, Home } from 'lucide-react'
import { RAG_CONFIGS } from '@/config/ragConfigs'
import { cn } from '@/lib/utils'

export default function Navbar() {
  const location = useLocation()
  const currentRag = RAG_CONFIGS.find((r) => r.path === location.pathname)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-white/5 bg-black/40 backdrop-blur-xl">
      <div className="flex h-full items-center px-4 gap-3">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="p-1.5 rounded-lg bg-violet-500/20 group-hover:bg-violet-500/30 transition-colors">
            <Brain className="w-5 h-5 text-violet-400" />
          </div>
          <span className="font-bold text-sm tracking-tight gradient-text">Multi-RAG</span>
        </Link>

        <span className="text-white/20 text-lg">/</span>

        {currentRag ? (
          <div className="flex items-center gap-2">
            <span className="text-sm">{currentRag.icon}</span>
            <span className="text-sm font-medium text-white/80">{currentRag.shortTitle}</span>
            <span
              className={cn(
                'ml-1 px-2 py-0.5 rounded-full text-xs font-medium border',
                currentRag.borderColor,
                currentRag.color,
                'bg-current/10',
              )}
              style={{ backgroundColor: 'transparent' }}
            >
              <span className={currentRag.color}>ACTIVE</span>
            </span>
          </div>
        ) : (
          <span className="text-sm text-white/60">Home</span>
        )}

        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/"
            className="p-2 rounded-lg text-white/40 hover:text-white/80 hover:bg-white/5 transition-all"
          >
            <Home className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </nav>
  )
}
