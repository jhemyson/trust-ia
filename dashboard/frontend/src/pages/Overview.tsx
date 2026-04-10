import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  Clock,
  ArrowRight,
  Activity,
  DollarSign,
  Bot,
  Plug,
  TrendingUp,
  TrendingDown,
  Minus,
  MessageSquare,
  BarChart3,
  GitBranch,
  Sun,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import HealthBadge from '../components/HealthBadge'

interface OverviewData {
  metrics: {
    label: string
    value: string | number
    delta?: string
    deltaKey?: string
    deltaParams?: Record<string, unknown>
    deltaType?: 'up' | 'down' | 'neutral'
  }[]
  recent_reports: {
    title: string
    path: string
    date: string
    area: string
  }[]
  routines: {
    name: string
    last_run: string
    status: 'healthy' | 'warning' | 'critical'
    runs: number
  }[]
}

interface ActiveAgent {
  name: string
  status?: string
}

// --- Area color mapping for report badges ---
const AREA_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'Operations': { bg: 'rgba(34,211,238,0.10)', text: '#3498DB', border: 'rgba(34,211,238,0.25)' },
  'Finance': { bg: 'rgba(52,211,153,0.10)', text: '#2ECC71', border: 'rgba(52,211,153,0.25)' },
  'Projects': { bg: 'rgba(96,165,250,0.10)', text: '#3498DB', border: 'rgba(96,165,250,0.25)' },
  'Community': { bg: 'rgba(251,191,36,0.10)', text: '#E67E22', border: 'rgba(251,191,36,0.25)' },
  'Social': { bg: 'rgba(168,85,247,0.10)', text: '#D1F541', border: 'rgba(168,85,247,0.25)' },
  'Strategy': { bg: 'rgba(244,114,182,0.10)', text: '#E74C3C', border: 'rgba(244,114,182,0.25)' },
  'Health': { bg: 'rgba(251,113,133,0.10)', text: '#E74C3C', border: 'rgba(251,113,133,0.25)' },
  'Licensing': { bg: 'rgba(45,212,191,0.10)', text: '#2ECC71', border: 'rgba(45,212,191,0.25)' },
}

function getAreaStyle(area: string) {
  const key = Object.keys(AREA_COLORS).find((k) => area.toLowerCase().includes(k.toLowerCase()))
  return key ? AREA_COLORS[key] : { bg: 'rgba(209, 245, 65,0.08)', text: '#D1F541', border: 'rgba(209, 245, 65,0.20)' }
}

// --- Metric card icon mapping ---
const METRIC_ICONS: Record<string, LucideIcon> = {
  'Routines Executed': Activity,
  'Total Cost': DollarSign,
  'Agents': Bot,
  'Active Integrations': Plug,
  'Success Rate': Activity,
}

function getMetricIcon(label: string): LucideIcon {
  for (const [key, icon] of Object.entries(METRIC_ICONS)) {
    if (label.toLowerCase().includes(key.toLowerCase())) return icon
  }
  return Activity
}

// Maps API labels (always in English) to i18n keys
const METRIC_LABEL_KEYS: Record<string, string> = {
  'routines executed': 'metrics.routinesExecuted',
  'total cost': 'metrics.totalCost',
  'agents': 'metrics.agents',
  'active integrations': 'metrics.activeIntegrations',
  'success rate': 'metrics.successRate',
}

function getMetricLabelKey(apiLabel: string): string | null {
  const lower = apiLabel.toLowerCase()
  for (const [pattern, key] of Object.entries(METRIC_LABEL_KEYS)) {
    if (lower.includes(pattern)) return key
  }
  return null
}

// --- Relative time helper ---
function relativeTime(dateStr: string, t: (key: string, opts?: Record<string, unknown>) => string): string {
  if (!dateStr) return ''
  try {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMin = Math.floor(diffMs / 60000)
    if (diffMin < 1) return t('time.justNow')
    if (diffMin < 60) return t('time.minutesAgo', { count: diffMin })
    const diffHr = Math.floor(diffMin / 60)
    if (diffHr < 24) return t('time.hoursAgo', { count: diffHr })
    const diffDay = Math.floor(diffHr / 24)
    if (diffDay < 7) return t('time.daysAgo', { count: diffDay })
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return dateStr
  }
}

// --- Skeleton Components ---
function SkeletonCard() {
  return <div className="skeleton h-32 rounded-2xl" />
}

function SkeletonRow() {
  return <div className="skeleton h-14 rounded-lg mb-2" />
}

function SkeletonPill() {
  return <div className="skeleton h-8 w-24 rounded-full" />
}

// --- Stat Card ---
function StatCard({
  label,
  value,
  delta,
  deltaType = 'neutral',
  icon: Icon,
}: {
  label: string
  value: string | number
  delta?: string
  deltaType?: 'up' | 'down' | 'neutral'
  icon: LucideIcon
}) {
  const deltaColor = {
    up: 'text-[#D1F541]',
    down: 'text-red-400',
    neutral: 'text-[#888888]',
  }[deltaType]

  const deltaBg = {
    up: 'bg-[#D1F541]/10',
    down: 'bg-red-400/10',
    neutral: 'bg-[#888888]/10',
  }[deltaType]

  const DeltaIcon = {
    up: TrendingUp,
    down: TrendingDown,
    neutral: Minus,
  }[deltaType]

  return (
    <div className="group relative bg-[#1A1A1A] border border-[#2a2a2a] rounded-2xl p-5 transition-all duration-300 hover:border-[#D1F541]/40 hover:shadow-[0_0_24px_rgba(209, 245, 65,0.06)]">
      {/* Subtle top gradient accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D1F541]/20 to-transparent rounded-t-2xl" />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#D1F541]/8 border border-[#D1F541]/15">
          <Icon size={18} className="text-[#D1F541]" />
        </div>
        {delta && (
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${deltaColor} ${deltaBg}`}>
            <DeltaIcon size={12} />
            <span>{delta}</span>
          </div>
        )}
      </div>

      <p className="text-3xl font-bold text-[#D0D0D0] tracking-tight">{value}</p>
      <p className="text-sm text-[#888888] mt-1">{label}</p>
    </div>
  )
}

// --- Active Agents Bar ---
function ActiveAgentsBar({ agents, loading }: { agents: ActiveAgent[]; loading: boolean }) {
  const { t } = useTranslation('overview')

  if (loading) {
    return (
      <div className="flex items-center gap-3 mb-8 px-1">
        <SkeletonPill />
        <SkeletonPill />
        <SkeletonPill />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 mb-8 flex-wrap">
      <span className="text-xs font-medium text-[#888888] uppercase tracking-wider mr-1">{t('agents.activeAgents')}</span>
      {agents.length === 0 ? (
        <span className="text-xs text-[#888888]/60 italic">{t('agents.noAgentsRunning')}</span>
      ) : (
        agents.map((agent, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-[#1A1A1A] border border-[#2a2a2a] text-[#D0D0D0]"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D1F541] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D1F541]" />
            </span>
            {agent.name}
          </span>
        ))
      )}
    </div>
  )
}

// --- Main Component ---
export default function Overview() {
  const { t } = useTranslation('overview')
  const [data, setData] = useState<OverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeAgents, setActiveAgents] = useState<ActiveAgent[]>([])
  const [agentsLoading, setAgentsLoading] = useState(true)

  useEffect(() => {
    api.get('/overview')
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const fetchActiveAgents = useCallback(() => {
    api.get('/agents/active')
      .then((agents: ActiveAgent[]) => {
        setActiveAgents(Array.isArray(agents) ? agents : [])
      })
      .catch(() => {
        setActiveAgents([])
      })
      .finally(() => setAgentsLoading(false))
  }, [])

  useEffect(() => {
    fetchActiveAgents()
    const interval = setInterval(fetchActiveAgents, 5000)
    return () => clearInterval(interval)
  }, [fetchActiveAgents])

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-2">{t('errors.failedToLoad')}</p>
          <p className="text-[#888888] text-sm">{error}</p>
        </div>
      </div>
    )
  }

  const recentReports = data?.recent_reports?.slice(0, 5) ?? []
  const routines = data?.routines?.slice(0, 8) ?? []

  // Quick actions defined inside component to access t()
  const quickActions = [
    { label: t('quickActions.runMorningBriefing'), icon: Sun, to: '/chat', hint: t('quickActions.runMorningBriefingHint') },
    { label: t('quickActions.openChat'), icon: MessageSquare, to: '/chat', hint: t('quickActions.openChatHint') },
    { label: t('quickActions.viewCosts'), icon: BarChart3, to: '/costs', hint: t('quickActions.viewCostsHint') },
    { label: t('quickActions.checkGitHub'), icon: GitBranch, to: '/integrations', hint: t('quickActions.checkGitHubHint') },
  ]

  return (
    <div className="max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#D0D0D0] tracking-tight">{t('header.title')}</h1>
        <p className="text-[#888888] text-sm mt-1">{t('header.subtitle')}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          data?.metrics?.map((m, i) => {
            const labelKey = getMetricLabelKey(m.label)
            const deltaText = m.deltaKey
              ? t(m.deltaKey, m.deltaParams as Record<string, string | number>)
              : m.delta
            return (
              <StatCard
                key={i}
                label={labelKey ? t(labelKey) : m.label}
                value={m.value}
                delta={deltaText}
                deltaType={m.deltaType}
                icon={getMetricIcon(m.label)}
              />
            )
          })
        )}
      </div>

      {/* Active Agents Bar */}
      <ActiveAgentsBar agents={activeAgents} loading={agentsLoading} />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Reports */}
        <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-2xl p-6 transition-all duration-300 hover:border-[#2a2a2a] hover:shadow-[0_0_32px_rgba(209, 245, 65,0.04)]">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-[#D0D0D0] flex items-center gap-2.5">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#D1F541]/8 border border-[#D1F541]/15">
                <FileText size={14} className="text-[#D1F541]" />
              </div>
              {t('reports.title')}
            </h2>
            <Link to="/workspace" className="text-xs font-medium text-[#888888] hover:text-[#D1F541] transition-colors flex items-center gap-1">
              {t('common.viewAll')} <ArrowRight size={12} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2">
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </div>
          ) : recentReports.length ? (
            <div className="space-y-1">
              {recentReports.map((r, i) => {
                const areaStyle = getAreaStyle(r.area)
                return (
                  <Link
                    key={i}
                    to={`/workspace/${r.path?.replace(/^workspace\//, '') || ''}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-all group"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.04] shrink-0">
                      <FileText size={14} className="text-[#888888] group-hover:text-[#D0D0D0] transition-colors" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#D0D0D0] group-hover:text-white transition-colors truncate">{r.title}</p>
                      <p className="text-xs text-[#888888] mt-0.5">{relativeTime(r.date, t)}</p>
                    </div>
                    <span
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full border shrink-0"
                      style={{
                        backgroundColor: areaStyle.bg,
                        color: areaStyle.text,
                        borderColor: areaStyle.border,
                      }}
                    >
                      {r.area}
                    </span>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32">
              <p className="text-[#888888] text-sm">{t('reports.noReports')}</p>
            </div>
          )}
        </div>

        {/* Routines */}
        <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-2xl p-6 transition-all duration-300 hover:border-[#2a2a2a] hover:shadow-[0_0_32px_rgba(209, 245, 65,0.04)]">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-[#D0D0D0] flex items-center gap-2.5">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#D1F541]/8 border border-[#D1F541]/15">
                <Clock size={14} className="text-[#D1F541]" />
              </div>
              {t('routines.title')}
            </h2>
            <Link to="/routines" className="text-xs font-medium text-[#888888] hover:text-[#D1F541] transition-colors flex items-center gap-1">
              {t('common.viewAll')} <ArrowRight size={12} />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2">
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </div>
          ) : routines.length ? (
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[#888888] text-[11px] uppercase tracking-wider font-medium">
                    <th className="text-left pb-3 pr-4">{t('routines.columns.routine')}</th>
                    <th className="text-left pb-3 pr-4">{t('routines.columns.status')}</th>
                    <th className="text-right pb-3 pr-4">{t('routines.columns.runs')}</th>
                    <th className="text-right pb-3">{t('routines.columns.lastRun')}</th>
                  </tr>
                </thead>
                <tbody>
                  {routines.map((r, i) => (
                    <tr
                      key={i}
                      className="border-t border-[#2a2a2a]/60 hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-2.5 pr-4 text-[#D0D0D0] text-[13px] font-medium">{r.name}</td>
                      <td className="py-2.5 pr-4">
                        <HealthBadge status={r.status} label={r.status} />
                      </td>
                      <td className="py-2.5 pr-4 text-right text-[#D0D0D0] tabular-nums text-[13px]">{r.runs}</td>
                      <td className="py-2.5 text-right text-[#888888] text-[13px]">{relativeTime(r.last_run, t)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex items-center justify-center h-32">
              <p className="text-[#888888] text-sm">{t('routines.noData')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-4">
        <h3 className="text-xs font-medium text-[#888888] uppercase tracking-wider mb-3">{t('quickActions.title')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.label}
                to={action.to}
                className="group flex items-center gap-3 bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl px-4 py-3 transition-all duration-200 hover:border-[#D1F541]/30 hover:bg-[#D1F541]/[0.03]"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.04] group-hover:bg-[#D1F541]/10 transition-colors">
                  <Icon size={15} className="text-[#888888] group-hover:text-[#D1F541] transition-colors" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[#D0D0D0] group-hover:text-white truncate">{action.label}</p>
                  <p className="text-[11px] text-[#888888] truncate">{action.hint}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
