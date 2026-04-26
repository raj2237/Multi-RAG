import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Home from '@/pages/Home'
import StandardRAG from '@/pages/StandardRAG'
import ConversationalRAG from '@/pages/ConversationalRAG'
import MemoryRAG from '@/pages/MemoryRAG'
import CorrectiveRAG from '@/pages/CorrectiveRAG'
import AgenticRAG from '@/pages/AgenticRAG'
import AdaptiveRAG from '@/pages/AdaptiveRAG'
import RerankingRAG from '@/pages/RerankingRAG'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/standard" element={<StandardRAG />} />
        <Route path="/conversational" element={<ConversationalRAG />} />
        <Route path="/memory" element={<MemoryRAG />} />
        <Route path="/corrective" element={<CorrectiveRAG />} />
        <Route path="/agentic" element={<AgenticRAG />} />
        <Route path="/adaptive" element={<AdaptiveRAG />} />
        <Route path="/reranking" element={<RerankingRAG />} />
      </Routes>
    </BrowserRouter>
  )
}
