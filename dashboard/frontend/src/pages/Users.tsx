import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { Users as UsersIcon, Plus, Pencil, Trash2, X } from 'lucide-react'

interface User {
  id: string
  username: string
  email: string
  display_name: string
  role: string
  is_active: boolean
  last_login: string | null
  created_at: string
}

interface UserForm {
  username: string
  email: string
  display_name: string
  password: string
  role: string
}

const emptyForm: UserForm = { username: '', email: '', display_name: '', password: '', role: 'viewer' }

const roleBadge: Record<string, { bg: string; text: string; border: string }> = {
  admin: { bg: 'rgba(209, 245, 65,0.10)', text: '#D1F541', border: 'rgba(209, 245, 65,0.25)' },
  operator: { bg: 'rgba(96,165,250,0.10)', text: '#3498DB', border: 'rgba(96,165,250,0.25)' },
  viewer: { bg: 'rgba(102,112,133,0.15)', text: '#888888', border: 'rgba(102,112,133,0.30)' },
}

function getRoleBadge(role: string) {
  return roleBadge[role] || roleBadge.viewer
}

function getInitials(name: string) {
  return name
    .split(/[\s_-]+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('')
}

export default function UsersPage() {
  const { t } = useTranslation('users')
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<UserForm>(emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [availableRoles, setAvailableRoles] = useState<string[]>(['admin', 'operator', 'viewer'])

  const fetchUsers = useCallback(async () => {
    try {
      const [data, rolesData] = await Promise.all([
        api.get('/users'),
        api.get('/roles').catch(() => []),
      ])
      setUsers(Array.isArray(data) ? data : data.users || [])
      if (Array.isArray(rolesData) && rolesData.length > 0) {
        setAvailableRoles(rolesData.map((r: { name: string }) => r.name))
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (u: User) => {
    setEditingId(u.id)
    setForm({ username: u.username, email: u.email, display_name: u.display_name, password: '', role: u.role })
    setError('')
    setModalOpen(true)
  }

  const timeAgo = (dateStr: string | null): string => {
    if (!dateStr) return t('status.never')
    const now = Date.now()
    const then = new Date(dateStr).getTime()
    const diff = now - then
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return t('status.justNow')
    if (mins < 60) return t('status.minutesAgo', { count: mins })
    const hours = Math.floor(mins / 60)
    if (hours < 24) return t('status.hoursAgo', { count: hours })
    const days = Math.floor(hours / 24)
    if (days < 7) return t('status.daysAgo', { count: days })
    if (days < 30) return t('status.weeksAgo', { count: Math.floor(days / 7) })
    return new Date(dateStr).toLocaleDateString()
  }

  const handleSubmit = async () => {
    setError('')
    if (!form.username.trim()) { setError(t('errors.usernameRequired')); return }
    if (!editingId && form.password.length < 6) { setError(t('errors.passwordMinLength')); return }

    setSubmitting(true)
    try {
      if (editingId) {
        const body: Record<string, string> = {
          username: form.username.trim(),
          email: form.email.trim(),
          display_name: form.display_name.trim(),
          role: form.role,
        }
        if (form.password) body.password = form.password
        await api.put(`/users/${editingId}`, body)
      } else {
        await api.post('/users', {
          username: form.username.trim(),
          email: form.email.trim(),
          display_name: form.display_name.trim() || form.username.trim(),
          password: form.password,
          role: form.role,
        })
      }
      setModalOpen(false)
      fetchUsers()
    } catch (ex: unknown) {
      setError(ex instanceof Error ? ex.message : t('errors.failed'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeactivate = async (u: User) => {
    if (!confirm(t('confirms.deactivate', { username: u.username }))) return
    try {
      await api.delete(`/users/${u.id}`)
      fetchUsers()
    } catch {
      /* ignore */
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center">
            <UsersIcon size={20} className="text-[#D1F541]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
            <p className="text-sm text-[#888888]">{t('header.count', { count: users.length })}</p>
          </div>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors"
        >
          <Plus size={16} /> {t('actions.addUser')}
        </button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      ) : (
        <div className="bg-[#1A1A1A] rounded-xl border border-[#2a2a2a] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a2a] text-[#888888]">
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.user')}</th>
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.email')}</th>
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.role')}</th>
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.status')}</th>
                <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.lastLogin')}</th>
                <th className="text-right px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const rb = getRoleBadge(u.role)
                return (
                  <tr key={u.id} className="border-b border-[#2a2a2a]/50 hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                          style={{ background: rb.bg, color: rb.text, border: `1px solid ${rb.border}` }}
                        >
                          {getInitials(u.display_name || u.username)}
                        </div>
                        <div>
                          <div className="text-[#D0D0D0] font-medium">{u.display_name || u.username}</div>
                          <div className="text-[#888888] text-xs">@{u.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#888888]">{u.email || '--'}</td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                        style={{ background: rb.bg, color: rb.text, borderColor: rb.border }}
                      >
                        {t(`roles.${u.role}`, { defaultValue: u.role })}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs ${u.is_active ? 'text-[#D1F541]' : 'text-red-400'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? 'bg-[#D1F541]' : 'bg-red-400'}`} />
                        {u.is_active ? t('status.active') : t('status.inactive')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#888888] text-xs">{timeAgo(u.last_login)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(u)}
                          className="p-1.5 rounded-lg text-[#888888] hover:text-[#D0D0D0] hover:bg-white/5 transition-colors"
                          title={t('actions.edit')}
                        >
                          <Pencil size={14} />
                        </button>
                        {u.is_active && (
                          <button
                            onClick={() => handleDeactivate(u)}
                            className="p-1.5 rounded-lg text-[#888888] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title={t('actions.deactivate')}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[#888888]">{t('empty')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="bg-[#1A1A1A] rounded-2xl border border-[#2a2a2a] p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#D0D0D0]">{editingId ? t('modal.editTitle') : t('modal.createTitle')}</h2>
              <button onClick={() => setModalOpen(false)} className="text-[#888888] hover:text-[#D0D0D0] transition-colors"><X size={18} /></button>
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('form.username')}</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('form.email')}</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('form.displayName')}</label>
                <input
                  type="text"
                  value={form.display_name}
                  onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1">
                  {t('form.password')} {editingId && <span className="text-[#888888]">{t('form.passwordHint')}</span>}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('form.role')}</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                >
                  {availableRoles.map(r => (
                    <option key={r} value={r}>{t(`roles.${r}`, { defaultValue: r.charAt(0).toUpperCase() + r.slice(1) })}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg text-[#888888] text-sm hover:text-[#D0D0D0] hover:bg-white/5 transition-colors"
              >
                {t('actions.cancel')}
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors disabled:opacity-50"
              >
                {submitting ? t('actions.saving') : editingId ? t('actions.saveChanges') : t('actions.createUser')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
