import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { t } = useTranslation('login')
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError(t('errors.required'))
      return
    }

    setSubmitting(true)
    try {
      await login(username.trim(), password)
    } catch (ex: unknown) {
      setError(ex instanceof Error ? ex.message : t('errors.loginFailed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center px-4 font-[Inter]">
      <div className="w-full max-w-md">
        <div className="bg-[#1A1A1A] rounded-2xl border border-[#2a2a2a] p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="text-[#D1F541]">{t('brand.name')}</span>
            </h1>
            <p className="text-[#888888] text-sm mt-2">{t('header.subtitle')}</p>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.username.label')}</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#111111] border border-[#2a2a2a] text-white placeholder-[#888888] focus:outline-none focus:border-[#D1F541] focus:ring-1 focus:ring-[#D1F541] transition-colors text-sm"
                placeholder={t('fields.username.placeholder')}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#D0D0D0] mb-1.5">{t('fields.password.label')}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#111111] border border-[#2a2a2a] text-white placeholder-[#888888] focus:outline-none focus:border-[#D1F541] focus:ring-1 focus:ring-[#D1F541] transition-colors text-sm"
                placeholder={t('fields.password.placeholder')}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-[#D1F541] text-[#111111] font-semibold text-sm hover:bg-[#D1F541]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {submitting ? t('actions.signingIn') : t('actions.signIn')}
            </button>
          </form>
        </div>

        {/* Credits */}
        <div className="text-center mt-6">
          <div className="text-[#888888] text-xs">
            {t('hints.by')} <span className="font-semibold text-[#D1F541]/70">{t('hints.credits_org')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
