import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { Shield, Plus, Pencil, Trash2, X, Check, Lock } from 'lucide-react'

interface RoleData {
  id: number
  name: string
  description: string
  permissions: Record<string, string[]>
  is_builtin: boolean
}

type Resources = Record<string, string[]>

function countPermissions(perms: Record<string, string[]>): number {
  return Object.values(perms).reduce((sum, actions) => sum + actions.length, 0)
}

export default function Roles() {
  const { t } = useTranslation('roles')
  const [roles, setRoles] = useState<RoleData[]>([])
  const [resources, setResources] = useState<Resources>({})
  const [loading, setLoading] = useState(true)
  const [editingRole, setEditingRole] = useState<RoleData | null>(null)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [editPerms, setEditPerms] = useState<Record<string, string[]>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const [rolesData, resourcesData] = await Promise.all([
        api.get('/roles'),
        api.get('/roles/resources'),
      ])
      setRoles(Array.isArray(rolesData) ? rolesData : [])
      setResources(resourcesData || {})
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openEdit = (role: RoleData) => {
    setEditingRole(role)
    setEditPerms(JSON.parse(JSON.stringify(role.permissions)))
    setNewName(role.name)
    setNewDesc(role.description || '')
    setCreating(false)
    setError('')
  }

  const openCreate = () => {
    setEditingRole(null)
    setEditPerms({})
    setNewName('')
    setNewDesc('')
    setCreating(true)
    setError('')
  }

  const closeEditor = () => {
    setEditingRole(null)
    setCreating(false)
    setError('')
  }

  const togglePerm = (resource: string, action: string) => {
    setEditPerms(prev => {
      const current = prev[resource] || []
      if (current.includes(action)) {
        const next = current.filter(a => a !== action)
        if (next.length === 0) {
          const { [resource]: _, ...rest } = prev
          return rest
        }
        return { ...prev, [resource]: next }
      }
      return { ...prev, [resource]: [...current, action] }
    })
  }

  const toggleAllResource = (resource: string) => {
    const allActions = resources[resource] || []
    const current = editPerms[resource] || []
    if (current.length === allActions.length) {
      const { [resource]: _, ...rest } = editPerms
      setEditPerms(rest)
    } else {
      setEditPerms({ ...editPerms, [resource]: [...allActions] })
    }
  }

  const handleSave = async () => {
    setError('')
    setSaving(true)
    try {
      if (creating) {
        if (!newName.trim()) { setError(t('errors.nameRequired')); setSaving(false); return }
        await api.post('/roles', {
          name: newName.trim(),
          description: newDesc.trim(),
          permissions: editPerms,
        })
      } else if (editingRole) {
        await api.put(`/roles/${editingRole.id}`, {
          name: editingRole.is_builtin ? undefined : newName.trim(),
          description: newDesc.trim(),
          permissions: editPerms,
        })
      }
      closeEditor()
      fetchData()
    } catch (ex: unknown) {
      setError(ex instanceof Error ? ex.message : t('errors.deleteFailed'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (role: RoleData) => {
    if (!confirm(t('confirms.deleteRole', { name: role.name }))) return
    try {
      await api.delete(`/roles/${role.id}`)
      fetchData()
    } catch (ex: unknown) {
      alert(ex instanceof Error ? ex.message : t('errors.deleteFailed'))
    }
  }

  const isEditing = editingRole !== null || creating

  if (loading) return (
    <div className="space-y-4">
      <div className="skeleton h-12 rounded-xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-36 rounded-xl" />)}
      </div>
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center">
            <Shield size={20} className="text-[#D1F541]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
            <p className="text-sm text-[#888888]">{t('header.subtitle', { count: roles.length })}</p>
          </div>
        </div>
        {!isEditing && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors"
          >
            <Plus size={16} /> {t('actions.newRole')}
          </button>
        )}
      </div>

      {/* Role cards */}
      {!isEditing && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {roles.map(role => {
            const permCount = countPermissions(role.permissions)
            return (
              <div key={role.id} className="bg-[#1A1A1A] rounded-xl border border-[#2a2a2a] p-5 hover:border-[#D1F541]/30 transition-all group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-[#D0D0D0] capitalize">
                      {role.is_builtin ? t(`builtinNames.${role.name}`, { defaultValue: role.name }) : role.name}
                    </h3>
                    {role.is_builtin ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border bg-[#2a2a2a]/60 border-[#2a2a2a] text-[#888888]">
                        <Lock size={8} /> {t('badges.builtin')}
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-[#D1F541]/8 border-[#D1F541]/20 text-[#D1F541]">{t('badges.custom')}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(role)}
                      className="p-1.5 rounded-lg text-[#888888] hover:text-[#D0D0D0] hover:bg-white/5 transition-colors"
                      title={t('actions.editPermissions')}
                    >
                      <Pencil size={14} />
                    </button>
                    {!role.is_builtin && (
                      <button
                        onClick={() => handleDelete(role)}
                        className="p-1.5 rounded-lg text-[#888888] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title={t('actions.delete')}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[#888888] mb-3">
                  {role.is_builtin
                    ? t(`builtinDescriptions.${role.name}`, { defaultValue: role.description || t('card.noDescription') })
                    : (role.description || t('card.noDescription'))}
                </p>

                {/* Permission count badge */}
                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(role.permissions).slice(0, 4).map(([resource, actions]) => (
                      <span key={resource} className="text-[10px] px-2 py-0.5 rounded-full bg-[#D1F541]/8 text-[#D1F541] border border-[#D1F541]/15">
                        {t(`resources.${resource}`, { defaultValue: resource })} ({actions.length})
                      </span>
                    ))}
                    {Object.keys(role.permissions).length > 4 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#2a2a2a] text-[#888888]">
                        +{Object.keys(role.permissions).length - 4}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-[#888888] bg-[#2a2a2a] px-2 py-0.5 rounded-full shrink-0 ml-2">
                    {t('card.permCount', { count: permCount })}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Permission Editor */}
      {isEditing && (
        <div className="bg-[#1A1A1A] rounded-xl border border-[#2a2a2a] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#D0D0D0]">
              {creating ? t('modal.createTitle') : t('modal.editTitle', { name: editingRole?.name })}
            </h2>
            <button onClick={closeEditor} className="text-[#888888] hover:text-[#D0D0D0] transition-colors"><X size={18} /></button>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Role info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('form.nameLabel')}</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={editingRole?.is_builtin}
                className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] disabled:opacity-50 transition-colors"
                placeholder={t('form.namePlaceholder')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#D0D0D0] mb-1">{t('form.descriptionLabel')}</label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#111111] border border-[#2a2a2a] text-[#D0D0D0] text-sm focus:outline-none focus:border-[#D1F541] transition-colors"
                placeholder={t('form.descriptionPlaceholder')}
              />
            </div>
          </div>

          {/* Permissions matrix */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-[#D0D0D0] mb-3">{t('permissions.title')}</h3>
            <div className="overflow-x-auto rounded-lg border border-[#2a2a2a]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[#888888] text-xs uppercase tracking-wider bg-[#111111]">
                    <th className="text-left py-2.5 pl-4 pr-4 font-medium">{t('permissions.columns.resource')}</th>
                    {['view', 'execute', 'manage'].map(action => (
                      <th key={action} className="text-center py-2.5 px-3 font-medium">{t(`status.${action}`, { defaultValue: action })}</th>
                    ))}
                    <th className="text-center py-2.5 px-3 font-medium">{t('permissions.columns.all')}</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(resources).map(([resource, availableActions]) => {
                    const currentPerms = editPerms[resource] || []
                    const allChecked = availableActions.length === currentPerms.length
                    return (
                      <tr key={resource} className="border-t border-[#2a2a2a]/50 hover:bg-white/[0.02] transition-colors">
                        <td className="py-2.5 pl-4 pr-4 text-[#D0D0D0] font-medium capitalize">{t(`resources.${resource}`, { defaultValue: resource })}</td>
                        {['view', 'execute', 'manage'].map(action => {
                          const available = availableActions.includes(action)
                          const checked = currentPerms.includes(action)
                          return (
                            <td key={action} className="text-center py-2.5 px-3">
                              {available ? (
                                <button
                                  onClick={() => togglePerm(resource, action)}
                                  className={`w-6 h-6 rounded border-2 flex items-center justify-center mx-auto transition-colors ${
                                    checked
                                      ? 'bg-[#D1F541] border-[#D1F541]'
                                      : 'border-[#2a2a2a] hover:border-[#888888]'
                                  }`}
                                >
                                  {checked && <Check size={14} className="text-[#111111]" />}
                                </button>
                              ) : (
                                <span className="text-[#2a2a2a]">-</span>
                              )}
                            </td>
                          )
                        })}
                        <td className="text-center py-2.5 px-3">
                          <button
                            onClick={() => toggleAllResource(resource)}
                            className={`w-6 h-6 rounded border-2 flex items-center justify-center mx-auto transition-colors ${
                              allChecked
                                ? 'bg-[#D1F541] border-[#D1F541]'
                                : 'border-[#2a2a2a] hover:border-[#888888]'
                            }`}
                          >
                            {allChecked && <Check size={14} className="text-[#111111]" />}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button
              onClick={closeEditor}
              className="px-4 py-2 rounded-lg text-[#888888] text-sm hover:text-[#D0D0D0] hover:bg-white/5 transition-colors"
            >
              {t('actions.cancel')}
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors disabled:opacity-50"
            >
              {saving ? t('actions.saving') : creating ? t('actions.create') : t('actions.save')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
