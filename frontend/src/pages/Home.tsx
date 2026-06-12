import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { RAG_CONFIGS } from '@/config/ragConfigs'
import type { RagConfig } from '@/types'

function RagCard({ config, index }: { config: RagConfig; index: number }) {
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3, ease: 'easeOut' }}
      onClick={() => navigate(config.path)}
      className="group relative flex flex-col p-5 rounded-lg border border-white/[0.07] bg-white/[0.02] cursor-pointer transition-all duration-200 hover:border-white/[0.13] hover:bg-white/[0.035]"
    >
      <div className="flex items-center justify-between mb-5">
        <span className="text-[11px] font-mono text-white/20 tabular-nums">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className={cn(
          'text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded border border-current/20',
          config.color,
        )}>
          {config.icon}
        </span>
      </div>

      <h3 className="text-sm font-semibold text-white/85 mb-2">{config.title}</h3>
      <p className="text-xs text-white/38 leading-relaxed flex-1">{config.description}</p>

      <div className="mt-5 pt-4 border-t border-white/[0.05] flex items-center justify-between">
        <div className="flex flex-wrap gap-x-2.5 gap-y-1">
          {config.features.slice(0, 2).map((f) => (
            <span key={f} className="text-[11px] text-white/22">{f}</span>
          ))}
        </div>
        <ArrowRight className={cn(
          'w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition-all -translate-x-1 group-hover:translate-x-0',
          config.color,
        )} />
      </div>
    </motion.div>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen pt-12">
      <div className="max-w-5xl mx-auto px-6 py-16">

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-14"
        >
          <p className="text-[11px] font-medium text-white/25 uppercase tracking-[0.18em] mb-5">
            7 RAG Architectures
          </p>
          <h1 className="text-4xl md:text-[52px] font-semibold tracking-tight text-white mb-4 leading-[1.1]">
            Multi-RAG
          </h1>
          <p className="text-base text-white/40 max-w-lg leading-relaxed">
            Explore and compare 7 distinct retrieval-augmented generation architectures.
            Upload any PDF and experience each system's approach to intelligent Q&A.
          </p>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mb-16">
          {RAG_CONFIGS.map((config, i) => (
            <RagCard key={config.id} config={config} index={i} />
          ))}
        </div>

        {/* Get Started */}
        <div className="border-t border-white/[0.06] pt-12 mb-12">
          <p className="text-[11px] font-medium text-white/20 uppercase tracking-[0.18em] mb-8">
            Get started
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                n: '01',
                title: 'Select an architecture',
                desc: 'Pick one of 7 RAG approaches based on your document complexity and conversation needs.',
              },
              {
                n: '02',
                title: 'Upload your document',
                desc: 'Drop a PDF. It is chunked, embedded with Nomic, and indexed into Pinecone automatically.',
              },
              {
                n: '03',
                title: 'Ask questions',
                desc: 'Query in natural language and receive real-time streamed answers powered by Groq.',
              },
            ].map(({ n, title, desc }) => (
              <div key={n} className="flex gap-4">
                <span className="text-xs font-mono text-white/15 tabular-nums pt-0.5 shrink-0">{n}</span>
                <div>
                  <p className="text-sm font-medium text-white/55 mb-1.5">{title}</p>
                  <p className="text-xs text-white/28 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-white/[0.06] pt-8">
          <p className="text-xs text-white/20">
            FastAPI · Groq · Pinecone · LangChain · LangGraph · React · Nomic Embeddings
          </p>
        </div>

      </div>
    </div>
  )
}
