import { useEffect, useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Play, Square, RefreshCw, Terminal, X, Clock } from 'lucide-react'
import { api } from '../lib/api'
import StatusDot from '../components/StatusDot'

interface Service {
  id: string
  name: string
  running: boolean
  command: string
  description: string
  detail: string
}

interface ScheduledTask {
  name: string
  schedule: string
  frequency: string
  time: string
  agent: string
  script: string
  custom?: boolean
}

export default function Scheduler() {
  const { t } = useTranslation('scheduler')
  const [services, setServices] = useState<Service[]>([])
  const [tasks, setTasks] = useState<ScheduledTask[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [terminalService, setTerminalService] = useState<string | null>(null)
  const [terminalLines, setTerminalLines] = useState<string[]>([])
  const [terminalLoading, setTerminalLoading] = useState(false)
  const terminalRef = useRef<HTMLDivElement>(null)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const tServiceName = (svc: Service) => {
    const key = `services.${svc.id}.name`
    const translated = t(key)
    return translated === key ? svc.name : translated
  }

  const tServiceDesc = (svc: Service) => {
    const key = `services.${svc.id}.description`
    const translated = t(key)
    return translated === key ? svc.description : translated
  }

  const tRoutineName = (task: ScheduledTask) => {
    if (task.custom) return task.name
    const scriptKey = (task.script || '').replace('custom/', '').replace('.py', '')
    const key = `routines.${scriptKey}`
    const translated = t(key)
    return translated === key ? task.name : translated
  }

  const tSchedule = (raw: string) => {
    if (!raw) return raw
    const days: Record<string, string> = {
      Monday: t('schedule.days.monday'),
      Tuesday: t('schedule.days.tuesday'),
      Wednesday: t('schedule.days.wednesday'),
      Thursday: t('schedule.days.thursday'),
      Friday: t('schedule.days.friday'),
      Saturday: t('schedule.days.saturday'),
      Sunday: t('schedule.days.sunday'),
    }
    let out = raw
    // Weekday prefix
    for (const [en, pt] of Object.entries(days)) {
      if (out.startsWith(en)) { out = out.replace(en, pt); break }
    }
    // Frequency patterns
    out = out.replace(/^daily/, t('schedule.daily'))
    const mMin = out.match(/^every (\d+) min/)
    if (mMin) out = out.replace(mMin[0], t('schedule.everyMin', { n: mMin[1] }))
    const mHour = out.match(/^every (\d+) hour/)
    if (mHour) out = out.replace(mHour[0], t('schedule.everyHour', { n: mHour[1] }))
    // @ separator → "às"
    out = out.replace(' @ ', ` ${t('schedule.at')} `)
    return out
  }

  const fetchData = () => {
    Promise.all([
      api.get('/services').catch(() => []),
      api.get('/scheduler').catch(() => []),
    ]).then(([svc, sched]) => {
      setServices(Array.isArray(svc) ? svc : [])
      setTasks(Array.isArray(sched) ? sched : [])
    }).finally(() => setLoading(false))
  }

  useEffect(() => { fetchData() }, [])

  const handleAction = async (serviceId: string, action: 'start' | 'stop') => {
    setActionLoading(serviceId)
    try {
      await api.post(`/services/${serviceId}/${action}`)
      setTimeout(() => {
        fetchData()
        setActionLoading(null)
      }, 2000)
    } catch {
      setActionLoading(null)
    }
  }

  const openTerminal = (serviceId: string) => {
    setTerminalService(serviceId)
    setTerminalLines([])
    fetchLogs(serviceId)
    if (pollingRef.current) clearInterval(pollingRef.current)
    pollingRef.current = setInterval(() => fetchLogs(serviceId), 3000)
  }

  const closeTerminal = () => {
    setTerminalService(null)
    setTerminalLines([])
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
    }
  }

  const fetchLogs = async (serviceId: string) => {
    setTerminalLoading(true)
    try {
      const data = await api.get(`/services/${serviceId}/logs`)
      setTerminalLines(data?.lines || [])
      setTimeout(() => {
        if (terminalRef.current) {
          terminalRef.current.scrollTop = terminalRef.current.scrollHeight
        }
      }, 50)
    } catch {
      setTerminalLines([t('terminal.failedToFetch')])
    }
    setTerminalLoading(false)
  }

  useEffect(() => {
    return () => { if (pollingRef.current) clearInterval(pollingRef.current) }
  }, [])

  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
        </div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center">
            <Clock size={20} className="text-[#D1F541]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
            <p className="text-[#888888] mt-0.5 text-sm">{t('header.subtitle')}</p>
          </div>
        </div>
        <button
          onClick={() => { setLoading(true); fetchData() }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#2a2a2a] bg-[#1A1A1A] text-[#888888] hover:text-[#D1F541] hover:border-[#D1F541]/30 transition-colors"
        >
          <RefreshCw size={16} /> {t('header.refresh')}
        </button>
      </div>

      {/* Service Card renderer */}
      {(['service', 'channel'] as const).map((section) => {
        const sectionServices = section === 'service'
          ? services.filter(s => !(s as any).category)
          : services.filter(s => (s as any).category === 'channel')
        if (sectionServices.length === 0) return null
        return (
          <div key={section}>
            <h2 className="text-base font-semibold text-[#D0D0D0] mb-3">
              {section === 'service' ? t('sections.backgroundServices') : t('sections.channels')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-10">
              {sectionServices.map((svc) => (
                <div key={svc.name} className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#D1F541]/30 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <StatusDot status={svc.running ? 'ok' : 'error'} />
                      <h3 className="font-semibold text-[#D0D0D0] text-sm">{tServiceName(svc)}</h3>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                      svc.running
                        ? 'bg-[#D1F541]/10 text-[#D1F541] border border-[#D1F541]/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${svc.running ? 'bg-[#D1F541] animate-pulse' : 'bg-red-400'}`} />
                      {svc.running ? t('status.running') : t('status.stopped')}
                    </span>
                  </div>
                  <p className="text-xs text-[#888888] mb-4">{tServiceDesc(svc)}</p>
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-[11px] text-[#D0D0D0] bg-[#111111] border border-[#2a2a2a] px-2 py-1 rounded font-mono truncate">{svc.command}</code>
                    <div className="flex items-center gap-2 shrink-0">
                      {svc.running && svc.id !== 'dashboard' && (
                        <button
                          onClick={() => openTerminal(svc.id)}
                          className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-[#2a2a2a] bg-[#111111] text-[#888888] hover:text-[#D1F541] hover:border-[#D1F541]/30 transition-colors"
                        >
                          <Terminal size={12} /> {t('actions.logs')}
                        </button>
                      )}
                      {svc.id !== 'dashboard' && svc.id !== 'scheduler' && (
                        <button
                          onClick={() => handleAction(svc.id, svc.running ? 'stop' : 'start')}
                          disabled={actionLoading === svc.id}
                          className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                            svc.running
                              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/20'
                              : 'bg-[#D1F541]/10 text-[#D1F541] hover:bg-[#D1F541]/20 border-[#D1F541]/20'
                          } ${actionLoading === svc.id ? 'opacity-50' : ''}`}
                        >
                          {actionLoading === svc.id ? (
                            <RefreshCw size={12} className="animate-spin" />
                          ) : svc.running ? (
                            <><Square size={12} /> {t('actions.stop')}</>
                          ) : (
                            <><Play size={12} /> {t('actions.start')}</>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {/* Terminal Viewer */}
      {terminalService && (
        <div className="mb-10">
          <div className="bg-[#111111] border border-[#2a2a2a] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-black/30 border-b border-[#2a2a2a]">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-[#D1F541]" />
                <span className="text-sm font-medium text-[#D0D0D0]">
                  {(() => { const s = services.find(s => s.id === terminalService); return s ? tServiceName(s) : terminalService })()} — {t('terminal.logsTitle')}
                </span>
                {terminalLoading && <RefreshCw size={12} className="text-[#888888] animate-spin" />}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchLogs(terminalService)}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-[#888888] hover:text-[#D0D0D0] transition-colors"
                  title={t('header.refresh')}
                >
                  <RefreshCw size={14} />
                </button>
                <button
                  onClick={closeTerminal}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-[#888888] hover:text-red-400 transition-colors"
                  title={t('actions.close')}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
            <div
              ref={terminalRef}
              className="p-4 font-mono text-xs leading-5 text-[#D0D0D0] overflow-y-auto"
              style={{ maxHeight: '400px', minHeight: '200px' }}
            >
              {terminalLines.length > 0 ? (
                terminalLines.map((line, i) => (
                  <div key={i} className="whitespace-pre-wrap hover:bg-white/[0.03] px-1 rounded">
                    {line}
                  </div>
                ))
              ) : (
                <div className="text-[#888888] italic">{t('terminal.noOutput')}</div>
              )}
            </div>
            <div className="px-4 py-2 bg-black/20 border-t border-[#2a2a2a] text-[10px] text-[#888888]">
              {t('terminal.autoRefresh')}
            </div>
          </div>
        </div>
      )}

      {/* Scheduled Tasks */}
      <div className="flex items-center gap-3 mb-3">
        <h2 className="text-base font-semibold text-[#D0D0D0]">{t('sections.scheduledRoutines')}</h2>
        <span className="text-[11px] font-medium text-[#888888] bg-[#2a2a2a] px-2 py-0.5 rounded-full">{tasks.length}</span>
      </div>
      <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[#888888] text-xs uppercase tracking-wider bg-[#111111]/50 border-b border-[#2a2a2a]">
              <th className="text-left p-4 font-medium">{t('columns.task')}</th>
              <th className="text-left p-4 font-medium">{t('columns.schedule')}</th>
              <th className="text-left p-4 font-medium">{t('columns.agent')}</th>
              <th className="text-left p-4 font-medium">{t('columns.script')}</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task, i) => (
              <tr key={i} className="border-t border-[#2a2a2a]/50 hover:bg-white/[0.02] transition-colors">
                <td className="p-4 text-[#D0D0D0] font-medium">
                  <div className="flex items-center gap-2">
                    {tRoutineName(task)}
                    {task.custom ? (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-[#2a2a2a]/60 border-[#2a2a2a] text-[#888888]">{t('badges.custom')}</span>
                    ) : (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-[#D1F541]/8 border-[#D1F541]/20 text-[#D1F541]">{t('badges.core')}</span>
                    )}
                  </div>
                </td>
                <td className="p-4">
                  <code className="text-[11px] bg-[#111111] border border-[#2a2a2a] px-2 py-1 rounded text-[#D0D0D0] font-mono">{tSchedule(task.schedule)}</code>
                </td>
                <td className="p-4">
                  {task.agent === 'system' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#888888]/10 border border-[#888888]/20 text-[#888888]">
                      {t('badges.systematic')}
                    </span>
                  ) : task.agent ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#D1F541]/8 border border-[#D1F541]/20 text-[#D1F541]">
                      @{task.agent}
                    </span>
                  ) : (
                    <span className="text-[#888888]">--</span>
                  )}
                </td>
                <td className="p-4 text-[#888888] text-xs font-mono">{task.script}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
