import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { api } from '../lib/api'
import Markdown from '../components/Markdown'

export default function SkillDetail() {
  const { name } = useParams()
  const { t } = useTranslation('skillDetail')
  const [content, setContent] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (name) {
      api.getRaw(`/skills/${name}`)
        .then(setContent)
        .catch(() => setContent(t('error.notFound')))
        .finally(() => setLoading(false))
    }
  }, [name, t])

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-48 mb-4 rounded" />
        <div className="skeleton h-96 rounded-xl" />
      </div>
    )
  }

  return (
    <div>
      <Link to="/skills" className="text-[#D1F541] text-sm hover:underline mb-4 inline-block">
        &larr; {t('nav.backToSkills')}
      </Link>
      <h1 className="text-2xl font-bold text-[#FFFFFF] mb-6">{name}</h1>
      <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl p-6">
        <div className="markdown-content">
          <Markdown>{content}</Markdown>
        </div>
      </div>
    </div>
  )
}
