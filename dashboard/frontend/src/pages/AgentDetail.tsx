import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { api } from '../lib/api'
import Markdown from '../components/Markdown'

interface MemoryFile {
  name: string
  path: string
  size: number
}

export default function AgentDetail() {
  const { t } = useTranslation('agentDetail')
  const { name } = useParams()
  const [content, setContent] = useState<string | null>(null)
  const [memories, setMemories] = useState<MemoryFile[]>([])
  const [memoryContents, setMemoryContents] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [expandedMemory, setExpandedMemory] = useState<string | null>(null)

  useEffect(() => {
    if (name) {
      Promise.all([
        api.getRaw(`/agents/${name}`).catch(() => null),
        api.get(`/agents/${name}/memory`).catch(() => []),
      ]).then(([md, mems]) => {
        setContent(md)
        setMemories(Array.isArray(mems) ? mems : [])
      }).finally(() => setLoading(false))
    }
  }, [name])

  const toggleMemory = async (memName: string) => {
    if (expandedMemory === memName) {
      setExpandedMemory(null)
      return
    }
    setExpandedMemory(memName)
    if (!memoryContents[memName]) {
      try {
        const text = await api.getRaw(`/agents/${name}/memory/${memName}`)
        setMemoryContents(prev => ({ ...prev, [memName]: text }))
      } catch {
        setMemoryContents(prev => ({ ...prev, [memName]: t('memory.loadFailed') }))
      }
    }
  }

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-48 mb-4 rounded" />
        <div className="skeleton h-96 rounded-xl" />
      </div>
    )
  }

  if (!content) {
    return (
      <div className="text-center py-12">
        <p className="text-[#888888]">{t('notFound.message')}</p>
        <Link to="/agents" className="text-[#D1F541] text-sm hover:underline mt-2 inline-block">
          {t('notFound.backLink')}
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <Link to="/agents" className="text-[#D1F541] text-sm hover:underline mb-4 inline-block">
          &larr; {t('header.backLink')}
        </Link>
        <h1 className="text-2xl font-bold text-[#FFFFFF]">{name}</h1>
      </div>

      {/* Agent content */}
      <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-6 mb-6">
        <Markdown>{content}</Markdown>
      </div>

      {/* Memories */}
      {memories.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-[#FFFFFF] mb-4">
            {t('memory.heading')} <span className="text-[#888888] text-sm font-normal">({memories.length})</span>
          </h2>
          <div className="space-y-2">
            {memories.map((mem) => (
              <div key={mem.name} className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleMemory(mem.name)}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors text-left"
                >
                  <span className="text-sm text-[#FFFFFF]">{mem.name}</span>
                  {expandedMemory === mem.name ? (
                    <ChevronDown size={16} className="text-[#888888]" />
                  ) : (
                    <ChevronRight size={16} className="text-[#888888]" />
                  )}
                </button>
                {expandedMemory === mem.name && (
                  <div className="p-4 pt-0 border-t border-[#2a2a2a]">
                    <Markdown>{memoryContents[mem.name] || t('memory.loading')}</Markdown>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
