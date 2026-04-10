import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import Markdown from '../components/Markdown'
import { Save, Eye, Pencil, Settings } from 'lucide-react'

const TABS = [
  { key: 'env', labelKey: 'tabs.env', format: 'env' },
  { key: 'claude-md', labelKey: 'tabs.claude-md', format: 'md' },
  { key: 'routines', labelKey: 'tabs.routines', format: 'md' },
  { key: 'makefile', labelKey: 'tabs.makefile', format: 'json' },
  { key: 'commands', labelKey: 'tabs.commands', format: 'json' },
]

interface EnvEntry {
  type: 'var' | 'comment'
  key?: string
  value: string
}

function EnvEditor() {
  const { t } = useTranslation('config')
  const [entries, setEntries] = useState<EnvEntry[]>([])
  const [raw, setRaw] = useState('')
  const [mode, setMode] = useState<'visual' | 'raw'>('visual')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get('/config/env').then((data: { entries: EnvEntry[]; raw: string }) => {
      setEntries(data.entries || [])
      setRaw(data.raw || '')
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      if (mode === 'raw') {
        await api.put('/config/env', { raw })
      } else {
        await api.put('/config/env', { entries })
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      alert(t('status.failedToSave'))
    } finally {
      setSaving(false)
    }
  }

  const updateVar = (index: number, field: 'key' | 'value', val: string) => {
    setEntries(prev => {
      const next = [...prev]
      if (field === 'key') next[index] = { ...next[index], key: val }
      else next[index] = { ...next[index], value: val }
      return next
    })
  }

  if (loading) return <div className="text-[#888888] py-8 text-center">{t('status.loading')}</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1 bg-[#111111] rounded-lg p-0.5 border border-[#2a2a2a]">
          <button onClick={() => setMode('visual')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${mode === 'visual' ? 'bg-[#D1F541]/10 text-[#D1F541]' : 'text-[#888888] hover:text-[#D0D0D0]'}`}>
            <Eye size={12} /> {t('sections.visualMode')}
          </button>
          <button onClick={() => { setMode('raw'); setRaw(entries.map(e => e.type === 'comment' ? e.value : `${e.key}=${e.value}`).join('\n')) }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${mode === 'raw' ? 'bg-[#D1F541]/10 text-[#D1F541]' : 'text-[#888888] hover:text-[#D0D0D0]'}`}>
            <Pencil size={12} /> {t('sections.rawMode')}
          </button>
        </div>
        <button onClick={handleSave} disabled={saving}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${saved ? 'bg-[#D1F541]/20 text-[#D1F541] border border-[#D1F541]/30' : 'bg-[#D1F541] text-[#111111] hover:bg-[#D1F541]/90'} disabled:opacity-50`}>
          <Save size={14} /> {saving ? t('actions.saving') : saved ? t('actions.saved') : t('actions.save')}
        </button>
      </div>

      {mode === 'raw' ? (
        <textarea value={raw} onChange={(e) => setRaw(e.target.value)}
          className="w-full h-[500px] px-4 py-3 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] font-mono text-sm focus:outline-none focus:border-[#D1F541] resize-none transition-colors"
          spellCheck={false} />
      ) : (
        <div className="space-y-0.5 max-h-[500px] overflow-y-auto rounded-lg border border-[#2a2a2a] bg-[#111111]">
          {entries.map((entry, i) => (
            entry.type === 'comment' ? (
              <div key={i} className="px-4 py-2 text-xs text-[#888888] font-mono border-b border-[#2a2a2a]/40">
                {entry.value}
              </div>
            ) : (
              <div key={i} className="flex items-center gap-2 px-4 py-1.5 border-b border-[#2a2a2a]/40 hover:bg-white/[0.02] transition-colors">
                <code className="text-xs text-[#D1F541] font-mono w-56 shrink-0 truncate" title={entry.key}>
                  {entry.key}
                </code>
                <span className="text-[#888888]">=</span>
                <input type={entry.key?.includes('SECRET') || entry.key?.includes('TOKEN') || entry.key?.includes('PASSWORD') ? 'password' : 'text'}
                  value={entry.value} onChange={(e) => updateVar(i, 'value', e.target.value)}
                  className="flex-1 px-2 py-1 rounded bg-transparent border border-transparent text-[#D0D0D0] font-mono text-xs focus:outline-none focus:border-[#2a2a2a] hover:border-[#2a2a2a] transition-colors"
                  placeholder={t('form.emptyPlaceholder')} />
              </div>
            )
          ))}
        </div>
      )}

      <p className="text-[10px] text-[#888888] mt-3">
        {t('fields.footer')}
      </p>
    </div>
  )
}

export default function Config() {
  const { t } = useTranslation('config')
  const [activeTab, setActiveTab] = useState('env')
  const [content, setContent] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (activeTab === 'env') return // env has its own component
    if (!content[activeTab]) {
      setLoading(true)
      const tab = TABS.find(t => t.key === activeTab)
      const fetcher = tab?.format === 'json' ? api.get(`/config/${activeTab}`) : api.getRaw(`/config/${activeTab}`)
      fetcher
        .then((data) => {
          if (tab?.format === 'json') {
            if (activeTab === 'makefile' && Array.isArray(data)) {
              const header = `| ${t('table.command')} | ${t('table.description')} |\n|---------|-------------|\n`
              const rows = data.map((item: { name?: string; description?: string }) => `| \`make ${item.name || ''}\` | ${item.description || ''} |`).join('\n')
              setContent((prev) => ({ ...prev, [activeTab]: header + rows }))
            } else if (activeTab === 'commands' && Array.isArray(data)) {
              const header = `| ${t('table.command')} | ${t('table.content')} |\n|---------|--------|\n`
              const rows = data.map((item: { name?: string; content?: string }) => `| \`${item.name || ''}\` | ${(item.content || '').substring(0, 100).replace(/\n/g, ' ')} |`).join('\n')
              setContent((prev) => ({ ...prev, [activeTab]: header + rows }))
            } else {
              setContent((prev) => ({ ...prev, [activeTab]: JSON.stringify(data, null, 2) }))
            }
          } else {
            setContent((prev) => ({ ...prev, [activeTab]: data }))
          }
        })
        .catch(() => setContent((prev) => ({ ...prev, [activeTab]: t('status.failedToLoad') })))
        .finally(() => setLoading(false))
    }
  }, [activeTab, content, t])

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center">
          <Settings size={20} className="text-[#D1F541]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
          <p className="text-[#888888] mt-0.5 text-sm">{t('header.subtitle')}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-[#2a2a2a] overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
              activeTab === tab.key
                ? 'text-[#D1F541] border-[#D1F541]'
                : 'text-[#888888] border-transparent hover:text-[#D0D0D0] hover:border-[#2a2a2a]'
            }`}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-6">
        {activeTab === 'env' ? (
          <EnvEditor />
        ) : loading ? (
          <div className="space-y-3">
            {[...Array(10)].map((_, i) => <div key={i} className="skeleton h-5 rounded" style={{ width: `${60 + Math.random() * 40}%` }} />)}
          </div>
        ) : (
          <div className="markdown-content">
            <Markdown>{content[activeTab] || ''}</Markdown>
          </div>
        )}
      </div>
    </div>
  )
}
