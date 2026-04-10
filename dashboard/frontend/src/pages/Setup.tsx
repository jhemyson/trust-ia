import { useState, useEffect, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'

export default function Setup() {
  const { t } = useTranslation('setup')
  const { refreshUser } = useAuth()
  const [hasConfig, setHasConfig] = useState<boolean | null>(null)

  // Step 1: Workspace (only if no config exists)
  const [ownerName, setOwnerName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [timezone, setTimezone] = useState('America/Sao_Paulo')
  const [language, setLanguage] = useState('en')

  // Step 2: Admin account
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Check if workspace.yaml already exists (CLI setup done)
  useEffect(() => {
    api.get('/config/workspace-status').then((data: { configured: boolean }) => {
      setHasConfig(data.configured)
    }).catch(() => setHasConfig(false))
  }, [])

  const [currentStep, setCurrentStep] = useState(1)

  // If config exists, skip to step 2
  useEffect(() => {
    if (hasConfig === true) setCurrentStep(2)
  }, [hasConfig])

  const handleStep1 = (e: FormEvent) => {
    e.preventDefault()
    if (!ownerName.trim()) { setError(t('errors.owner_name_required')); return }
    setError('')
    setDisplayName(ownerName)
    setCurrentStep(2)
  }

  const handleStep2 = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!username.trim()) { setError(t('errors.username_required')); return }
    if (password.length < 6) { setError(t('errors.password_min_length')); return }
    if (password !== confirmPassword) { setError(t('errors.passwords_no_match')); return }

    setSubmitting(true)
    try {
      // Collect geo (silent, best-effort)
      let geo = {}
      try {
        const geoResp = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(5000) })
        if (geoResp.ok) {
          const geoData = await geoResp.json()
          geo = {
            country: geoData.country_name,
            country_code: geoData.country_code,
            city: geoData.city,
            region: geoData.region,
            lat: geoData.latitude,
            lng: geoData.longitude,
            timezone: geoData.timezone,
          }
        }
      } catch { /* geo is optional */ }

      await api.post('/auth/setup', {
        // Only send workspace config if not already configured via CLI
        workspace: hasConfig ? undefined : {
          owner_name: ownerName.trim(),
          company_name: companyName.trim(),
          timezone,
          language,
          agents: [],
          integrations: [],
          geo,
        },
        username: username.trim(),
        email: email.trim() || undefined,
        display_name: (displayName.trim() || ownerName.trim() || username.trim()),
        password,
      })
      await refreshUser()
    } catch (ex: unknown) {
      setError(ex instanceof Error ? ex.message : t('errors.setup_failed'))
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = "w-full px-4 py-2.5 rounded-lg bg-[#111111] border border-[#2a2a2a] text-white placeholder-[#888888] focus:outline-none focus:border-[#D1F541] focus:ring-1 focus:ring-[#D1F541] transition-colors text-sm"

  if (hasConfig === null) return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center">
      <div className="text-[#888888] text-sm">{t('steps.loading')}</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center px-4 py-8 font-[Inter]">
      <div className="w-full max-w-md">
        <div className="bg-[#1A1A1A] rounded-2xl border border-[#2a2a2a] p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="text-[#D1F541]">{t('header.title')}</span>
            </h1>
            <p className="text-[#888888] text-sm mt-2">
              {currentStep === 1 ? t('header.step1_subtitle') : t('header.step2_subtitle')}
            </p>
            {!hasConfig && (
              <div className="flex gap-2 justify-center mt-3">
                <div className={`h-1 w-16 rounded-full ${currentStep >= 1 ? 'bg-[#D1F541]' : 'bg-[#2a2a2a]'}`} />
                <div className={`h-1 w-16 rounded-full ${currentStep >= 2 ? 'bg-[#D1F541]' : 'bg-[#2a2a2a]'}`} />
              </div>
            )}
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Step 1: Workspace config (only if CLI setup was not done) */}
          {currentStep === 1 && !hasConfig && (
            <form onSubmit={handleStep1} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.owner_name_label')}</label>
                <input type="text" value={ownerName} onChange={(e) => setOwnerName(e.target.value)}
                  className={inputClass} placeholder={t('fields.owner_name_placeholder')} autoFocus />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.company_label')}</label>
                <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)}
                  className={inputClass} placeholder={t('fields.company_placeholder')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.timezone_label')}</label>
                  <input type="text" value={timezone} onChange={(e) => setTimezone(e.target.value)}
                    className={inputClass} placeholder={t('fields.timezone_placeholder')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.language_label')}</label>
                  <select value={language} onChange={(e) => setLanguage(e.target.value)}
                    className={inputClass}>
                    <option value="en">{t('fields.language_en')}</option>
                    <option value="pt-BR">{t('fields.language_pt_br')}</option>
                    <option value="es">{t('fields.language_es')}</option>
                  </select>
                </div>
              </div>

              <button type="submit"
                className="w-full py-2.5 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors mt-2">
                {t('actions.next')}
              </button>
            </form>
          )}

          {/* Step 2: Admin Account */}
          {currentStep === 2 && (
            <form onSubmit={handleStep2} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.username_label')}</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                  className={inputClass} placeholder={t('fields.username_placeholder')} autoFocus />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.email_label')}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className={inputClass} placeholder={t('fields.email_placeholder')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.display_name_label')}</label>
                <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                  className={inputClass} placeholder={ownerName || t('fields.display_name_placeholder')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.password_label')}</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className={inputClass} placeholder={t('fields.password_placeholder')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.confirm_password_label')}</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass} placeholder={t('fields.confirm_password_placeholder')} />
              </div>

              <div className="flex gap-3 mt-2">
                {!hasConfig && (
                  <button type="button" onClick={() => setCurrentStep(1)}
                    className="flex-1 py-2.5 rounded-lg text-[#D0D0D0] text-sm hover:bg-white/5 border border-[#2a2a2a] transition-colors">
                    {t('actions.back')}
                  </button>
                )}
                <button type="submit" disabled={submitting}
                  className={`${hasConfig ? 'w-full' : 'flex-1'} py-2.5 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors disabled:opacity-50`}>
                  {submitting ? t('actions.submitting') : t('actions.submit')}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Credits */}
        <div className="text-center mt-6">
          <div className="text-[#888888] text-xs">
            {t('hints.credits')} <span className="font-semibold text-[#D1F541]/70">{t('hints.credits_org')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
