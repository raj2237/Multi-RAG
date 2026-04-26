import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Cpu, Database, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { RAG_CONFIGS } from '@/config/ragConfigs'
import type { RagConfig } from '@/types'

function RagCard({ config, index }: { config: RagConfig; index: number }) {
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.07, duration: 0.4, ease: 'easeOut' }}
      className={cn(
        'group relative rounded-2xl border border-white/8 bg-white/3 p-5 cursor-pointer overflow-hidden transition-all duration-300',
        'hover:border-white/15 hover:bg-white/5 hover:-translate-y-1',
        `hover:shadow-lg hover:${config.bgGlow}`,
      )}
      onClick={() => navigate(config.path)}
    >
      {/* Gradient top bar */}
      <div className={cn('absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r opacity-60 group-hover:opacity-100 transition-opacity', config.gradient.replace('/20', '').replace('/5', ''))} />

      {/* Glow orb */}
      <div className={cn('absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 bg-gradient-to-br', config.gradient)} />

      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <span className="text-2xl">{config.icon}</span>
          <div className={cn(
            'flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0',
            config.borderColor,
            config.color,
          )}>
            Explore <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        <h3 className={cn('font-bold text-base mb-1.5 transition-colors', config.color)}>
          {config.title}
        </h3>
        <p className="text-xs text-white/45 leading-relaxed line-clamp-3">{config.description}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {config.features.slice(0, 2).map((f) => (
            <span
              key={f}
              className={cn(
                'text-xs px-2 py-0.5 rounded-full border opacity-60 group-hover:opacity-90 transition-opacity',
                config.borderColor,
                config.color,
                'bg-current/5',
              )}
              style={{ backgroundColor: 'transparent' }}
            >
              <span className={config.color}>{f}</span>
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen pt-14 overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,40,200,0.15),transparent)]" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }} />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-400 text-xs font-medium mb-6"
          >
            <Zap className="w-3 h-3" />
            7 RAG Architectures · Powered by Groq + Pinecone
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-5 leading-tight">
            <span className="gradient-text">Multi-RAG</span>
            <br />
            <span className="text-white/70 text-4xl md:text-5xl font-bold">Systems</span>
          </h1>

          <p className="text-lg text-white/45 max-w-2xl mx-auto leading-relaxed">
            Explore, compare, and interact with 7 distinct Retrieval-Augmented Generation architectures.
            Upload any PDF and experience each system's unique approach to intelligent Q&A.
          </p>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-16">
          {RAG_CONFIGS.map((config, i) => (
            <RagCard key={config.id} config={config} index={i} />
          ))}
        </div>

        {/* Tech Stack */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="border-t border-white/5 pt-10"
        >
          <p className="text-center text-xs text-white/25 uppercase tracking-widest mb-6">Powered by</p>
          <div className="flex flex-wrap justify-center gap-6 items-center">
            {[
              { name: 'FastAPI', icon: '⚡', desc: 'Backend API' },
              { name: 'Groq', icon: '🚀', desc: 'Ultra-fast LLM inference' },
              { name: 'Pinecone', icon: '🌲', desc: 'Vector database' },
              { name: 'LangChain', icon: '🔗', desc: 'LLM orchestration' },
              { name: 'LangGraph', icon: '📊', desc: 'Agent workflows' },
              { name: 'React', icon: '⚛️', desc: 'Frontend UI' },
            ].map((tech) => (
              <div key={tech.name} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/3 border border-white/5 group hover:border-white/10 transition-colors">
                <span className="text-lg">{tech.icon}</span>
                <div>
                  <p className="text-xs font-semibold text-white/60 group-hover:text-white/80 transition-colors">{tech.name}</p>
                  <p className="text-xs text-white/25">{tech.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
