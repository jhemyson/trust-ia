import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import {
  Zap,
  Search,
  Layers,
  Mail,
  BarChart3,
  Globe,
  MessageSquare,
  Compass,
  Heart,
  DollarSign,
  Megaphone,
  BookOpen,
  Activity,
  type LucideIcon,
} from 'lucide-react'
import { api } from '../lib/api'

interface Skill {
  name: string
  prefix: string
  description: string
  path: string
}

// Category styling and icons
const CATEGORY_META: Record<string, { icon: LucideIcon; color: string; colorMuted: string; glowColor: string; labelKey: string }> = {
  'social': { icon: Globe, color: '#D1F541', colorMuted: 'rgba(167,139,250,0.12)', glowColor: 'rgba(167,139,250,0.15)', labelKey: 'categories.social' },
  'int': { icon: Layers, color: '#3498DB', colorMuted: 'rgba(96,165,250,0.12)', glowColor: 'rgba(96,165,250,0.15)', labelKey: 'categories.int' },
  'fin': { icon: DollarSign, color: '#2ECC71', colorMuted: 'rgba(52,211,153,0.12)', glowColor: 'rgba(52,211,153,0.15)', labelKey: 'categories.fin' },
  'prod': { icon: Activity, color: '#3498DB', colorMuted: 'rgba(34,211,238,0.12)', glowColor: 'rgba(34,211,238,0.15)', labelKey: 'categories.prod' },
  'mkt': { icon: Megaphone, color: '#E67E22', colorMuted: 'rgba(251,146,60,0.12)', glowColor: 'rgba(251,146,60,0.15)', labelKey: 'categories.mkt' },
  'gog': { icon: Mail, color: '#E74C3C', colorMuted: 'rgba(244,114,182,0.12)', glowColor: 'rgba(244,114,182,0.15)', labelKey: 'categories.gog' },
  'obs': { icon: BookOpen, color: '#D1F541', colorMuted: 'rgba(129,140,248,0.12)', glowColor: 'rgba(129,140,248,0.15)', labelKey: 'categories.obs' },
  'discord': { icon: MessageSquare, color: '#D1F541', colorMuted: 'rgba(124,138,255,0.12)', glowColor: 'rgba(124,138,255,0.15)', labelKey: 'categories.discord' },
  'pulse': { icon: Heart, color: '#2ECC71', colorMuted: 'rgba(45,212,191,0.12)', glowColor: 'rgba(45,212,191,0.15)', labelKey: 'categories.pulse' },
  'sage': { icon: Compass, color: '#E67E22', colorMuted: 'rgba(251,191,36,0.12)', glowColor: 'rgba(251,191,36,0.15)', labelKey: 'categories.sage' },
  'evo': { icon: BarChart3, color: '#D1F541', colorMuted: 'rgba(209, 245, 65,0.12)', glowColor: 'rgba(209, 245, 65,0.15)', labelKey: 'categories.evo' },
}

const DEFAULT_CATEGORY = { icon: Zap, color: '#888888', colorMuted: 'rgba(139,148,158,0.12)', glowColor: 'rgba(139,148,158,0.15)', labelKey: 'categories.other' }

function getCategoryMeta(prefix: string) {
  // Try exact match first, then prefix match
  if (CATEGORY_META[prefix]) return CATEGORY_META[prefix]
  const key = Object.keys(CATEGORY_META).find((k) => prefix.startsWith(k))
  return key ? CATEGORY_META[key] : DEFAULT_CATEGORY
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#1A1A1A] p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="h-10 w-10 rounded-lg bg-[#2a2a2a] animate-pulse" />
        <div className="h-5 w-16 rounded-full bg-[#2a2a2a] animate-pulse" />
      </div>
      <div className="h-4 w-32 rounded bg-[#2a2a2a] animate-pulse mb-2" />
      <div className="space-y-1.5 mb-4">
        <div className="h-3 w-full rounded bg-[#2a2a2a] animate-pulse" />
        <div className="h-3 w-2/3 rounded bg-[#2a2a2a] animate-pulse" />
      </div>
    </div>
  )
}

function SkeletonStat() {
  return <div className="skeleton h-24 rounded-2xl" />
}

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

function SkillCard({ skill, t }: { skill: Skill; t: TFunction }) {
  const meta = getCategoryMeta(skill.prefix)
  const Icon = meta.icon

  return (
    <Link
      to={`/skills/${skill.name}`}
      className="group relative block rounded-xl border border-[#2a2a2a] bg-[#1A1A1A] p-5 transition-all duration-300 hover:border-transparent"
    >
      {/* Hover glow effect */}
      <div
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: `inset 0 0 0 1px ${meta.color}44, 0 0 20px ${meta.glowColor}`,
          borderRadius: 'inherit',
        }}
      />

      {/* Top row: icon + category badge */}
      <div className="relative flex items-start justify-between mb-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-110"
          style={{ backgroundColor: meta.colorMuted }}
        >
          <Icon size={20} style={{ color: meta.color }} />
        </div>
        <span
          className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full border"
          style={{
            backgroundColor: meta.colorMuted,
            color: meta.color,
            borderColor: `${meta.color}33`,
          }}
        >
          {t(meta.labelKey)}
        </span>
      </div>

      {/* Name */}
      <div className="relative mb-1.5">
        <h3 className="text-[15px] font-semibold text-[#D0D0D0] transition-colors duration-200 group-hover:text-white">
          {skill.name}
        </h3>
        <code className="mt-1 inline-block text-[11px] font-mono text-[#888888]">
          {skill.prefix}-*
        </code>
      </div>

      {/* Description */}
      <p className="relative text-[13px] leading-relaxed text-[#888888] line-clamp-2">
        {t(`descriptions.${skill.name}`, { defaultValue: skill.description || t('card.noDescription') })}
      </p>
    </Link>
  )
}

export default function Skills() {
  const { t } = useTranslation('skills')
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  useEffect(() => {
    api.get('/skills')
      .then((data) => {
        const skillsList: Skill[] = Array.isArray(data) ? data : (data?.skills || [])
        setSkills(skillsList)
      })
      .catch(() => setSkills([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = skills.filter((s) => {
    const matchesSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = !selectedCategory || s.prefix === selectedCategory
    return matchesSearch && matchesCategory
  })

  const categories = [...new Set(skills.map((s) => s.prefix))].sort()

  return (
    <div className="max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#D0D0D0] tracking-tight">{t('header.title')}</h1>
        <p className="text-[#888888] text-sm mt-1">{t('header.subtitle')}</p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {loading ? (
          <>
            <SkeletonStat />
            <SkeletonStat />
          </>
        ) : (
          <>
            <StatCard label={t('stats.totalSkills')} value={skills.length} icon={Zap} />
            <StatCard label={t('stats.categories')} value={categories.length} icon={Layers} />
          </>
        )}
      </div>

      {/* Search + Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]" />
          <input
            type="text"
            placeholder={t('search.placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl pl-9 pr-4 py-2.5 text-sm text-[#D0D0D0] placeholder-[#888888] focus:outline-none focus:border-[#D1F541]/50 focus:shadow-[0_0_12px_rgba(209, 245, 65,0.08)] transition-all"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-200 ${
              !selectedCategory
                ? 'bg-[#D1F541]/10 text-[#D1F541] border-[#D1F541]/30'
                : 'bg-transparent text-[#888888] border-[#2a2a2a] hover:border-[#888888]/50'
            }`}
          >
            {t('filters.all')}
          </button>
          {categories.map((cat) => {
            const meta = getCategoryMeta(cat)
            const isActive = selectedCategory === cat
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(isActive ? null : cat)}
                className="text-xs px-3 py-1.5 rounded-full border transition-all duration-200"
                style={{
                  backgroundColor: isActive ? meta.colorMuted : 'transparent',
                  color: isActive ? meta.color : '#888888',
                  borderColor: isActive ? `${meta.color}44` : '#2a2a2a',
                }}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(9)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1A1A1A] border border-[#2a2a2a]">
            <Zap size={32} className="text-[#555555]" />
          </div>
          <p className="text-[#888888] text-lg">{t('empty.noSkills')}</p>
          <p className="text-[#555555] text-sm mt-1">{t('empty.hint')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((skill) => (
            <SkillCard key={skill.name} skill={skill} t={t} />
          ))}
        </div>
      )}
    </div>
  )
}
