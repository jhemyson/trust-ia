import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CalendarClock, Plus, Play, X, Eye, RefreshCw, Pencil, Trash2 } from 'lucide-react'
import { api } from '../lib/api'

interface Task {
  id: number
  name: string
  description: string | null
  type: string
  payload: string
  agent: string | null
  scheduled_at: string
  status: string
  created_at: string
  started_at: string | null
  completed_at: string | null
  result_summary: string | null
  error: string | null
  created_by: number | null
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  pending: { bg: 'bg-yellow-500/10 border-yellow-500/20', text: 'text-yellow-400', dot: 'bg-yellow-400' },
  running: { bg: 'bg-[#3498DB]/10 border-[#3498DB]/20', text: 'text-[#3498DB]', dot: 'bg-[#3498DB] animate-pulse' },
  completed: { bg: 'bg-[#D1F541]/10 border-[#D1F541]/20', text: 'text-[#D1F541]', dot: 'bg-[#D1F541]' },
  failed: { bg: 'bg-red-500/10 border-red-500/20', text: 'text-red-400', dot: 'bg-red-400' },
  cancelled: { bg: 'bg-[#888888]/10 border-[#888888]/20', text: 'text-[#888888]', dot: 'bg-[#888888]' },
}

const TYPE_STYLES: Record<string, string> = {
  skill: 'bg-[#D1F541]/10 border-[#D1F541]/20 text-[#D1F541]',
  prompt: 'bg-[#3498DB]/10 border-[#3498DB]/20 text-[#3498DB]',
  script: 'bg-orange-500/10 border-orange-500/20 text-orange-400',
}

const AGENTS = [
  '', 'clawdia-assistant', 'flux-financeiro', 'atlas-project', 'kai-personal-assistant',
  'pulse-community', 'sage-strategy', 'pixel-social-media', 'nex-comercial', 'mentor-courses',
]

function getAgentLabels(t: (key: string) => string): Record<string, string> {
  return {
    '': t('form.noAgent'),
    'clawdia-assistant': '@clawdia',
    'flux-financeiro': '@flux',
    'atlas-project': '@atlas',
    'kai-personal-assistant': '@kai',
    'pulse-community': '@pulse',
    'sage-strategy': '@sage',
    'pixel-social-media': '@pixel',
    'nex-comercial': '@nex',
    'mentor-courses': '@mentor',
  }
}

function formatDate(iso: string | null): string {
  if (!iso) return '--'
  const d = new Date(iso)
  return d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const emptyForm = { name: '', description: '', type: 'skill', payload: '', agent: '', scheduled_at: '' }

export default function Tasks() {
  const { t } = useTranslation('tasks')
  const AGENT_LABELS = getAgentLabels(t)
  const [tasks, setTasks] = useState<Task[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('')
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [viewTask, setViewTask] = useState<Task | null>(null)

  const fetchTasks = () => {
    const params = filter ? `?status=${filter}` : ''
    api.get(`/tasks${params}`)
      .then((data) => {
        setTasks(data.tasks || [])
        setTotal(data.total || 0)
      })
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchTasks() }, [filter])

  const openCreate = () => {
    setEditingTask(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (task: Task) => {
    setEditingTask(task)
    setForm({
      name: task.name,
      description: task.description || '',
      type: task.type,
      payload: task.payload,
      agent: task.agent || '',
      scheduled_at: task.scheduled_at ? task.scheduled_at.slice(0, 16) : '',
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const body = {
        ...form,
        scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : '',
        agent: form.agent || null,
        description: form.description || null,
      }
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, body)
      } else {
        await api.post('/tasks', body)
      }
      setShowModal(false)
      setLoading(true)
      fetchTasks()
    } catch (e) {
      alert(`Error: ${e}`)
    }
    setSaving(false)
  }

  const handleCancel = async (id: number) => {
    if (!confirm(t('confirms.cancelTask'))) return
    try {
      await api.delete(`/tasks/${id}`)
      fetchTasks()
    } catch (e) {
      alert(`Error: ${e}`)
    }
  }

  const handleRunNow = async (id: number) => {
    try {
      await api.post(`/tasks/${id}/run`)
      fetchTasks()
    } catch (e) {
      alert(`Error: ${e}`)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm(t('confirms.deleteTask'))) return
    try {
      await api.delete(`/tasks/${id}`)
      fetchTasks()
    } catch (e) {
      alert(`Error: ${e}`)
    }
  }

  const filters = [
    { labelKey: 'filters.all', value: '' },
    { labelKey: 'filters.pending', value: 'pending' },
    { labelKey: 'filters.running', value: 'running' },
    { labelKey: 'filters.completed', value: 'completed' },
    { labelKey: 'filters.failed', value: 'failed' },
  ]

  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
        </div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center">
            <CalendarClock size={20} className="text-[#D1F541]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
            <p className="text-[#888888] mt-0.5 text-sm">{t('header.subtitle')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setLoading(true); fetchTasks() }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#2a2a2a] bg-[#1A1A1A] text-[#888888] hover:text-[#D1F541] hover:border-[#D1F541]/30 transition-colors"
            title={t('actions.refresh')}
          >
            <RefreshCw size={16} />
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D1F541]/10 border border-[#D1F541]/20 text-[#D1F541] hover:bg-[#D1F541]/20 transition-colors font-medium text-sm"
          >
            <Plus size={16} /> {t('actions.newTask')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 mb-4">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => { setFilter(f.value); setLoading(true) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              filter === f.value
                ? 'bg-[#D1F541]/10 border-[#D1F541]/20 text-[#D1F541]'
                : 'bg-[#1A1A1A] border-[#2a2a2a] text-[#888888] hover:text-[#D0D0D0] hover:border-[#2a2a2a]'
            }`}
          >
            {t(f.labelKey)}
          </button>
        ))}
        <span className="text-[11px] text-[#888888] ml-2">{t('filters.taskCount', { count: total })}</span>
      </div>

      {/* Table */}
      {tasks.length === 0 ? (
        <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-12 text-center">
          <CalendarClock size={32} className="text-[#888888] mx-auto mb-3" />
          <p className="text-[#888888] text-sm">{t('empty.noTasks')}</p>
          <button onClick={openCreate} className="mt-3 text-[#D1F541] text-sm hover:underline">
            {t('empty.createFirst')}
          </button>
        </div>
      ) : (
        <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[#888888] text-xs uppercase tracking-wider bg-[#111111]/50 border-b border-[#2a2a2a]">
                <th className="text-left p-4 font-medium">{t('columns.task')}</th>
                <th className="text-left p-4 font-medium">{t('columns.type')}</th>
                <th className="text-left p-4 font-medium">{t('columns.agent')}</th>
                <th className="text-left p-4 font-medium">{t('columns.scheduled')}</th>
                <th className="text-left p-4 font-medium">{t('columns.status')}</th>
                <th className="text-right p-4 font-medium">{t('columns.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => {
                const st = STATUS_STYLES[task.status] || STATUS_STYLES.pending
                return (
                  <tr key={task.id} className="border-t border-[#2a2a2a]/50 hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <div className="text-[#D0D0D0] font-medium">{task.name}</div>
                      {task.description && (
                        <div className="text-[#888888] text-xs mt-0.5 truncate max-w-[300px]">{task.description}</div>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex text-[10px] font-medium px-2 py-0.5 rounded-full border ${TYPE_STYLES[task.type] || ''}`}>
                        {task.type}
                      </span>
                    </td>
                    <td className="p-4">
                      {task.agent ? (
                        <span className="inline-flex text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#D1F541]/8 border border-[#D1F541]/20 text-[#D1F541]">
                          {AGENT_LABELS[task.agent] || `@${task.agent}`}
                        </span>
                      ) : (
                        <span className="text-[#888888]">--</span>
                      )}
                    </td>
                    <td className="p-4 text-[#D0D0D0] text-xs font-mono">{formatDate(task.scheduled_at)}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${st.bg} ${st.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {t(`status.${task.status}`, { defaultValue: task.status })}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 justify-end">
                        {task.status === 'pending' && (
                          <>
                            <button onClick={() => handleRunNow(task.id)} className="p-1.5 rounded-lg hover:bg-[#D1F541]/10 text-[#888888] hover:text-[#D1F541] transition-colors" title={t('actions.runNow')}>
                              <Play size={14} />
                            </button>
                            <button onClick={() => openEdit(task)} className="p-1.5 rounded-lg hover:bg-white/5 text-[#888888] hover:text-[#D0D0D0] transition-colors" title={t('actions.edit')}>
                              <Pencil size={14} />
                            </button>
                            <button onClick={() => handleCancel(task.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#888888] hover:text-red-400 transition-colors" title={t('actions.cancel')}>
                              <X size={14} />
                            </button>
                          </>
                        )}
                        {(task.status === 'completed' || task.status === 'failed') && (
                          <>
                            <button onClick={() => setViewTask(task)} className="p-1.5 rounded-lg hover:bg-white/5 text-[#888888] hover:text-[#D0D0D0] transition-colors" title={t('actions.viewResult')}>
                              <Eye size={14} />
                            </button>
                            <button onClick={() => handleDelete(task.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#888888] hover:text-red-400 transition-colors" title={t('actions.delete')}>
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                        {task.status === 'failed' && (
                          <button onClick={() => handleRunNow(task.id)} className="p-1.5 rounded-lg hover:bg-[#D1F541]/10 text-[#888888] hover:text-[#D1F541] transition-colors" title={t('actions.retry')}>
                            <RefreshCw size={14} />
                          </button>
                        )}
                        {task.status === 'cancelled' && (
                          <button onClick={() => handleDelete(task.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#888888] hover:text-red-400 transition-colors" title={t('actions.delete')}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2a2a]">
              <h2 className="text-lg font-semibold text-[#D0D0D0]">
                {editingTask ? t('modal.titleEdit') : t('modal.titleCreate')}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-white/5 text-[#888888] hover:text-[#D0D0D0]">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#888888] mb-1.5">{t('form.name')} *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t('form.namePlaceholder')}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#2a2a2a] rounded-lg text-sm text-[#D0D0D0] placeholder-[#888888] focus:border-[#D1F541]/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#888888] mb-1.5">{t('form.description')}</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder={t('form.descriptionPlaceholder')}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#2a2a2a] rounded-lg text-sm text-[#D0D0D0] placeholder-[#888888] focus:border-[#D1F541]/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#888888] mb-1.5">{t('form.type')} *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 bg-[#111111] border border-[#2a2a2a] rounded-lg text-sm text-[#D0D0D0] focus:border-[#D1F541]/50 focus:outline-none"
                  >
                    <option value="skill">{t('typeOptions.skill')}</option>
                    <option value="prompt">{t('typeOptions.prompt')}</option>
                    <option value="script">{t('typeOptions.script')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#888888] mb-1.5">{t('form.agent')}</label>
                  <select
                    value={form.agent}
                    onChange={(e) => setForm({ ...form, agent: e.target.value })}
                    className="w-full px-3 py-2 bg-[#111111] border border-[#2a2a2a] rounded-lg text-sm text-[#D0D0D0] focus:border-[#D1F541]/50 focus:outline-none"
                  >
                    {AGENTS.map((a) => (
                      <option key={a} value={a}>{AGENT_LABELS[a] || a}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#888888] mb-1.5">
                  {form.type === 'skill'
                    ? t('form.payloadLabelSkill')
                    : form.type === 'prompt'
                      ? t('form.payloadLabelPrompt')
                      : t('form.payloadLabelScript')} *
                </label>
                <textarea
                  value={form.payload}
                  onChange={(e) => setForm({ ...form, payload: e.target.value })}
                  placeholder={
                    form.type === 'skill' ? t('form.payloadPlaceholderSkill')
                      : form.type === 'prompt' ? t('form.payloadPlaceholderPrompt')
                        : t('form.payloadPlaceholderScript')
                  }
                  rows={3}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#2a2a2a] rounded-lg text-sm text-[#D0D0D0] placeholder-[#888888] focus:border-[#D1F541]/50 focus:outline-none font-mono resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#888888] mb-1.5">{t('form.scheduledAt')} *</label>
                <input
                  type="datetime-local"
                  value={form.scheduled_at}
                  onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
                  className="w-full px-3 py-2 bg-[#111111] border border-[#2a2a2a] rounded-lg text-sm text-[#D0D0D0] focus:border-[#D1F541]/50 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#2a2a2a]">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg border border-[#2a2a2a] text-[#888888] hover:text-[#D0D0D0] hover:border-[#2a2a2a] transition-colors text-sm"
              >
                {t('actions.cancel')}
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.payload || !form.scheduled_at}
                className="px-4 py-2 rounded-lg bg-[#D1F541]/10 border border-[#D1F541]/20 text-[#D1F541] hover:bg-[#D1F541]/20 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? t('actions.saving') : editingTask ? t('actions.update') : t('actions.schedule')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Result Modal */}
      {viewTask && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setViewTask(null)}>
          <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2a2a]">
              <div>
                <h2 className="text-lg font-semibold text-[#D0D0D0]">{viewTask.name}</h2>
                <p className="text-xs text-[#888888] mt-0.5">
                  {t('result.completedAt', { status: viewTask.status === 'completed' ? t('status.completed') : t('status.failed'), date: formatDate(viewTask.completed_at) })}
                  {viewTask.started_at && viewTask.completed_at && (
                    <> — {Math.round((new Date(viewTask.completed_at).getTime() - new Date(viewTask.started_at).getTime()) / 1000)}s</>
                  )}
                </p>
              </div>
              <button onClick={() => setViewTask(null)} className="p-1 rounded-lg hover:bg-white/5 text-[#888888] hover:text-[#D0D0D0]">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#888888] mb-1">{t('result.payload')}</label>
                <pre className="text-xs text-[#D0D0D0] bg-[#111111] border border-[#2a2a2a] rounded-lg p-3 whitespace-pre-wrap font-mono">{viewTask.payload}</pre>
              </div>

              {viewTask.result_summary && (
                <div>
                  <label className="block text-xs font-medium text-[#D1F541] mb-1">{t('result.result')}</label>
                  <pre className="text-xs text-[#D0D0D0] bg-[#111111] border border-[#2a2a2a] rounded-lg p-3 whitespace-pre-wrap font-mono max-h-64 overflow-y-auto">{viewTask.result_summary}</pre>
                </div>
              )}

              {viewTask.error && (
                <div>
                  <label className="block text-xs font-medium text-red-400 mb-1">{t('result.error')}</label>
                  <pre className="text-xs text-red-300 bg-red-500/5 border border-red-500/20 rounded-lg p-3 whitespace-pre-wrap font-mono max-h-48 overflow-y-auto">{viewTask.error}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
