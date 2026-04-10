import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Clock,
  ArrowUpDown,
  Play,
  Loader2,
  CheckCircle2,
  XCircle,
  Activity,
  DollarSign,
  Zap,
  TrendingUp,
  Bot,
  Brain,
  FolderKanban,
  Heart,
  GraduationCap,
  Target,
  Camera,
  Users,
  Compass,
  Cog,
  type LucideIcon,
} from 'lucide-react'
import { api } from '../lib/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

interface Routine {
  name: string
  agent: string
  runs: number
  success_pct: number
  avg_time: string
  total_tokens: number
  total_cost: number
  avg_cost: number
  last_run: string
  status: 'healthy' | 'warning' | 'critical'
}

// Agent color mapping (same as Agents page)
const AGENT_META: Record<string, { icon: LucideIcon; color: string; colorMuted: string; label: string }> = {
  'atlas': { icon: FolderKanban, color: '#3498DB', colorMuted: 'rgba(96,165,250,0.12)', label: 'Atlas' },
  'clawdia': { icon: Brain, color: '#3498DB', colorMuted: 'rgba(34,211,238,0.12)', label: 'Clawdia' },
  'flux': { icon: DollarSign, color: '#2ECC71', colorMuted: 'rgba(52,211,153,0.12)', label: 'Flux' },
  'kai': { icon: Heart, color: '#E74C3C', colorMuted: 'rgba(244,114,182,0.12)', label: 'Kai' },
  'mentor': { icon: GraduationCap, color: '#E67E22', colorMuted: 'rgba(251,191,36,0.12)', label: 'Mentor' },
  'nex': { icon: Target, color: '#E67E22', colorMuted: 'rgba(251,146,60,0.12)', label: 'Nex' },
  'pixel': { icon: Camera, color: '#D1F541', colorMuted: 'rgba(167,139,250,0.12)', label: 'Pixel' },
  'pulse': { icon: Users, color: '#2ECC71', colorMuted: 'rgba(45,212,191,0.12)', label: 'Pulse' },
  'sage': { icon: Compass, color: '#D1F541', colorMuted: 'rgba(129,140,248,0.12)', label: 'Sage' },
}

const SYSTEM_META = { icon: Cog, color: '#888888', colorMuted: 'rgba(139,148,158,0.12)', label: 'systematic' }
const DEFAULT_AGENT_META = { icon: Bot, color: '#888888', colorMuted: 'rgba(139,148,158,0.12)', label: '' }

function getAgentMeta(agentName: string) {
  if (!agentName) return DEFAULT_AGENT_META
  if (agentName.toLowerCase() === 'system') return SYSTEM_META
  const key = Object.keys(AGENT_META).find((k) => agentName.toLowerCase().includes(k))
  return key ? AGENT_META[key] : DEFAULT_AGENT_META
}

// Relative time helper — t() injected at call site
function relativeTime(dateStr: string, t: (key: string, opts?: Record<string, unknown>) => string): string {
  if (!dateStr || dateStr === '-') return '-'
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

function transformRoutineMetrics(data: any): Routine[] {
  if (Array.isArray(data)) return data
  const metrics = data?.metrics || {}
  return Object.entries(metrics).map(([name, m]: [string, any]) => {
    const runs = Number(m.runs || 0)
    const successes = Number(m.successes || 0)
    const successRate = Number(m.success_rate || (runs > 0 ? (successes / runs) * 100 : 0))
    const totalTokens = Number(m.total_input_tokens || 0) + Number(m.total_output_tokens || 0)
    const totalCost = Number(m.total_cost_usd || 0)
    const avgCost = Number(m.avg_cost_usd || 0)
    const avgSeconds = Number(m.avg_seconds || 0)
    const status: 'healthy' | 'warning' | 'critical' =
      successRate >= 90 ? 'healthy' : successRate >= 70 ? 'warning' : 'critical'
    return {
      name,
      agent: m.agent || '',
      runs,
      success_pct: Math.round(successRate),
      avg_time: avgSeconds > 0 ? `${avgSeconds.toFixed(1)}s` : '-',
      total_tokens: totalTokens,
      total_cost: totalCost,
      avg_cost: avgCost,
      last_run: m.last_run || '-',
      status,
    }
  })
}

type SortKey = keyof Routine
type SortDir = 'asc' | 'desc'
type RunStatus = 'idle' | 'running' | 'success' | 'error'

// Stat Card (matches Overview design)
function StatCard({ label, value, icon: Icon }: { label: string; value: string | number; icon: LucideIcon }) {
  return (
    <div className="group relative bg-[#1A1A1A] border border-[#2a2a2a] rounded-2xl p-5 transition-all duration-300 hover:border-[#D1F541]/40 hover:shadow-[0_0_24px_rgba(209, 245, 65,0.06)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D1F541]/20 to-transparent rounded-t-2xl" />
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#D1F541]/8 border border-[#D1F541]/15">
          <Icon size={18} className="text-[#D1F541]" />
        </div>
      </div>
      <p className="text-3xl font-bold text-[#D0D0D0] tracking-tight">{value}</p>
      <p className="text-sm text-[#888888] mt-1">{label}</p>
    </div>
  )
}

function SkeletonStat() {
  return <div className="skeleton h-32 rounded-2xl" />
}

function SkeletonRow() {
  return <div className="skeleton h-14 rounded-lg mb-2" />
}

export default function Routines() {
  const { t } = useTranslation('routines')
  const [routines, setRoutines] = useState<Routine[]>([])
  const [loading, setLoading] = useState(true)
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [runStatus, setRunStatus] = useState<Record<string, RunStatus>>({})

  useEffect(() => {
    api.get('/routines')
      .then((data) => setRoutines(transformRoutineMetrics(data)))
      .catch(() => setRoutines([]))
      .finally(() => setLoading(false))
  }, [])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sorted = [...routines].sort((a, b) => {
    const av = a[sortKey]
    const bv = b[sortKey]
    const dir = sortDir === 'asc' ? 1 : -1
    if (typeof av === 'string') return av.localeCompare(bv as string) * dir
    return ((av as number) - (bv as number)) * dir
  })

  const totals = (routines || []).reduce(
    (acc, r) => ({
      runs: acc.runs + Number(r.runs || 0),
      total_tokens: acc.total_tokens + Number(r.total_tokens || 0),
      total_cost: acc.total_cost + Number(r.total_cost || 0),
    }),
    { runs: 0, total_tokens: 0, total_cost: 0 }
  )

  const avgSuccessRate = routines.length > 0
    ? Math.round(routines.reduce((sum, r) => sum + r.success_pct, 0) / routines.length)
    : 0

  const chartData = (routines || []).map((r) => ({
    name: (r.name || '').length > 15 ? r.name.slice(0, 15) + '...' : (r.name || ''),
    cost: Number(r.total_cost || 0),
  }))

  const SortHeader = ({ label, field, align = 'left' }: { label: string; field: SortKey; align?: 'left' | 'right' }) => (
    <th
      className={`pb-3 pr-4 cursor-pointer hover:text-[#D0D0D0] transition-colors select-none ${align === 'right' ? 'text-right' : 'text-left'}`}
      onClick={() => handleSort(field)}
    >
      <span className={`inline-flex items-center gap-1 ${align === 'right' ? 'justify-end' : ''}`}>
        {label}
        <ArrowUpDown size={11} className={sortKey === field ? 'text-[#D1F541]' : 'opacity-40'} />
      </span>
    </th>
  )

  return (
    <div className="max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#D0D0D0] tracking-tight">{t('header.title')}</h1>
        <p className="text-[#888888] text-sm mt-1">{t('header.subtitle')}</p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? (
          <>
            <SkeletonStat />
            <SkeletonStat />
            <SkeletonStat />
            <SkeletonStat />
          </>
        ) : (
          <>
            <StatCard label={t('stats.totalRoutines')} value={routines.length} icon={Clock} />
            <StatCard label={t('stats.totalRuns')} value={totals.runs.toLocaleString()} icon={Activity} />
            <StatCard label={t('stats.avgSuccessRate')} value={`${avgSuccessRate}%`} icon={TrendingUp} />
            <StatCard label={t('stats.totalCost')} value={`$${totals.total_cost.toFixed(2)}`} icon={DollarSign} />
          </>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => <SkeletonRow key={i} />)}
        </div>
      ) : routines.length === 0 ? (
        <div className="text-center py-16">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1A1A1A] border border-[#2a2a2a]">
            <Clock size={32} className="text-[#555555]" />
          </div>
          <p className="text-[#888888] text-lg">{t('empty.noData')}</p>
          <p className="text-[#555555] text-sm mt-1">{t('empty.hint')}</p>
        </div>
      ) : (
        <>
          {/* Cost Chart */}
          <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-2xl p-6 mb-6 transition-all duration-300 hover:shadow-[0_0_32px_rgba(209, 245, 65,0.04)]">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#D1F541]/8 border border-[#D1F541]/15">
                <Zap size={14} className="text-[#D1F541]" />
              </div>
              <h2 className="text-base font-semibold text-[#D0D0D0]">{t('chart.title')}</h2>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                <XAxis dataKey="name" tick={{ fill: '#888888', fontSize: 11 }} angle={-30} textAnchor="end" height={60} />
                <YAxis tick={{ fill: '#888888', fontSize: 11 }} tickFormatter={(v) => `$${v.toFixed(2)}`} />
                <Tooltip
                  contentStyle={{ background: '#1A1A1A', border: '1px solid #2a2a2a', borderRadius: '12px', color: '#D0D0D0' }}
                  formatter={(value: unknown) => [`$${Number(value).toFixed(4)}`, t('chart.costLabel')]}
                />
                <Bar dataKey="cost" fill="#D1F541" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_32px_rgba(209, 245, 65,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[#888888] text-[11px] uppercase tracking-wider font-medium">
                    <th className="p-4 w-8"><span className="sr-only">{t('columns.status')}</span></th>
                    <SortHeader label={t('columns.name')} field="name" />
                    <SortHeader label={t('columns.agent')} field="agent" />
                    <SortHeader label={t('columns.runs')} field="runs" align="right" />
                    <SortHeader label={t('columns.successPct')} field="success_pct" align="right" />
                    <SortHeader label={t('columns.avgTime')} field="avg_time" align="right" />
                    <SortHeader label={t('columns.totalTokens')} field="total_tokens" align="right" />
                    <SortHeader label={t('columns.totalCost')} field="total_cost" align="right" />
                    <SortHeader label={t('columns.avgCost')} field="avg_cost" align="right" />
                    <th className="pb-3 pr-4 text-right">{t('columns.lastRun')}</th>
                    <th className="p-4 text-right">{t('columns.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((r, i) => {
                    const agentMeta = getAgentMeta(r.agent)
                    return (
                      <tr key={i} className="border-t border-[#2a2a2a]/60 hover:bg-[#1A1A1A] transition-colors">
                        {/* Status dot */}
                        <td className="p-4">
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
                            style={{
                              backgroundColor:
                                r.status === 'healthy' ? 'rgba(209, 245, 65,0.10)' :
                                r.status === 'warning' ? 'rgba(251,191,36,0.10)' :
                                'rgba(239,68,68,0.10)',
                              color:
                                r.status === 'healthy' ? '#D1F541' :
                                r.status === 'warning' ? '#E67E22' :
                                '#E74C3C',
                              borderColor:
                                r.status === 'healthy' ? 'rgba(209, 245, 65,0.25)' :
                                r.status === 'warning' ? 'rgba(251,191,36,0.25)' :
                                'rgba(239,68,68,0.25)',
                            }}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{
                                backgroundColor:
                                  r.status === 'healthy' ? '#D1F541' :
                                  r.status === 'warning' ? '#E67E22' :
                                  '#E74C3C',
                              }}
                            />
                            {t(`status.${r.status}`)}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[#D0D0D0] text-[13px] font-medium">{r.name}</td>
                        {/* Agent badge with color */}
                        <td className="py-3 pr-4">
                          {r.agent ? (
                            <span
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border"
                              style={{
                                backgroundColor: agentMeta.colorMuted,
                                color: agentMeta.color,
                                borderColor: `${agentMeta.color}33`,
                              }}
                            >
                              {(() => { const AgentIcon = agentMeta.icon; return <AgentIcon size={11} />; })()}
                              {r.agent}
                            </span>
                          ) : (
                            <span className="text-[#888888] text-[13px]">-</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-right text-[#D0D0D0] tabular-nums text-[13px]">{r.runs}</td>
                        <td className="py-3 pr-4 text-right">
                          <span className={`text-[13px] font-medium ${
                            r.success_pct >= 90 ? 'text-[#D1F541]' : r.success_pct >= 70 ? 'text-[#E67E22]' : 'text-red-400'
                          }`}>
                            {r.success_pct}%
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[#888888] text-right text-[13px]">{r.avg_time}</td>
                        <td className="py-3 pr-4 text-[#D0D0D0] text-right tabular-nums text-[13px]">{Number(r.total_tokens || 0).toLocaleString()}</td>
                        <td className="py-3 pr-4 text-[#D0D0D0] text-right tabular-nums text-[13px]">${Number(r.total_cost || 0).toFixed(4)}</td>
                        <td className="py-3 pr-4 text-[#888888] text-right tabular-nums text-[13px]">${Number(r.avg_cost || 0).toFixed(4)}</td>
                        <td className="py-3 pr-4 text-right text-[#888888] text-[13px] whitespace-nowrap">{relativeTime(r.last_run, t)}</td>
                        <td className="py-3 pr-4 text-right">
                          {(() => {
                            const status = runStatus[r.name] || 'idle'
                            if (status === 'running') return (
                              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[#E67E22]/10 text-[#E67E22] border border-[#E67E22]/20">
                                <Loader2 size={10} className="animate-spin" /> {t('actions.running')}
                              </span>
                            )
                            if (status === 'success') return (
                              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[#D1F541]/10 text-[#D1F541] border border-[#D1F541]/20">
                                <CheckCircle2 size={10} /> {t('actions.started')}
                              </span>
                            )
                            if (status === 'error') return (
                              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                                <XCircle size={10} /> {t('actions.failed')}
                              </span>
                            )
                            return (
                              <button
                                onClick={async () => {
                                  const routineId = r.name.replace(/ /g, '-').toLowerCase()
                                  setRunStatus(prev => ({ ...prev, [r.name]: 'running' }))
                                  try {
                                    await api.post(`/routines/${routineId}/run`)
                                    setRunStatus(prev => ({ ...prev, [r.name]: 'success' }))
                                    setTimeout(() => setRunStatus(prev => ({ ...prev, [r.name]: 'idle' })), 5000)
                                  } catch {
                                    setRunStatus(prev => ({ ...prev, [r.name]: 'error' }))
                                    setTimeout(() => setRunStatus(prev => ({ ...prev, [r.name]: 'idle' })), 5000)
                                  }
                                }}
                                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[#D1F541]/10 text-[#D1F541] border border-[#D1F541]/20 hover:bg-[#D1F541]/20 hover:shadow-[0_0_12px_rgba(209, 245, 65,0.10)] transition-all"
                                title={t('actions.runTitle', { name: r.name })}
                              >
                                <Play size={10} /> {t('actions.run')}
                              </button>
                            )
                          })()}
                        </td>
                      </tr>
                    )
                  })}
                  {/* Totals row */}
                  <tr className="border-t-2 border-[#D1F541]/20 bg-[#D1F541]/[0.03]">
                    <td className="p-4" />
                    <td className="py-3 pr-4 text-[#D1F541] text-[13px] font-semibold">{t('totalsRow.label')}</td>
                    <td className="py-3 pr-4" />
                    <td className="py-3 pr-4 text-[#D0D0D0] text-right text-[13px] font-semibold tabular-nums">{totals.runs}</td>
                    <td className="py-3 pr-4" />
                    <td className="py-3 pr-4" />
                    <td className="py-3 pr-4 text-[#D0D0D0] text-right text-[13px] font-semibold tabular-nums">{Number(totals.total_tokens || 0).toLocaleString()}</td>
                    <td className="py-3 pr-4 text-[#D0D0D0] text-right text-[13px] font-semibold tabular-nums">${Number(totals.total_cost || 0).toFixed(4)}</td>
                    <td className="py-3 pr-4" />
                    <td className="py-3 pr-4" />
                    <td className="py-3 pr-4" />
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
