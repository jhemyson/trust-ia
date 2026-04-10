import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FolderOpen, File, FileCode, FileText, FileImage, FileJson, Folder, ChevronRight } from 'lucide-react'
import { api } from '../lib/api'

interface FileEntry {
  name: string
  path: string
  type: 'file' | 'directory'
  size?: number
  modified?: string
}

function getFileIcon(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() || ''
  if (['ts', 'tsx', 'js', 'jsx', 'py', 'sh', 'go', 'rs'].includes(ext)) return <FileCode size={18} className="text-[#3498DB]" />
  if (['md', 'txt', 'log', 'env'].includes(ext)) return <FileText size={18} className="text-[#D0D0D0]" />
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico'].includes(ext)) return <FileImage size={18} className="text-[#D1F541]" />
  if (['json', 'yaml', 'yml', 'toml'].includes(ext)) return <FileJson size={18} className="text-yellow-400" />
  if (['html', 'css', 'scss'].includes(ext)) return <FileCode size={18} className="text-orange-400" />
  return <File size={18} className="text-[#888888]" />
}

function formatSize(size?: number): string {
  if (size == null) return ''
  if (size < 1024) return `${size} B`
  if (size < 1048576) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1048576).toFixed(1)} MB`
}

export default function Files() {
  const { t } = useTranslation('files')
  const [files, setFiles] = useState<FileEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPath, setCurrentPath] = useState('')

  const loadDir = (path: string) => {
    setLoading(true)
    setCurrentPath(path)
    api.get(`/files?path=${encodeURIComponent(path)}`)
      .then((data) => setFiles(data || []))
      .catch(() => setFiles([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadDir('')
  }, [])

  const breadcrumbs = currentPath ? currentPath.split('/').filter(Boolean) : []

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#D0D0D0]">{t('header.title')}</h1>
        <p className="text-[#888888] mt-1 text-sm">{t('header.subtitle')}</p>
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 mb-4 text-sm bg-[#1A1A1A] border border-[#2a2a2a] rounded-lg px-3 py-2">
        <button
          onClick={() => loadDir('')}
          className="text-[#D1F541] hover:underline font-medium"
        >
          {t('breadcrumb.root')}
        </button>
        {breadcrumbs.map((part, i) => (
          <span key={i} className="flex items-center gap-1">
            <ChevronRight size={14} className="text-[#888888]" />
            <button
              onClick={() => loadDir(breadcrumbs.slice(0, i + 1).join('/'))}
              className={`hover:underline ${i === breadcrumbs.length - 1 ? 'text-[#D0D0D0] font-medium' : 'text-[#D1F541]'}`}
            >
              {part}
            </button>
          </span>
        ))}
      </div>

      {loading ? (
        <div className="space-y-1">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-11 rounded-lg" />)}
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-[#2a2a2a] flex items-center justify-center mx-auto mb-4">
            <FolderOpen size={28} className="text-[#888888]" />
          </div>
          <p className="text-[#888888]">{t('empty.label')}</p>
        </div>
      ) : (
        <div className="bg-[#1A1A1A] border border-[#2a2a2a] rounded-xl overflow-hidden">
          {files
            .sort((a, b) => {
              if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
              return a.name.localeCompare(b.name)
            })
            .map((f, i) => (
              <button
                key={i}
                onClick={() => f.type === 'directory' && loadDir(f.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/[0.03] transition-colors border-t border-[#2a2a2a]/50 first:border-t-0 ${
                  f.type === 'directory' ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                {f.type === 'directory' ? (
                  <Folder size={18} className="text-[#D1F541]" />
                ) : (
                  getFileIcon(f.name)
                )}
                <span className={`flex-1 text-sm ${f.type === 'directory' ? 'text-[#D0D0D0] font-medium' : 'text-[#D0D0D0]'}`}>
                  {f.name}
                </span>
                {f.size != null && (
                  <span className="text-[11px] text-[#888888] font-mono tabular-nums">
                    {formatSize(f.size)}
                  </span>
                )}
                {f.modified && <span className="text-[11px] text-[#888888]">{f.modified}</span>}
                {f.type === 'directory' && <ChevronRight size={16} className="text-[#888888]" />}
              </button>
            ))}
        </div>
      )}
    </div>
  )
}
