import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Library, Search, FolderPlus, Play, Trash2, RefreshCw, Download, Database, Layers, Grid3X3 } from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

interface MiningStatus {
  pid: number
  started_at: string
  sources: string[]
}

interface PalaceStats {
  total_drawers: number
  wings: string[]
  rooms: string[]
}

interface StatusData {
  installed: boolean
  version: string | null
  palace_path: string
  stats: PalaceStats | null
  sources_count: number
  mining: MiningStatus | null
}

interface Source {
  path: string
  label: string
  wing: string | null
  added_at: string
  last_indexed: string | null
}

interface SearchResult {
  text: string
  wing: string
  room: string
  source_file: string
  similarity: number
}

interface SearchResponse {
  query: string
  filters: Record<string, string | null>
  results: SearchResult[]
}

type Tab = 'status' | 'sources' | 'search'

export default function MemPalace() {
  const { t } = useTranslation('mempalace')
  const { hasPermission } = useAuth()
  const canManage = hasPermission('mempalace', 'manage')

  const [tab, setTab] = useState<Tab>('status')
  const [status, setStatus] = useState<StatusData | null>(null)
  const [sources, setSources] = useState<Source[]>([])
  const [loading, setLoading] = useState(true)
  const [installing, setInstalling] = useState(false)
  const [mining, setMining] = useState(false)

  // Sources form
  const [newPath, setNewPath] = useState('')
  const [newLabel, setNewLabel] = useState('')
  const [newWing, setNewWing] = useState('')
  const [addingSource, setAddingSource] = useState(false)

  // Search
  const [query, setQuery] = useState('')
  const [searchWing, setSearchWing] = useState('')
  const [searchRoom, setSearchRoom] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null)
  const [searching, setSearching] = useState(false)

  const loadStatus = useCallback(async () => {
    try {
      const s = await api.get('/mempalace/status')
      setStatus(s)
    } catch {
      setStatus(null)
    }
  }, [])

  const loadSources = useCallback(async () => {
    try {
      const data = await api.get('/mempalace/sources')
      setSources(data.sources || [])
    } catch {
      setSources([])
    }
  }, [])

  useEffect(() => {
    Promise.all([loadStatus(), loadSources()]).finally(() => setLoading(false))
  }, [loadStatus, loadSources])

  // Poll while mining is active
  useEffect(() => {
    if (!status?.mining) return
    const id = setInterval(loadStatus, 5000)
    return () => clearInterval(id)
  }, [status?.mining, loadStatus])

  const handleInstall = async () => {
    setInstalling(true)
    try {
      await api.post('/mempalace/install')
      await loadStatus()
    } catch { /* ignore */ }
    setInstalling(false)
  }

  const handleAddSource = async () => {
    if (!newPath.trim()) return
    setAddingSource(true)
    try {
      const data = await api.post('/mempalace/sources', {
        path: newPath.trim(),
        label: newLabel.trim() || undefined,
        wing: newWing.trim() || undefined,
      })
      setSources(data.sources || [])
      setNewPath('')
      setNewLabel('')
      setNewWing('')
    } catch { /* ignore */ }
    setAddingSource(false)
  }

  const handleDeleteSource = async (idx: number) => {
    try {
      const data = await api.delete(`/mempalace/sources/${idx}`)
      setSources(data.sources || [])
    } catch { /* ignore */ }
  }

  const handleMine = async (sourceIndex?: number) => {
    setMining(true)
    try {
      await api.post('/mempalace/mine', {
        source_index: sourceIndex ?? null,
      })
      await loadStatus()
      await loadSources()
    } catch { /* ignore */ }
    setMining(false)
  }

  const handleSearch = async () => {
    if (!query.trim()) return
    setSearching(true)
    try {
      const params = new URLSearchParams({ q: query.trim(), n: '10' })
      if (searchWing) params.set('wing', searchWing)
      if (searchRoom) params.set('room', searchRoom)
      const data = await api.get(`/mempalace/search?${params}`)
      setSearchResults(data)
    } catch {
      setSearchResults(null)
    }
    setSearching(false)
  }

  const tabs: { key: Tab; labelKey: string }[] = [
    { key: 'status', labelKey: 'tabs.status' },
    { key: 'sources', labelKey: 'tabs.sources' },
    { key: 'search', labelKey: 'tabs.search' },
  ]

  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#FFFFFF]">{t('header.title')}</h1>
          <p className="text-[#888888] mt-1">{t('header.subtitle')}</p>
        </div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#FFFFFF]">{t('header.title')}</h1>
        <p className="text-[#888888] mt-1">{t('header.subtitle')}</p>
      </div>

      {/* Not installed */}
      {!status?.installed && (
        <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-8 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-[#D1F541]/10 flex items-center justify-center mx-auto mb-4">
            <Library size={32} className="text-[#D1F541]" />
          </div>
          <h2 className="text-xl font-semibold text-[#FFFFFF] mb-2">{t('notInstalled.title')}</h2>
          <p className="text-[#888888] text-sm mb-6">
            {t('notInstalled.description')}
          </p>
          {canManage ? (
            <button
              onClick={handleInstall}
              disabled={installing}
              className="px-6 py-2.5 bg-[#D1F541] text-[#111111] rounded-lg font-medium text-sm hover:bg-[#D1F541]/90 transition-colors disabled:opacity-50"
            >
              {installing ? (
                <span className="flex items-center gap-2">
                  <RefreshCw size={14} className="animate-spin" /> {t('notInstalled.installing')}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Download size={14} /> {t('notInstalled.installButton')}
                </span>
              )}
            </button>
          ) : (
            <p className="text-xs text-[#888888]">{t('notInstalled.noPermission')}</p>
          )}
        </div>
      )}

      {/* Installed */}
      {status?.installed && (
        <>
          {/* Tabs */}
          <div className="flex gap-1 mb-6 border-b border-[#2a2a2a]">
            {tabs.map((tabItem) => (
              <button
                key={tabItem.key}
                onClick={() => setTab(tabItem.key)}
                className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                  tab === tabItem.key
                    ? 'text-[#D1F541] border-[#D1F541]'
                    : 'text-[#888888] border-transparent hover:text-[#D0D0D0]'
                }`}
              >
                {t(tabItem.labelKey)}
              </button>
            ))}
          </div>

          {/* Status Tab */}
          {tab === 'status' && (
            <div className="space-y-6">
              {/* Metric cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <Layers size={14} className="text-[#D1F541]" />
                    <span className="text-xs text-[#888888] uppercase tracking-wider">{t('statusTab.wings')}</span>
                  </div>
                  <p className="text-2xl font-bold text-[#FFFFFF]">{status.stats?.wings.length || 0}</p>
                  {status.stats?.wings && status.stats.wings.length > 0 && (
                    <p className="text-xs text-[#888888] mt-1 truncate">{status.stats.wings.join(', ')}</p>
                  )}
                </div>
                <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <Grid3X3 size={14} className="text-[#D1F541]" />
                    <span className="text-xs text-[#888888] uppercase tracking-wider">{t('statusTab.rooms')}</span>
                  </div>
                  <p className="text-2xl font-bold text-[#FFFFFF]">{status.stats?.rooms.length || 0}</p>
                  {status.stats?.rooms && status.stats.rooms.length > 0 && (
                    <p className="text-xs text-[#888888] mt-1 truncate">{status.stats.rooms.join(', ')}</p>
                  )}
                </div>
                <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <Database size={14} className="text-[#D1F541]" />
                    <span className="text-xs text-[#888888] uppercase tracking-wider">{t('statusTab.drawers')}</span>
                  </div>
                  <p className="text-2xl font-bold text-[#FFFFFF]">{status.stats?.total_drawers || 0}</p>
                </div>
              </div>

              {/* Mining status */}
              {status.mining && (
                <div className="bg-[#D1F541]/5 border border-[#D1F541]/20 rounded-xl p-4 flex items-center gap-3">
                  <RefreshCw size={16} className="text-[#D1F541] animate-spin" />
                  <div>
                    <p className="text-sm text-[#FFFFFF] font-medium">{t('statusTab.mining.inProgress')}</p>
                    <p className="text-xs text-[#888888]">
                      {t('statusTab.mining.started', {
                        time: new Date(status.mining.started_at).toLocaleTimeString(),
                        count: status.mining.sources.length,
                      })}
                    </p>
                  </div>
                </div>
              )}

              {/* Version info */}
              <div className="flex items-center gap-4 text-xs text-[#888888]">
                <span>{t('statusTab.version', { version: status.version })}</span>
                <span>{status.palace_path}</span>
                <span>{t('statusTab.sourcesCount', { count: status.sources_count })}</span>
              </div>
            </div>
          )}

          {/* Sources Tab */}
          {tab === 'sources' && (
            <div className="space-y-6">
              {/* Add source form */}
              {canManage && (
                <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-[#D0D0D0] mb-4 flex items-center gap-2">
                    <FolderPlus size={14} className="text-[#D1F541]" />
                    {t('sourcesTab.addSource.title')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder={t('sourcesTab.addSource.pathPlaceholder')}
                      value={newPath}
                      onChange={(e) => setNewPath(e.target.value)}
                      className="bg-[#111111] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-[#FFFFFF] placeholder-[#888888] focus:border-[#D1F541] focus:outline-none sm:col-span-3"
                    />
                    <input
                      type="text"
                      placeholder={t('sourcesTab.addSource.labelPlaceholder')}
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      className="bg-[#111111] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-[#FFFFFF] placeholder-[#888888] focus:border-[#D1F541] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder={t('sourcesTab.addSource.wingPlaceholder')}
                      value={newWing}
                      onChange={(e) => setNewWing(e.target.value)}
                      className="bg-[#111111] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-[#FFFFFF] placeholder-[#888888] focus:border-[#D1F541] focus:outline-none"
                    />
                    <button
                      onClick={handleAddSource}
                      disabled={addingSource || !newPath.trim()}
                      className="px-4 py-2 bg-[#D1F541] text-[#111111] rounded-lg font-medium text-sm hover:bg-[#D1F541]/90 transition-colors disabled:opacity-50"
                    >
                      {addingSource ? t('sourcesTab.addSource.adding') : t('sourcesTab.addSource.add')}
                    </button>
                  </div>
                </div>
              )}

              {/* Sources list */}
              {sources.length === 0 ? (
                <div className="text-center py-12 text-[#888888] text-sm">
                  {t('sourcesTab.empty')}
                </div>
              ) : (
                <div className="space-y-2">
                  {canManage && (
                    <div className="flex justify-end mb-2">
                      <button
                        onClick={() => handleMine()}
                        disabled={mining || !!status?.mining}
                        className="px-4 py-2 bg-[#D1F541]/10 text-[#D1F541] rounded-lg text-sm font-medium hover:bg-[#D1F541]/20 transition-colors disabled:opacity-50 flex items-center gap-2"
                      >
                        <Play size={14} /> {t('sourcesTab.indexAll')}
                      </button>
                    </div>
                  )}
                  {sources.map((source, idx) => (
                    <div key={idx} className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-4 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#FFFFFF] truncate">{source.label}</p>
                        <p className="text-xs text-[#888888] truncate">{source.path}</p>
                        <div className="flex gap-3 mt-1">
                          {source.wing && (
                            <span className="text-xs px-1.5 py-0.5 rounded bg-[#D1F541]/10 text-[#D1F541]">
                              {source.wing}
                            </span>
                          )}
                          <span className="text-xs text-[#888888]">
                            {source.last_indexed
                              ? t('sourcesTab.indexed', { date: new Date(source.last_indexed).toLocaleDateString() })
                              : t('sourcesTab.notIndexed')}
                          </span>
                        </div>
                      </div>
                      {canManage && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleMine(idx)}
                            disabled={mining || !!status?.mining}
                            className="p-2 rounded-lg text-[#888888] hover:text-[#D1F541] hover:bg-[#D1F541]/10 transition-colors disabled:opacity-50"
                            title={t('sourcesTab.indexSource')}
                          >
                            <Play size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteSource(idx)}
                            className="p-2 rounded-lg text-[#888888] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title={t('sourcesTab.removeSource')}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Search Tab */}
          {tab === 'search' && (
            <div className="space-y-6">
              {/* Search bar */}
              <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5">
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]" />
                    <input
                      type="text"
                      placeholder={t('searchTab.placeholder')}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="w-full bg-[#111111] border border-[#2a2a2a] rounded-lg pl-10 pr-3 py-2.5 text-sm text-[#FFFFFF] placeholder-[#888888] focus:border-[#D1F541] focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={handleSearch}
                    disabled={searching || !query.trim()}
                    className="px-5 py-2.5 bg-[#D1F541] text-[#111111] rounded-lg font-medium text-sm hover:bg-[#D1F541]/90 transition-colors disabled:opacity-50"
                  >
                    {searching ? t('searchTab.searching') : t('searchTab.search')}
                  </button>
                </div>
                {/* Filters */}
                {status?.stats && (status.stats.wings.length > 0 || status.stats.rooms.length > 0) && (
                  <div className="flex gap-3 mt-3">
                    {status.stats.wings.length > 0 && (
                      <select
                        value={searchWing}
                        onChange={(e) => setSearchWing(e.target.value)}
                        className="bg-[#111111] border border-[#2a2a2a] rounded-lg px-3 py-1.5 text-xs text-[#D0D0D0] focus:border-[#D1F541] focus:outline-none"
                      >
                        <option value="">{t('searchTab.allWings')}</option>
                        {status.stats.wings.map((w) => (
                          <option key={w} value={w}>{w}</option>
                        ))}
                      </select>
                    )}
                    {status.stats.rooms.length > 0 && (
                      <select
                        value={searchRoom}
                        onChange={(e) => setSearchRoom(e.target.value)}
                        className="bg-[#111111] border border-[#2a2a2a] rounded-lg px-3 py-1.5 text-xs text-[#D0D0D0] focus:border-[#D1F541] focus:outline-none"
                      >
                        <option value="">{t('searchTab.allRooms')}</option>
                        {status.stats.rooms.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
              </div>

              {/* Results */}
              {searchResults && (
                <div>
                  <p className="text-xs text-[#888888] mb-3">
                    {t('searchTab.resultsCount', { count: searchResults.results.length, query: searchResults.query })}
                  </p>
                  {searchResults.results.length === 0 ? (
                    <div className="text-center py-12 text-[#888888] text-sm">
                      {t('searchTab.noResults')}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.results.map((r, i) => (
                        <div key={i} className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-4 hover:border-[#D1F541]/30 transition-colors">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <p className="text-xs text-[#888888] truncate flex-1">{r.source_file}</p>
                            <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${
                              r.similarity > 0.8
                                ? 'bg-[#D1F541]/10 text-[#D1F541]'
                                : r.similarity > 0.6
                                  ? 'bg-yellow-500/10 text-yellow-400'
                                  : 'bg-white/5 text-[#888888]'
                            }`}>
                              {(r.similarity * 100).toFixed(0)}%
                            </span>
                          </div>
                          <p className="text-sm text-[#D0D0D0] whitespace-pre-wrap line-clamp-4">{r.text}</p>
                          <div className="flex gap-2 mt-2">
                            {r.wing && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#D1F541]/10 text-[#D1F541]">{r.wing}</span>
                            )}
                            {r.room && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-[#888888]">{r.room}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {!searchResults && (
                <div className="text-center py-12 text-[#888888] text-sm">
                  {t('searchTab.empty')}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
