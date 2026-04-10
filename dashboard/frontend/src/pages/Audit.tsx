import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import { ScrollText, ChevronLeft, ChevronRight } from 'lucide-react'

interface AuditEntry {
  id: string
  created_at: string
  username: string
  action: string
  resource: string
  detail: string
  ip_address: string
}

const ACTION_STYLE: Record<string, { bg: string; text: string; border: string }> = {
  login: { bg: 'rgba(209, 245, 65,0.10)', text: '#D1F541', border: 'rgba(209, 245, 65,0.25)' },
  login_failed: { bg: 'rgba(248,113,113,0.10)', text: '#E74C3C', border: 'rgba(248,113,113,0.25)' },
  logout: { bg: 'rgba(251,191,36,0.10)', text: '#E67E22', border: 'rgba(251,191,36,0.25)' },
  create: { bg: 'rgba(96,165,250,0.10)', text: '#3498DB', border: 'rgba(96,165,250,0.25)' },
  update: { bg: 'rgba(168,85,247,0.10)', text: '#D1F541', border: 'rgba(168,85,247,0.25)' },
  delete: { bg: 'rgba(248,113,113,0.10)', text: '#E74C3C', border: 'rgba(248,113,113,0.25)' },
}

function getActionStyle(action: string) {
  const key = Object.keys(ACTION_STYLE).find(k => action.toLowerCase().includes(k))
  return key ? ACTION_STYLE[key] : { bg: 'rgba(102,112,133,0.15)', text: '#888888', border: 'rgba(102,112,133,0.30)' }
}

const PAGE_SIZE = 50

export default function Audit() {
  const { t } = useTranslation('audit')

  const timeAgo = (dateStr: string): string => {
    const now = Date.now()
    const then = new Date(dateStr).getTime()
    const diff = now - then
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return t('time.justNow')
    if (mins < 60) return t('time.minutesAgo', { count: mins })
    const hours = Math.floor(mins / 60)
    if (hours < 24) return t('time.hoursAgo', { count: hours })
    const days = Math.floor(hours / 24)
    if (days < 7) return t('time.daysAgo', { count: days })
    if (days < 30) return t('time.weeksAgo', { count: Math.floor(days / 7) })
    return new Date(dateStr).toLocaleDateString()
  }

  const translateResource = (resource: string): string => {
    if (!resource) return '--'
    const [prefix, ...rest] = resource.split(':')
    const label = t(`resources.${prefix}`, { defaultValue: prefix })
    return rest.length ? `${label}:${rest.join(':')}` : label
  }

  const translateDetail = (detail: string): string => {
    if (!detail) return '--'
    return t(`details.${detail}`, { defaultValue: detail })
  }

  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const fetchAudit = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const data = await api.get(`/audit?page=${p}&per_page=${PAGE_SIZE}`)
      setEntries(data.entries || [])
      setTotal(data.total || 0)
      setPage(data.page || p)
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAudit(page) }, [fetchAudit, page])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center">
            <ScrollText size={20} className="text-[#D1F541]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
            <p className="text-sm text-[#888888]">{t('header.entries', { count: total })}</p>
          </div>
        </div>
      </div>

      <div className="bg-[#1A1A1A] rounded-xl border border-[#2a2a2a] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2a2a2a] text-[#888888]">
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.when')}</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.user')}</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.action')}</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.resource')}</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.detail')}</th>
              <th className="text-left px-4 py-3 font-medium text-xs uppercase tracking-wider">{t('columns.ip')}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#888888]">{t('empty.loading')}</td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#888888]">{t('empty.no_entries')}</td>
              </tr>
            ) : (
              entries.map((e) => {
                const style = getActionStyle(e.action)
                return (
                  <tr key={e.id} className="border-b border-[#2a2a2a]/50 hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 text-[#888888] text-xs whitespace-nowrap" title={new Date(e.created_at).toLocaleString()}>
                      {timeAgo(e.created_at)}
                    </td>
                    <td className="px-4 py-3 text-[#D0D0D0] font-medium">{e.username || '--'}</td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full border"
                        style={{ background: style.bg, color: style.text, borderColor: style.border }}
                      >
                        {t(`actions.${e.action}`, { defaultValue: e.action })}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#888888]">{translateResource(e.resource)}</td>
                    <td className="px-4 py-3 text-[#888888] max-w-xs truncate text-xs">{translateDetail(e.detail)}</td>
                    <td className="px-4 py-3 text-[#888888] text-xs font-mono">{e.ip_address || '--'}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-[#888888]">
            {t('pagination.page_of', { page, total: totalPages })}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#2a2a2a] text-[#D0D0D0] hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} /> {t('pagination.prev')}
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#2a2a2a] text-[#D0D0D0] hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              {t('pagination.next')} <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
