import { useState, useCallback } from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Bot, Clock, Zap, Layout, Calendar, CalendarClock,
  Brain, Plug, DollarSign, Settings, FolderOpen, MessageSquare,
  Monitor, Users, ScrollText, Menu, X, Shield, BookOpen, Library,
  ChevronDown,
} from 'lucide-react'

interface NavItem {
  to: string
  labelKey: string
  icon: React.ComponentType<{ size?: number }>
  resource: string | null
  desktopOnly?: boolean
}

interface NavGroup {
  key: string
  labelKey: string
  collapsible: boolean
  adminOnly?: boolean
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    key: 'main',
    labelKey: 'sidebar.groups.main',
    collapsible: false,
    items: [
      { to: '/', labelKey: 'sidebar.items.overview', icon: LayoutDashboard, resource: null },
      { to: '/chat', labelKey: 'sidebar.items.chat', icon: MessageSquare, resource: 'chat', desktopOnly: true },
    ],
  },
  {
    key: 'operations',
    labelKey: 'sidebar.groups.operations',
    collapsible: true,
    items: [
      { to: '/agents', labelKey: 'sidebar.items.agents', icon: Bot, resource: 'agents' },
      { to: '/skills', labelKey: 'sidebar.items.skills', icon: Zap, resource: 'skills' },
      { to: '/routines', labelKey: 'sidebar.items.routines', icon: Clock, resource: 'routines' },
      { to: '/tasks', labelKey: 'sidebar.items.tasks', icon: CalendarClock, resource: 'tasks' },
      { to: '/templates', labelKey: 'sidebar.items.templates', icon: Layout, resource: 'templates' },
    ],
  },
  {
    key: 'data',
    labelKey: 'sidebar.groups.data',
    collapsible: true,
    items: [
      { to: '/workspace', labelKey: 'sidebar.items.workspace', icon: FolderOpen, resource: 'reports' },
      { to: '/memory', labelKey: 'sidebar.items.memory', icon: Brain, resource: 'memory' },
      { to: '/mempalace', labelKey: 'sidebar.items.knowledge', icon: Library, resource: 'mempalace' },
      { to: '/files', labelKey: 'sidebar.items.files', icon: FolderOpen, resource: 'files' },
      { to: '/costs', labelKey: 'sidebar.items.costs', icon: DollarSign, resource: 'costs' },
    ],
  },
  {
    key: 'system',
    labelKey: 'sidebar.groups.system',
    collapsible: true,
    items: [
      { to: '/systems', labelKey: 'sidebar.items.systems', icon: Monitor, resource: 'systems' },
      { to: '/integrations', labelKey: 'sidebar.items.integrations', icon: Plug, resource: 'integrations' },
      { to: '/scheduler', labelKey: 'sidebar.items.services', icon: Calendar, resource: 'scheduler' },
      { to: '/config', labelKey: 'sidebar.items.config', icon: Settings, resource: 'config' },
    ],
  },
  {
    key: 'admin',
    labelKey: 'sidebar.groups.admin',
    collapsible: true,
    adminOnly: true,
    items: [
      { to: '/users', labelKey: 'sidebar.items.users', icon: Users, resource: 'users' },
      { to: '/roles', labelKey: 'sidebar.items.roles', icon: Shield, resource: 'users' },
      { to: '/audit', labelKey: 'sidebar.items.auditLog', icon: ScrollText, resource: 'audit' },
    ],
  },
]

const STORAGE_KEY = 'sidebar-collapsed-groups'

function loadCollapsedState(): Record<string, boolean> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return {}
}

function saveCollapsedState(state: Record<string, boolean>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {}
}

export default function Sidebar() {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(loadCollapsedState)

  const toggleGroup = useCallback((key: string) => {
    setCollapsed((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      saveCollapsedState(next)
      return next
    })
  }, [])

  const renderLink = (item: NavItem) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.to === '/'}
      onClick={() => setMobileOpen(false)}
      className={({ isActive }) =>
        `items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          item.desktopOnly ? 'hidden lg:flex' : 'flex'
        } ${
          isActive
            ? 'text-[#D1F541] bg-[#D1F541]/10 border-l-2 border-[#D1F541]'
            : 'text-[#888888] hover:text-[#D0D0D0] hover:bg-white/5 border-l-2 border-transparent'
        }`
      }
    >
      <item.icon size={16} />
      {t(item.labelKey)}
    </NavLink>
  )

  const renderGroup = (group: NavGroup) => {
    // Filter items by permission
    const visibleItems = group.items.filter(
      (item) => item.resource === null || hasPermission(item.resource, 'view')
    )

    if (visibleItems.length === 0) return null

    // Admin group: only show if user has permission to view at least one admin item
    if (group.adminOnly) {
      const hasAnyAdmin = group.items.some((item) =>
        item.resource && hasPermission(item.resource, 'view')
      )
      if (!hasAnyAdmin) return null
    }

    const isCollapsed = collapsed[group.key] ?? false

    return (
      <div key={group.key} className="mb-1">
        {group.collapsible ? (
          <button
            onClick={() => toggleGroup(group.key)}
            className="w-full flex items-center justify-between px-3 py-1.5 mt-2 group cursor-pointer"
          >
            <span className="text-[10px] uppercase tracking-wider text-[#888888] font-semibold select-none">
              {t(group.labelKey)}
            </span>
            <ChevronDown
              size={12}
              className={`text-[#888888] transition-transform duration-200 group-hover:text-[#D0D0D0] ${
                isCollapsed ? '-rotate-90' : ''
              }`}
            />
          </button>
        ) : (
          <div className="px-3 py-1.5">
            <span className="text-[10px] uppercase tracking-wider text-[#888888] font-semibold">
              {t(group.labelKey)}
            </span>
          </div>
        )}

        <div
          className={`overflow-hidden transition-all duration-200 ease-in-out ${
            group.collapsible && isCollapsed ? 'max-h-0 opacity-0' : 'max-h-96 opacity-100'
          }`}
        >
          <div className="flex flex-col gap-0.5">
            {visibleItems.map(renderLink)}
          </div>
        </div>
      </div>
    )
  }

  const sidebarContent = (
    <>
      <div className="px-5 py-6 flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight">
          <span className="text-[#D1F541]">Dvelo IA</span>
        </h1>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1 rounded hover:bg-white/10 text-[#888888]">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {navGroups.map(renderGroup)}

        {/* Docs link — standalone at the bottom of nav */}
        <div className="mt-2">
          <NavLink
            to="/docs"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'text-[#D1F541] bg-[#D1F541]/10 border-l-2 border-[#D1F541]'
                  : 'text-[#888888] hover:text-[#D0D0D0] hover:bg-white/5 border-l-2 border-transparent'
              }`
            }
          >
            <BookOpen size={16} />
            {t('sidebar.items.docs')}
          </NavLink>
        </div>
      </nav>

      {/* Credits */}
      <div className="px-4 py-3 border-t border-[#2a2a2a]/50">
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#888888]">
          {t('sidebar.credits.by')} <span className="font-semibold text-[#D1F541]/60">{t('sidebar.credits.org')}</span>
        </div>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-[#1A1A1A] border border-[#2a2a2a] text-[#D0D0D0] hover:text-[#D1F541] transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 bottom-0 w-60 bg-[#0a0a0a] border-r border-[#2a2a2a] flex flex-col z-50
        transition-transform duration-200 ease-in-out
        lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {sidebarContent}
      </aside>
    </>
  )
}
