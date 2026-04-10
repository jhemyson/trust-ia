import { useState, useEffect, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ChevronDown, ChevronRight, Search, Menu, X, BookOpen, Rocket, LayoutDashboard, Bot, Zap, Clock, Plug, Globe, FileText } from 'lucide-react'

const API = import.meta.env.DEV ? 'http://localhost:8080' : ''

interface DocEntry {
  title: string
  slug: string
  path: string
  content_preview?: string
}

interface DocSection {
  title: string
  slug: string
  children: DocEntry[]
}

export default function Docs() {
  const { t } = useTranslation('docs')
  const location = useLocation()
  const navigate = useNavigate()

  // Força pt-BR para os docs no momento — os arquivos EN permanecem no repo
  // mas não são servidos pelo dashboard. Trocar aqui para reabilitar EN.
  const langParam = '?lang=pt-BR'

  const [sections, setSections] = useState<DocSection[]>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSlug, setActiveSlug] = useState('')

  // Derive the current doc slug from the URL
  const getSlugFromPath = useCallback(() => {
    const prefix = '/docs'
    const path = location.pathname
    if (path === prefix || path === prefix + '/') return ''
    return path.slice(prefix.length + 1)
  }, [location.pathname])

  // Load the doc tree
  useEffect(() => {
    fetch(`${API}/api/docs${langParam}`)
      .then((r) => r.json())
      .then((data) => setSections(data.sections || []))
      .catch(() => setSections([]))
  }, [langParam])

  // Load content when slug changes
  useEffect(() => {
    const slug = getSlugFromPath()
    setActiveSlug(slug)

    // Find the matching doc entry
    let docPath = ''
    if (!slug && sections.length > 0) {
      // Default to first doc
      const first = sections[0]?.children?.[0]
      if (first) {
        docPath = first.path
        setActiveSlug(first.slug)
      }
    } else {
      for (const sec of sections) {
        const entry = sec.children.find((c) => c.slug === slug)
        if (entry) {
          docPath = entry.path
          break
        }
      }
    }

    if (!docPath) {
      if (sections.length > 0) setContent(t('error.not_found_md'))
      return
    }

    setLoading(true)
    fetch(`${API}/api/docs/${docPath}${langParam}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found')
        return r.text()
      })
      .then((md) => {
        setContent(md)
        setLoading(false)
      })
      .catch(() => {
        setContent(t('error.load_error_md'))
        setLoading(false)
      })
  }, [getSlugFromPath, sections, langParam])

  const handleNav = (slug: string) => {
    navigate(`/docs/${slug}`)
    setMobileOpen(false)
  }

  const toggleSection = (slug: string) => {
    setCollapsed((prev) => ({ ...prev, [slug]: !prev[slug] }))
  }

  // Filter sections by search (matches title and content_preview)
  const searchLower = search.toLowerCase()
  const filtered = sections
    .map((sec) => ({
      ...sec,
      children: sec.children.filter((c) =>
        c.title.toLowerCase().includes(searchLower) ||
        (c.content_preview && c.content_preview.toLowerCase().includes(searchLower))
      ),
    }))
    .filter((sec) => sec.children.length > 0)

  const sidebar = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-5 flex items-center justify-between border-b border-[#2a2a2a]">
        <div className="flex items-center gap-2">
          <BookOpen size={20} className="text-[#D1F541]" />
          <span className="text-lg font-bold">
            <span className="text-[#D1F541]">{t('header.brand_name')}</span>
            <span className="text-[#888888] ml-1.5 text-sm font-normal">{t('header.brand_docs')}</span>
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded hover:bg-white/10 text-[#888888]"
        >
          <X size={20} />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-3">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-2.5 text-[#888888]" />
          <input
            type="text"
            placeholder={t('search.placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-sm bg-[#1A1A1A] border border-[#2a2a2a] rounded-lg text-[#D0D0D0] placeholder-[#888888] focus:outline-none focus:border-[#D1F541]/50"
          />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {filtered.map((sec) => {
          const sectionIcons: Record<string, typeof Rocket> = {
            'getting-started': Rocket,
            'guides': BookOpen,
            'dashboard': LayoutDashboard,
            'agents': Bot,
            'skills': Zap,
            'routines': Clock,
            'integrations': Plug,
            'real-world': Globe,
            'reference': FileText,
          }
          const Icon = sectionIcons[sec.slug] || FileText
          return (
          <div key={sec.slug} className="mb-2">
            <button
              onClick={() => toggleSection(sec.slug)}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] uppercase tracking-widest text-[#888888] font-semibold hover:text-[#D0D0D0] transition-colors"
            >
              {collapsed[sec.slug] ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
              <Icon size={13} className="text-[#D1F541]/60" />
              {sec.title}
            </button>
            {!collapsed[sec.slug] && (
              <div className="ml-2">
                {sec.children.map((child) => {
                  const matchesContent = search && child.content_preview &&
                    !child.title.toLowerCase().includes(searchLower) &&
                    child.content_preview.toLowerCase().includes(searchLower)
                  const snippetStart = matchesContent
                    ? child.content_preview!.toLowerCase().indexOf(searchLower)
                    : -1
                  const snippet = matchesContent && snippetStart >= 0
                    ? '...' + child.content_preview!.slice(Math.max(0, snippetStart - 20), snippetStart + search.length + 40) + '...'
                    : null

                  return (
                    <button
                      key={child.slug}
                      onClick={() => handleNav(child.slug)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors mb-0.5 block ${
                        activeSlug === child.slug
                          ? 'text-[#D1F541] bg-[#D1F541]/10 border-l-2 border-[#D1F541]'
                          : 'text-[#888888] hover:text-[#D0D0D0] hover:bg-white/5 border-l-2 border-transparent'
                      }`}
                    >
                      {child.title}
                      {snippet && (
                        <span className="block text-xs text-[#555555] mt-0.5 truncate">
                          {snippet}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
          )
        })}
      </nav>

      {/* Back to dashboard */}
      <div className="px-4 py-3 border-t border-[#2a2a2a]/50">
        <a
          href="/"
          className="flex items-center justify-center gap-1.5 text-xs text-[#888888] hover:text-[#D1F541] transition-colors"
        >
          {t('nav.back_to_dashboard')}
        </a>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#111111]">
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-[#1A1A1A] border border-[#2a2a2a] text-[#D0D0D0] hover:text-[#D1F541] transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 bottom-0 w-64 bg-[#0a0a0a] border-r border-[#2a2a2a] flex flex-col z-50
          transition-transform duration-200 ease-in-out
          lg:translate-x-0
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {sidebar}
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-0 lg:ml-64 p-4 lg:p-12 pt-16 lg:pt-12 overflow-auto">
        <div className="max-w-4xl mx-auto">
          {loading && sections.length > 0 ? (
            <div className="text-[#888888] text-sm">{t('loading.content')}</div>
          ) : (
            <article className="docs-content">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  img: ({ src, alt, ...props }) => (
                    <img
                      src={src?.startsWith('/api/') ? `${API}${src}` : src}
                      alt={alt || ''}
                      className="rounded-lg border border-[#2a2a2a] my-4 max-w-full"
                      {...props}
                    />
                  ),
                  a: ({ href, children, ...props }) => (
                    <a
                      href={href}
                      className="text-[#D1F541] hover:underline"
                      target={href?.startsWith('http') ? '_blank' : undefined}
                      rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                      {...props}
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            </article>
          )}
        </div>
      </main>

      <style>{`
        .docs-content h1 {
          font-size: 2rem;
          font-weight: 700;
          color: #F5F5F5;
          margin-bottom: 1rem;
          margin-top: 0;
          line-height: 1.2;
        }
        .docs-content h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #F5F5F5;
          margin-top: 2.5rem;
          margin-bottom: 0.75rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid #2a2a2a;
        }
        .docs-content h3 {
          font-size: 1.2rem;
          font-weight: 600;
          color: #D0D0D0;
          margin-top: 2rem;
          margin-bottom: 0.5rem;
        }
        .docs-content h4 {
          font-size: 1rem;
          font-weight: 600;
          color: #D0D0D0;
          margin-top: 1.5rem;
          margin-bottom: 0.5rem;
        }
        .docs-content p {
          color: #888888;
          line-height: 1.75;
          margin-bottom: 1rem;
        }
        .docs-content ul, .docs-content ol {
          color: #888888;
          margin-bottom: 1rem;
          padding-left: 1.5rem;
        }
        .docs-content li {
          margin-bottom: 0.4rem;
          line-height: 1.7;
        }
        .docs-content code {
          background: #1A1A1A;
          color: #D1F541;
          padding: 0.15rem 0.4rem;
          border-radius: 4px;
          font-size: 0.875rem;
        }
        .docs-content pre {
          background: #0a0a0a;
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          padding: 1rem;
          overflow-x: auto;
          margin-bottom: 1.5rem;
        }
        .docs-content pre code {
          background: none;
          padding: 0;
          color: #D0D0D0;
        }
        .docs-content blockquote {
          border-left: 3px solid #D1F541;
          padding-left: 1rem;
          margin: 1rem 0;
          color: #888888;
        }
        .docs-content table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 1.5rem;
        }
        .docs-content th {
          text-align: left;
          padding: 0.6rem 0.8rem;
          border-bottom: 2px solid #2a2a2a;
          color: #D0D0D0;
          font-weight: 600;
          font-size: 0.875rem;
        }
        .docs-content td {
          padding: 0.5rem 0.8rem;
          border-bottom: 1px solid #1A1A1A;
          color: #888888;
          font-size: 0.875rem;
        }
        .docs-content hr {
          border: none;
          border-top: 1px solid #2a2a2a;
          margin: 2rem 0;
        }
        .docs-content strong {
          color: #D0D0D0;
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}
