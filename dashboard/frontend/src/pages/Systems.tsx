import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { ExternalLink, Play, Square, RefreshCw, Plus, Pencil, Trash2, X, Monitor, Container, Globe, AppWindow } from 'lucide-react'
import { api } from '../lib/api'

interface SystemApp {
  id: number
  name: string
  description: string
  url: string
  container: string
  icon: string
  type: string
  running: boolean | null
  status_detail: string
}

interface SystemForm {
  name: string
  description: string
  url: string
  container: string
  icon: string
  type: string
}

const emptyForm: SystemForm = { name: '', description: '', url: '', container: '', icon: '📦', type: 'docker' }

const ICONS = ['📦', '🌐', '🚀', '🏥', '🎤', '📊', '🔧', '💬', '🤖', '📱', '🎮', '🛒']

const TYPE_CONFIG: Record<string, { icon: typeof Container; labelKey: string; bg: string; text: string; border: string }> = {
  docker: { icon: Container, labelKey: 'types.docker', bg: 'rgba(96,165,250,0.10)', text: '#3498DB', border: 'rgba(96,165,250,0.25)' },
  external: { icon: Globe, labelKey: 'types.external', bg: 'rgba(168,85,247,0.10)', text: '#D1F541', border: 'rgba(168,85,247,0.25)' },
  iframe: { icon: AppWindow, labelKey: 'types.iframe', bg: 'rgba(251,191,36,0.10)', text: '#E67E22', border: 'rgba(251,191,36,0.25)' },
}

function getTypeConfig(type: string) {
  return TYPE_CONFIG[type] || TYPE_CONFIG.docker
}

export default function Systems() {
  const { t } = useTranslation('systems')
  const [apps, setApps] = useState<SystemApp[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [viewApp, setViewApp] = useState<SystemApp | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<SystemForm>(emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchApps = useCallback(() => {
    api.get('/systems')
      .then((data: SystemApp[]) => setApps(Array.isArray(data) ? data : []))
      .catch(() => setApps([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchApps() }, [fetchApps])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (app: SystemApp) => {
    setEditingId(app.id)
    setForm({
      name: app.name,
      description: app.description || '',
      url: app.url || '',
      container: app.container || '',
      icon: app.icon || '📦',
      type: app.type || 'docker',
    })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async () => {
    setError('')
    if (!form.name.trim()) { setError(t('errors.nameRequired')); return }
    setSubmitting(true)
    try {
      if (editingId) {
        await api.put(`/systems/${editingId}`, form)
      } else {
        await api.post('/systems', form)
      }
      setModalOpen(false)
      fetchApps()
    } catch (ex: unknown) {
      setError(ex instanceof Error ? ex.message : t('errors.failed'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (app: SystemApp) => {
    if (!confirm(t('confirm.delete', { name: app.name }))) return
    try {
      await api.delete(`/systems/${app.id}`)
      fetchApps()
    } catch { /* ignore */ }
  }

  const handleAction = async (app: SystemApp, action: 'start' | 'stop' | 'update') => {
    setActionLoading(app.id)
    try {
      await api.post(`/systems/${app.id}/${action}`)
      setTimeout(() => { fetchApps(); setActionLoading(null) }, 2000)
    } catch {
      setActionLoading(null)
    }
  }

  if (viewApp) {
    return (
      <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setViewApp(null)} className="text-[#D1F541] text-sm hover:underline">
              &larr; {t('actions.back')}
            </button>
            <h1 className="text-xl font-bold text-[#D0D0D0]">{viewApp.name}</h1>
            {viewApp.running !== null && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${viewApp.running ? 'bg-[#D1F541]/10 text-[#D1F541]' : 'bg-red-500/10 text-red-400'}`}>
                {viewApp.running ? t('status.running') : t('status.stopped')}
              </span>
            )}
          </div>
          <a href={viewApp.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-[#888888] hover:text-[#D1F541] transition-colors">
            {t('actions.openInNewTab')} <ExternalLink size={12} />
          </a>
        </div>
        <div className="flex-1 bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl overflow-hidden">
          <iframe src={viewApp.url} className="w-full h-full border-0" title={viewApp.name} />
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
          <p className="text-[#888888] mt-1">{t('header.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setLoading(true); fetchApps() }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#2a2a2a] bg-[#1A1A1A] text-[#888888] hover:text-[#D1F541] hover:border-[#D1F541]/30 transition-colors"
          >
            <RefreshCw size={16} /> {t('actions.refresh')}
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors"
          >
            <Plus size={16} /> {t('actions.addSystem')}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
      ) : apps.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center mx-auto mb-4">
            <Monitor size={28} className="text-[#888888]" />
          </div>
          <p className="text-[#888888] mb-4">{t('empty.message')}</p>
          <button onClick={openCreate} className="text-[#D1F541] text-sm hover:underline">
            {t('empty.addFirst')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map(app => {
            const tc = getTypeConfig(app.type)
            const TypeIcon = tc.icon
            return (
              <div key={app.id} className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#D1F541]/30 transition-all group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl" style={{ background: tc.bg, border: `1px solid ${tc.border}` }}>
                      {app.icon || <TypeIcon size={20} style={{ color: tc.text }} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-[15px] font-semibold text-[#D0D0D0]">{app.name}</h3>
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border"
                          style={{ background: tc.bg, color: tc.text, borderColor: tc.border }}
                        >
                          <TypeIcon size={10} />
                          {t(tc.labelKey)}
                        </span>
                      </div>
                      <p className="text-sm text-[#888888] mt-0.5">{app.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status */}
                    {app.running !== null && (
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                        app.running ? 'bg-[#D1F541]/10 text-[#D1F541]' : 'bg-red-500/10 text-red-400'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${app.running ? 'bg-[#D1F541] animate-pulse' : 'bg-red-400'}`} />
                        {t(`status.${app.running ? 'running' : 'stopped'}`, { defaultValue: app.running ? 'Running' : 'Stopped' })}
                      </span>
                    )}

                    {/* Open */}
                    {app.url && (
                      <button
                        onClick={() => setViewApp(app)}
                        className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-[#D1F541]/10 text-[#D1F541] hover:bg-[#D1F541]/20 border border-[#D1F541]/20 transition-colors font-medium"
                      >
                        <ExternalLink size={13} /> {t('actions.open')}
                      </button>
                    )}

                    {/* Docker actions */}
                    {app.container && (
                      <>
                        <button
                          onClick={() => handleAction(app, 'update')}
                          disabled={actionLoading === app.id}
                          className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[#3498DB]/10 text-[#3498DB] hover:bg-[#3498DB]/20 border border-[#3498DB]/20 transition-colors disabled:opacity-50"
                        >
                          {actionLoading === app.id ? <RefreshCw size={13} className="animate-spin" /> : <RefreshCw size={13} />} {t('actions.update')}
                        </button>

                        <button
                          onClick={() => handleAction(app, app.running ? 'stop' : 'start')}
                          disabled={actionLoading === app.id}
                          className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 border ${
                            app.running
                              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/20'
                              : 'bg-[#D1F541]/10 text-[#D1F541] hover:bg-[#D1F541]/20 border-[#D1F541]/20'
                          }`}
                        >
                          {app.running
                            ? <><Square size={13} /> {t('actions.stop')}</>
                            : <><Play size={13} /> {t('actions.start')}</>}
                        </button>
                      </>
                    )}

                    {/* Edit / Delete */}
                    <button onClick={() => openEdit(app)} className="p-1.5 rounded-lg text-[#888888] hover:text-[#D0D0D0] hover:bg-white/5 transition-colors" title={t('actions.edit')}>
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(app)} className="p-1.5 rounded-lg text-[#888888] hover:text-red-400 hover:bg-red-500/10 transition-colors" title={t('actions.delete')}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Details */}
                <div className="mt-4 pt-3 border-t border-[#2a2a2a]/60 flex items-center gap-4 text-xs text-[#888888]">
                  {app.container && (
                    <span>{t('details.container')}: <code className="text-[#D0D0D0] bg-black/30 px-1.5 py-0.5 rounded font-mono">{app.container}</code></span>
                  )}
                  {app.url && (
                    <span>{t('details.url')}: <a href={app.url} target="_blank" rel="noopener noreferrer" className="text-[#D1F541] hover:underline">{app.url}</a></span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="bg-[#1A1A1A] rounded-2xl border border-[#2a2a2a] p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#D0D0D0]">{editingId ? t('modal.titleEdit') : t('modal.titleAdd')}</h2>
              <button onClick={() => setModalOpen(false)} className="text-[#888888] hover:text-[#D0D0D0] transition-colors"><X size={18} /></button>
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>
            )}

            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('modal.fields.name')}</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                    placeholder={t('modal.fields.namePlaceholder')} />
                </div>
                <div className="w-20">
                  <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('modal.fields.icon')}</label>
                  <div className="relative">
                    <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}
                      className="w-full px-2 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-white text-lg text-center focus:outline-none focus:border-[#D1F541] appearance-none transition-colors">
                      {ICONS.map(i => <option key={i} value={i}>{i}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('modal.fields.description')}</label>
                <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                  placeholder={t('modal.fields.descriptionPlaceholder')} />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('modal.fields.url')}</label>
                <input type="text" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                  placeholder={t('modal.fields.urlPlaceholder')} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('modal.fields.dockerContainer')}</label>
                  <input type="text" value={form.container} onChange={(e) => setForm({ ...form, container: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                    placeholder={t('modal.fields.dockerContainerPlaceholder')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('modal.fields.type')}</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors">
                    <option value="docker">{t('types.docker')}</option>
                    <option value="external">{t('types.external')}</option>
                    <option value="iframe">{t('types.iframe')}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg text-[#888888] text-sm hover:text-[#D0D0D0] hover:bg-white/5 transition-colors">
                {t('actions.cancel')}
              </button>
              <button onClick={handleSubmit} disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors disabled:opacity-50">
                {submitting ? t('actions.saving') : editingId ? t('actions.save') : t('actions.addSystemSubmit')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
