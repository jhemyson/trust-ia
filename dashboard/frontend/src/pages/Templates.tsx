import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Layout, FileCode, FileText } from 'lucide-react'
import { api } from '../lib/api'
import Markdown from '../components/Markdown'

interface Template {
  name: string
  path: string
  content?: string
  custom?: boolean
  type?: string
}

export default function Templates() {
  const { t } = useTranslation('templates')
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Template | null>(null)

  useEffect(() => {
    api.get('/templates')
      .then((data) => setTemplates(data || []))
      .catch(() => setTemplates([]))
      .finally(() => setLoading(false))
  }, [])

  const displayName = (name: string) => t(`names.${name}`, { defaultValue: name })

  const loadTemplate = async (tpl: Template) => {
    if (tpl.content) {
      setSelected(tpl)
      return
    }
    const content = await api.getRaw(`/templates/${encodeURIComponent(tpl.name)}`)
    const updated = { ...tpl, content }
    setTemplates((prev) => prev.map((p) => (p.name === tpl.name ? updated : p)))
    setSelected(updated)
  }

  if (selected) {
    const isHtml = selected.name?.endsWith('.html') || selected.path?.includes('/html/')
    return (
      <div>
        <button onClick={() => setSelected(null)} className="text-[#D1F541] text-sm hover:underline mb-4 inline-block">
          {t('detail.back')}
        </button>
        <h1 className="text-2xl font-bold text-[#D0D0D0] mb-6">{displayName(selected.name)}</h1>
        <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl overflow-hidden">
          {isHtml ? (
            <iframe
              srcDoc={selected.content || ''}
              className="w-full border-0"
              style={{ height: 'calc(100vh - 220px)', minHeight: '600px' }}
              title={selected.name}
            />
          ) : (
            <div className="p-6">
              <Markdown>{selected.content || ''}</Markdown>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
        <p className="text-[#888888] mt-1">{t('header.subtitle')}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center mx-auto mb-4">
            <Layout size={28} className="text-[#888888]" />
          </div>
          <p className="text-[#888888]">{t('empty.message')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {templates.map((tpl, i) => {
            const isHtml = tpl.type === 'html' || tpl.name?.endsWith('.html')
            return (
              <button
                key={i}
                onClick={() => loadTemplate(tpl)}
                className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#D1F541]/40 transition-all text-left group"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{
                    background: isHtml ? 'rgba(96,165,250,0.10)' : 'rgba(209, 245, 65,0.08)',
                    border: isHtml ? '1px solid rgba(96,165,250,0.25)' : '1px solid rgba(209, 245, 65,0.20)',
                  }}>
                    {isHtml ? (
                      <FileCode size={18} className="text-[#3498DB]" />
                    ) : (
                      <FileText size={18} className="text-[#D1F541]" />
                    )}
                  </div>
                  {tpl.custom ? (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-[#2a2a2a]/60 border-[#2a2a2a] text-[#888888]">{t('badge.custom')}</span>
                  ) : (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-[#D1F541]/8 border-[#D1F541]/20 text-[#D1F541]">{t('badge.core')}</span>
                  )}
                </div>
                <h3 className="text-sm font-medium text-[#D0D0D0] group-hover:text-[#D1F541] transition-colors truncate">
                  {displayName(tpl.name)}
                </h3>
                <p className="text-xs text-[#888888] mt-1">{isHtml ? t('type.html') : t('type.markdown')}</p>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
