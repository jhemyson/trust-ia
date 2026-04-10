import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Bell, HelpCircle, Search, Settings, User as UserIcon, LogOut, CheckCircle2, AlertCircle, Clock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'

interface Task {
  id: number
  name: string
  status: string
  scheduled_at: string
  agent: string | null
  error: string | null
}

const ACTIVE_STATUSES = new Set(['pending', 'running', 'failed'])

const STATUS_ICON: Record<string, { icon: typeof Clock; color: string }> = {
  pending: { icon: Clock, color: 'text-yellow-400' },
  running: { icon: Clock, color: 'text-[#3498DB]' },
  failed: { icon: AlertCircle, color: 'text-red-400' },
  completed: { icon: CheckCircle2, color: 'text-[#D1F541]' },
}

function routeTitleKey(pathname: string): string {
  if (pathname === '/') return 'sidebar.items.overview'
  const segment = pathname.split('/').filter(Boolean)[0] ?? ''
  const map: Record<string, string> = {
    agents: 'sidebar.items.agents',
    skills: 'sidebar.items.skills',
    routines: 'sidebar.items.routines',
    tasks: 'sidebar.items.tasks',
    templates: 'sidebar.items.templates',
    workspace: 'sidebar.items.workspace',
    memory: 'sidebar.items.memory',
    mempalace: 'sidebar.items.knowledge',
    files: 'sidebar.items.files',
    costs: 'sidebar.items.costs',
    systems: 'sidebar.items.systems',
    integrations: 'sidebar.items.integrations',
    scheduler: 'sidebar.items.services',
    config: 'sidebar.items.config',
    users: 'sidebar.items.users',
    roles: 'sidebar.items.roles',
    audit: 'sidebar.items.auditLog',
    docs: 'sidebar.items.docs',
    chat: 'sidebar.items.chat',
  }
  return map[segment] ?? 'sidebar.items.overview'
}

export default function Topbar() {
  const { t } = useTranslation('common')
  const { user, logout, hasPermission } = useAuth()
  const location = useLocation()

  const [tasks, setTasks] = useState<Task[]>([])
  const [notifOpen, setNotifOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)

  const notifRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)

  const canViewTasks = hasPermission('tasks', 'view')

  // Fetch recent tasks to feed the bell — poll every 60s
  useEffect(() => {
    if (!canViewTasks) return
    let cancelled = false

    const load = async () => {
      try {
        const data = await api.get('/tasks?per_page=20')
        if (!cancelled) setTasks(Array.isArray(data?.tasks) ? data.tasks : [])
      } catch {
        if (!cancelled) setTasks([])
      }
    }

    load()
    const id = window.setInterval(load, 60_000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [canViewTasks])

  // Close dropdowns on outside click
  useEffect(() => {
    if (!notifOpen && !userOpen) return
    const handler = (e: MouseEvent) => {
      const target = e.target as Node
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false)
      if (userOpen && userRef.current && !userRef.current.contains(target)) setUserOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [notifOpen, userOpen])

  const activeNotifications = useMemo(
    () => tasks.filter((task) => ACTIVE_STATUSES.has(task.status)).slice(0, 8),
    [tasks],
  )
  const unreadCount = activeNotifications.length

  const titleKey = routeTitleKey(location.pathname)

  // Troca de idioma desabilitada temporariamente — pt-BR apenas.
  // Os arquivos de tradução EN permanecem no repo para reativação futura.

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 h-14 px-4 lg:px-6 bg-[#111111]/90 backdrop-blur border-b border-[#2a2a2a] pl-14 lg:pl-6">
      {/* Page title */}
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold text-[#D0D0D0] truncate">{t(titleKey)}</h2>
      </div>

      {/* Search (visual stub, ready for command palette) */}
      <div className="hidden md:flex items-center gap-2 h-9 px-3 rounded-lg bg-[#1A1A1A] border border-[#2a2a2a] text-[#888888] w-64">
        <Search size={14} />
        <span className="text-xs select-none">{t('topbar.searchPlaceholder')}</span>
      </div>

      {/* Help */}
      <Link
        to="/docs"
        title={t('topbar.help')}
        className="h-9 w-9 flex items-center justify-center rounded-lg text-[#888888] hover:text-[#D0D0D0] hover:bg-white/5 transition-colors"
      >
        <HelpCircle size={18} />
      </Link>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={() => {
            setNotifOpen((v) => !v)
            setUserOpen(false)
          }}
          title={t('topbar.notifications')}
          className="relative h-9 w-9 flex items-center justify-center rounded-lg text-[#888888] hover:text-[#D0D0D0] hover:bg-white/5 transition-colors"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D1F541] text-[#111111] text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 mt-2 w-80 rounded-lg bg-[#0a0a0a] border border-[#2a2a2a] shadow-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#2a2a2a] flex items-center justify-between">
              <span className="text-sm font-semibold text-white">{t('topbar.notifications')}</span>
              <span className="text-[10px] text-[#888888] uppercase tracking-wider">
                {unreadCount} {t('topbar.active')}
              </span>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {!canViewTasks && (
                <div className="px-4 py-8 text-center text-xs text-[#888888]">
                  {t('topbar.empty')}
                </div>
              )}
              {canViewTasks && activeNotifications.length === 0 && (
                <div className="px-4 py-8 text-center text-xs text-[#888888]">
                  {t('topbar.empty')}
                </div>
              )}
              {canViewTasks && activeNotifications.map((task) => {
                const style = STATUS_ICON[task.status] ?? STATUS_ICON.pending
                const Icon = style.icon
                return (
                  <Link
                    key={task.id}
                    to="/tasks"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 border-b border-[#2a2a2a]/50 last:border-b-0 transition-colors"
                  >
                    <Icon size={14} className={`${style.color} mt-0.5 shrink-0`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#D0D0D0] truncate">{task.name}</p>
                      <p className="text-[10px] text-[#888888] mt-0.5">
                        {task.agent ? `@${task.agent.split('-')[0]} · ` : ''}
                        <span className={style.color}>{t(`topbar.status.${task.status}`, task.status)}</span>
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>

            {canViewTasks && (
              <Link
                to="/tasks"
                onClick={() => setNotifOpen(false)}
                className="block px-4 py-2.5 text-center text-xs font-medium text-[#D1F541] hover:bg-[#D1F541]/10 border-t border-[#2a2a2a] transition-colors"
              >
                {t('topbar.viewAll')}
              </Link>
            )}
          </div>
        )}
      </div>

      {/* User menu */}
      {user && (
        <div className="relative" ref={userRef}>
          <button
            onClick={() => {
              setUserOpen((v) => !v)
              setNotifOpen(false)
            }}
            className="h-9 flex items-center gap-2 pl-1 pr-2 rounded-full hover:bg-white/5 transition-colors"
          >
            <span className="h-8 w-8 rounded-full bg-[#D1F541]/20 text-[#D1F541] flex items-center justify-center text-sm font-bold">
              {(user.display_name || user.username).charAt(0).toUpperCase()}
            </span>
            <span className="hidden md:flex flex-col items-start leading-tight min-w-0 max-w-[140px]">
              <span className="text-xs font-medium text-[#D0D0D0] truncate w-full">
                {user.display_name || user.username}
              </span>
              <span className="text-[10px] text-[#888888] truncate w-full">
                {t(`sidebar.roles.${user.role}`, user.role)}
              </span>
            </span>
          </button>

          {userOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-lg bg-[#0a0a0a] border border-[#2a2a2a] shadow-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#2a2a2a]">
                <p className="text-sm text-white font-medium truncate">{user.display_name || user.username}</p>
                <p className="text-[11px] text-[#888888] truncate">{t(`sidebar.roles.${user.role}`, user.role)}</p>
              </div>
              <Link
                to="/config"
                onClick={() => setUserOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 text-xs text-[#D0D0D0] hover:bg-white/5 transition-colors"
              >
                <Settings size={14} />
                {t('sidebar.items.config')}
              </Link>
              {hasPermission('users', 'view') && (
                <Link
                  to="/users"
                  onClick={() => setUserOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-xs text-[#D0D0D0] hover:bg-white/5 transition-colors"
                >
                  <UserIcon size={14} />
                  {t('sidebar.items.users')}
                </Link>
              )}
              <button
                onClick={() => {
                  setUserOpen(false)
                  logout()
                }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-red-400 hover:bg-red-500/10 border-t border-[#2a2a2a] transition-colors"
              >
                <LogOut size={14} />
                {t('sidebar.logout')}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
