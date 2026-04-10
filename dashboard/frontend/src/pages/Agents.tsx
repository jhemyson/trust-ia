import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  Bot,
  Brain,
  FolderKanban,
  DollarSign,
  Heart,
  GraduationCap,
  Target,
  Camera,
  Users,
  Compass,
  BookOpen,
  Megaphone,
  UserCheck,
  Headphones,
  Scale,
  Lightbulb,
  BarChart3,
  type LucideIcon,
} from 'lucide-react'
import { api } from '../lib/api'

interface Agent {
  name: string
  description: string
  memory_count: number
  custom?: boolean
  color?: string
  model?: string
}

interface AgentMeta {
  icon: LucideIcon
  color: string
  colorMuted: string
  glowColor: string
  command: string
  label: string
}

const AGENT_META_KEYS: Record<string, Omit<AgentMeta, 'label'> & { labelKey: string }> = {
  'atlas-project': {
    icon: FolderKanban,
    color: '#3498DB',
    colorMuted: 'rgba(96,165,250,0.12)',
    glowColor: 'rgba(96,165,250,0.15)',
    command: '/atlas',
    labelKey: 'labels.projects',
  },
  'clawdia-assistant': {
    icon: Brain,
    color: '#3498DB',
    colorMuted: 'rgba(34,211,238,0.12)',
    glowColor: 'rgba(34,211,238,0.15)',
    command: '/clawdia',
    labelKey: 'labels.operations',
  },
  'flux-finance': {
    icon: DollarSign,
    color: '#2ECC71',
    colorMuted: 'rgba(52,211,153,0.12)',
    glowColor: 'rgba(52,211,153,0.15)',
    command: '/flux',
    labelKey: 'labels.finance',
  },
  'kai-personal-assistant': {
    icon: Heart,
    color: '#E74C3C',
    colorMuted: 'rgba(244,114,182,0.12)',
    glowColor: 'rgba(244,114,182,0.15)',
    command: '/kai',
    labelKey: 'labels.personal',
  },
  'mentor-courses': {
    icon: GraduationCap,
    color: '#E67E22',
    colorMuted: 'rgba(251,191,36,0.12)',
    glowColor: 'rgba(251,191,36,0.15)',
    command: '/mentor',
    labelKey: 'labels.courses',
  },
  'nex-sales': {
    icon: Target,
    color: '#E67E22',
    colorMuted: 'rgba(251,146,60,0.12)',
    glowColor: 'rgba(251,146,60,0.15)',
    command: '/nex',
    labelKey: 'labels.sales',
  },
  'pixel-social-media': {
    icon: Camera,
    color: '#D1F541',
    colorMuted: 'rgba(167,139,250,0.12)',
    glowColor: 'rgba(167,139,250,0.15)',
    command: '/pixel',
    labelKey: 'labels.socialMedia',
  },
  'pulse-community': {
    icon: Users,
    color: '#2ECC71',
    colorMuted: 'rgba(45,212,191,0.12)',
    glowColor: 'rgba(45,212,191,0.15)',
    command: '/pulse',
    labelKey: 'labels.community',
  },
  'sage-strategy': {
    icon: Compass,
    color: '#D1F541',
    colorMuted: 'rgba(129,140,248,0.12)',
    glowColor: 'rgba(129,140,248,0.15)',
    command: '/sage',
    labelKey: 'labels.strategy',
  },
  'oracle': {
    icon: BookOpen,
    color: '#E67E22',
    colorMuted: 'rgba(245,158,11,0.12)',
    glowColor: 'rgba(245,158,11,0.15)',
    command: '/oracle',
    labelKey: 'labels.knowledge',
  },
  'mako-marketing': {
    icon: Megaphone,
    color: '#E67E22',
    colorMuted: 'rgba(251,146,60,0.12)',
    glowColor: 'rgba(251,146,60,0.15)',
    command: '/mako',
    labelKey: 'labels.marketing',
  },
  'aria-hr': {
    icon: UserCheck,
    color: '#E74C3C',
    colorMuted: 'rgba(244,114,182,0.12)',
    glowColor: 'rgba(244,114,182,0.15)',
    command: '/aria',
    labelKey: 'labels.hrPeople',
  },
  'zara-cs': {
    icon: Headphones,
    color: '#3498DB',
    colorMuted: 'rgba(34,211,238,0.12)',
    glowColor: 'rgba(34,211,238,0.15)',
    command: '/zara',
    labelKey: 'labels.customerSuccess',
  },
  'lex-legal': {
    icon: Scale,
    color: '#D1F541',
    colorMuted: 'rgba(192,132,252,0.12)',
    glowColor: 'rgba(192,132,252,0.15)',
    command: '/lex',
    labelKey: 'labels.legal',
  },
  'nova-product': {
    icon: Lightbulb,
    color: '#3498DB',
    colorMuted: 'rgba(96,165,250,0.12)',
    glowColor: 'rgba(96,165,250,0.15)',
    command: '/nova',
    labelKey: 'labels.product',
  },
  'dex-data': {
    icon: BarChart3,
    color: '#E67E22',
    colorMuted: 'rgba(251,191,36,0.12)',
    glowColor: 'rgba(251,191,36,0.15)',
    command: '/dex',
    labelKey: 'labels.dataBi',
  },
}

const DEFAULT_META_KEYS = {
  icon: Bot,
  color: '#D1F541',
  colorMuted: 'rgba(209, 245, 65,0.12)',
  glowColor: 'rgba(209, 245, 65,0.15)',
  command: '',
  labelKey: 'labels.agent',
}

function getMeta(name: string, agent?: Agent): Omit<AgentMeta, 'label'> & { labelKey: string } {
  if (AGENT_META_KEYS[name]) return AGENT_META_KEYS[name]
  if (agent?.color) {
    const c = agent.color
    return {
      ...DEFAULT_META_KEYS,
      color: c,
      colorMuted: `${c}1F`,
      glowColor: `${c}26`,
      command: agent.custom ? `/custom-${name.replace('custom-', '')}` : '',
    }
  }
  return DEFAULT_META_KEYS
}

function formatAgentName(name: string): string {
  return name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function AgentCard({ agent, isRunning }: { agent: Agent; isRunning: boolean }) {
  const { t } = useTranslation('agents')
  const meta = getMeta(agent.name, agent)
  const Icon = meta.icon
  const isActive = agent.memory_count > 0

  return (
    <Link
      to={`/agents/${agent.name}`}
      className="group relative block rounded-xl border border-[#2a2a2a] bg-[#1A1A1A] p-3.5 transition-all duration-300 hover:border-transparent"
      style={{
        ['--agent-color' as string]: meta.color,
        ['--agent-glow' as string]: meta.glowColor,
      }}
    >
      {/* Hover glow effect */}
      <div
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: `inset 0 0 0 1px ${meta.color}44, 0 0 20px ${meta.glowColor}`,
          borderRadius: 'inherit',
        }}
      />

      {/* Top row: icon + status */}
      <div className="relative flex items-start justify-between mb-3">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-110"
          style={{ backgroundColor: meta.colorMuted }}
        >
          <Icon size={16} style={{ color: meta.color }} />
        </div>

        {/* Status dot + running badge */}
        <div className="flex items-center gap-2">
          {isRunning && (
            <span className="flex items-center gap-1 rounded-full bg-[#D1F541]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D1F541] border border-[#D1F541]/20">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D1F541] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#D1F541]" />
              </span>
              {t('badges.running')}
            </span>
          )}
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{
              backgroundColor: isActive ? '#2ECC71' : '#555555',
              boxShadow: isActive ? '0 0 6px rgba(34,197,94,0.5)' : 'none',
            }}
          />
        </div>
      </div>

      {/* Name + domain label */}
      <div className="relative mb-1.5">
        <h3 className="text-[13px] font-semibold text-[#D0D0D0] transition-colors duration-200 group-hover:text-white">
          {formatAgentName(agent.name)}
        </h3>
        <div className="mt-1 flex items-center gap-2">
          <span
            className="inline-block text-[10px] font-medium uppercase tracking-wider"
            style={{ color: meta.color, opacity: 0.8 }}
          >
            {t(meta.labelKey)}
          </span>
          {agent.custom ? (
            <span className="rounded-full bg-[#888888]/10 px-1.5 py-0.5 text-[9px] font-medium text-[#888888] border border-[#888888]/20">
              {t('badges.custom')}
            </span>
          ) : (
            <span className="rounded-full bg-[#2ECC71]/10 px-1.5 py-0.5 text-[9px] font-medium text-[#2ECC71] border border-[#2ECC71]/20">
              {t('badges.core')}
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="relative mb-3 text-[11px] leading-relaxed text-[#888888] line-clamp-2">
        {agent.description || t('card.noDescription')}
      </p>

      {/* Bottom row: command badge + memory badge */}
      <div className="relative flex items-center justify-between">
        {meta.command ? (
          <code className="rounded-md bg-[#111111] px-1.5 py-0.5 font-mono text-[10px] text-[#888888] border border-[#2a2a2a]">
            {meta.command}
          </code>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-1 rounded-full bg-[#111111] px-2 py-0.5 border border-[#2a2a2a]">
          <Brain size={10} className="text-[#888888]" />
          <span className="text-[10px] font-medium text-[#888888]">
            {agent.memory_count}
          </span>
        </div>
      </div>
    </Link>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#1A1A1A] p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="h-10 w-10 rounded-lg bg-[#2a2a2a] animate-pulse" />
        <div className="h-2 w-2 rounded-full bg-[#2a2a2a] animate-pulse" />
      </div>
      <div className="h-4 w-32 rounded bg-[#2a2a2a] animate-pulse mb-2" />
      <div className="h-3 w-16 rounded bg-[#2a2a2a] animate-pulse mb-3" />
      <div className="space-y-1.5 mb-4">
        <div className="h-3 w-full rounded bg-[#2a2a2a] animate-pulse" />
        <div className="h-3 w-2/3 rounded bg-[#2a2a2a] animate-pulse" />
      </div>
      <div className="flex items-center justify-between">
        <div className="h-6 w-16 rounded-md bg-[#2a2a2a] animate-pulse" />
        <div className="h-6 w-12 rounded-full bg-[#2a2a2a] animate-pulse" />
      </div>
    </div>
  )
}

export default function Agents() {
  const { t } = useTranslation('agents')
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [runningAgents, setRunningAgents] = useState<string[]>([])

  useEffect(() => {
    api.get('/agents')
      .then((data) => setAgents(data || []))
      .catch(() => setAgents([]))
      .finally(() => setLoading(false))
  }, [])

  // Poll active agents every 5 seconds
  useEffect(() => {
    const fetchActive = () => {
      fetch('/api/agents/active')
        .then((r) => r.json())
        .then((data) => {
          const names = (data.active_agents || []).map((a: { agent: string }) => a.agent)
          setRunningAgents(names)
        })
        .catch(() => {})
    }
    fetchActive()
    const interval = setInterval(fetchActive, 5000)
    return () => clearInterval(interval)
  }, [])

  const totalMemories = agents.reduce((sum, a) => sum + a.memory_count, 0)
  const activeCount = agents.filter((a) => a.memory_count > 0).length
  const coreCount = agents.filter((a) => !a.custom).length
  const customCount = agents.filter((a) => a.custom).length

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
        <p className="text-[#888888] mt-1">
          {t('header.subtitle')}
        </p>

        {/* Stats bar */}
        {!loading && agents.length > 0 && (
          <div className="mt-4 flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#2ECC71]" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.5)' }} />
              <span className="text-[#888888]">
                <span className="font-medium text-[#D0D0D0]">{activeCount}</span> {t('stats.active')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Brain size={14} className="text-[#888888]" />
              <span className="text-[#888888]">
                <span className="font-medium text-[#D0D0D0]">{totalMemories}</span> {t('stats.totalMemories')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Bot size={14} className="text-[#888888]" />
              <span className="text-[#888888]">
                <span className="font-medium text-[#D0D0D0]">{coreCount}</span> {t('stats.core')}
              </span>
            </div>
            {customCount > 0 && (
              <div className="flex items-center gap-2">
                <Bot size={14} className="text-[#888888]" />
                <span className="text-[#888888]">
                  <span className="font-medium text-[#D0D0D0]">{customCount}</span> {t('stats.custom')}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {[...Array(9)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : agents.length === 0 ? (
        <div className="text-center py-16">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1A1A1A] border border-[#2a2a2a]">
            <Bot size={32} className="text-[#555555]" />
          </div>
          <p className="text-[#888888] text-lg">{t('empty.title')}</p>
          <p className="text-[#555555] text-sm mt-1">
            {t('empty.hint')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {agents.map((agent) => (
            <AgentCard key={agent.name} agent={agent} isRunning={runningAgents.some(r => agent.name.includes(r) || r.includes(agent.name.split('-')[0]))} />
          ))}
        </div>
      )}
    </div>
  )
}
