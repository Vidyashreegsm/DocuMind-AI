
import { useState, useEffect } from 'react'
import { getDocuments, checkHealth } from './services/api'
import {
  LayoutDashboard,
  Files,
  UploadCloud,
  Search,
  Settings,
  Bell,
  BrainCircuit,
  FileText,
  ArrowUpRight,
  Plus,
  Menu,
  X,
  Clock3,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'My Documents', icon: Files },
  { name: 'Upload Documents', icon: UploadCloud },
  { name: 'AI Search', icon: Search },
]

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Backend data
  const [documents, setDocuments] = useState([])
  const [apiStatus, setApiStatus] = useState('Checking...')
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')

  // Fetch dashboard data
  useEffect(() => {
    let isMounted = true

    const loadDashboard = async () => {
      try {
        const [health, documentData] = await Promise.all([
          checkHealth(),
          getDocuments(),
        ])

        if (!isMounted) return

        setApiStatus(
          health.status === 'healthy' ? 'Connected' : 'Unavailable'
        )

        setDocuments(documentData.documents || [])
        setApiError('')
      } catch (error) {
        if (!isMounted) return

        setApiStatus('Disconnected')
        setApiError(
          error.response?.data?.detail ||
          error.message ||
          'Unable to load dashboard'
        )
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      isMounted = false
    }
  }, [])

  // Calculate statistics
  const totalDocuments = documents.length

  const indexedDocuments = documents.filter(
    (document) => document.indexing_status === 'indexed'
  ).length

  const recentDocuments = [...documents]
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )
    .slice(0, 4)

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const stats = [
    {
      label: 'Total Documents',
      value: loading ? '...' : totalDocuments,
      icon: Files,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
      description: 'Documents in your workspace',
    },
    {
      label: 'Indexed Documents',
      value: loading ? '...' : indexedDocuments,
      icon: BrainCircuit,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10',
      description: 'Ready for semantic search',
    },
    {
      label: 'Storage Used',
      value: '—',
      icon: FileText,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10',
      description: 'Storage tracking not configured',
    },
    {
      label: 'Search Queries',
      value: '—',
      icon: Search,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      description: 'Search analytics not configured',
    },
  ]

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="min-h-screen bg-[#090d18] text-slate-100">

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.07] bg-[#0d1322] transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/[0.07] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/20">
              <BrainCircuit size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight">
                DocuMind<span className="text-violet-400"> AI</span>
              </h1>
              <p className="text-[10px] tracking-[0.2em] text-slate-500">
                DOCUMENT INTELLIGENCE
              </p>
            </div>
          </div>

          <button
            onClick={closeSidebar}
            className="text-slate-400 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-8">
          <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.2em] text-slate-500">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {navigation.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => {
                  setActivePage(name)
                  closeSidebar()
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                  activePage === name
                    ? 'bg-violet-600/15 font-semibold text-violet-300'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <Icon size={18} />
                {name}

                {activePage === name && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400" />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-blue-500/5 p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <Sparkles size={18} />
            </div>

            <p className="text-sm font-semibold">
              AI-powered workspace
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Find insights hidden inside your documents with semantic search.
            </p>

            <button
              onClick={() => setActivePage('AI Search')}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              Explore AI Search <ArrowUpRight size={14} />
            </button>
          </div>

          <button
            onClick={() => setActivePage('Settings')}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/[0.04] hover:text-white"
          >
            <Settings size={18} /> Settings
          </button>

          <div className="mt-4 flex items-center gap-3 border-t border-white/[0.07] pt-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-sm font-bold">
              D
            </div>

            <div>
              <p className="text-sm font-medium">Workspace</p>
              <p className="text-xs text-slate-500">Personal account</p>
            </div>

            <MoreHorizontal className="ml-auto text-slate-500" size={18} />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:pl-64">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/[0.07] bg-[#090d18]/90 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-slate-400 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs text-slate-500">
                Workspace / <span className="text-slate-300">{activePage}</span>
              </p>
              <h2 className="mt-1 text-lg font-semibold">
                {activePage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 sm:flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiStatus === 'Connected'
                    ? 'bg-emerald-400'
                    : apiStatus === 'Checking...'
                    ? 'bg-yellow-400'
                    : 'bg-red-400'
                }`}
              />

              <span
                className={`text-xs ${
                  apiStatus === 'Connected'
                    ? 'text-emerald-300'
                    : apiStatus === 'Checking...'
                    ? 'text-yellow-300'
                    : 'text-red-300'
                }`}
              >
                API {apiStatus}
              </span>
            </div>

            <button
              aria-label="Notifications"
              className="relative rounded-xl border border-white/[0.08] p-2.5 text-slate-400 hover:bg-white/[0.05]"
            >
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-violet-400" />
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-8">

          {activePage === 'Dashboard' ? (
            <>

              {/* Hero */}
              <section className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#21194b] via-[#171c3d] to-[#101b32] p-6 md:p-9">
                <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
                <div className="pointer-events-none absolute bottom-0 right-1/4 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

                <div className="relative z-10 max-w-2xl">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1.5 text-xs text-violet-200">
                    <Sparkles size={14} />
                    Your intelligent document workspace
                  </div>

                  <h3 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                    Your documents.<br />
                    Now <span className="text-violet-300">smarter.</span>
                  </h3>

                  <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300">
                    Upload your documents, discover meaningful insights, and find answers using AI-powered semantic search.
                  </p>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      onClick={() => setActivePage('Upload Documents')}
                      className="flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:bg-violet-400"
                    >
                      <Plus size={17} /> Upload a document
                    </button>

                    <button
                      onClick={() => setActivePage('AI Search')}
                      className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      <Search size={17} /> Search documents
                    </button>
                  </div>
                </div>

                <div className="absolute bottom-7 right-10 hidden opacity-20 md:block">
                  <BrainCircuit size={190} strokeWidth={0.8} />
                </div>
              </section>

              {/* Statistics */}
              <section className="mt-9">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">
                      Workspace overview
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      A quick look at your document activity
                    </p>
                  </div>

                  <span className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-slate-400">
                    All time
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {stats.map(({ label, value, icon: Icon, color, bg, description }) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-white/[0.07] bg-[#101727] p-5 transition hover:border-violet-500/30"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-400">{label}</span>

                        <div className={`rounded-xl p-2.5 ${bg} ${color}`}>
                          <Icon size={19} />
                        </div>
                      </div>

                      <p className="mt-5 text-3xl font-bold tracking-tight">
                        {value}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Recent documents */}
              <section className="mt-9 grid gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-white/[0.07] bg-[#101727] p-6 xl:col-span-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">Recent documents</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Your latest uploaded files
                      </p>
                    </div>

                    <button
                      onClick={() => setActivePage('My Documents')}
                      className="text-xs font-medium text-violet-300 hover:text-violet-200"
                    >
                      View all <ArrowUpRight className="ml-1 inline" size={13} />
                    </button>
                  </div>

                  <div className="mt-5 space-y-3">
                    {loading ? (
                      <div className="py-10 text-center text-sm text-slate-400">
                        Loading your documents...
                      </div>
                    ) : apiError ? (
                      <div className="py-10 text-center text-sm text-red-400">
                        {apiError}
                      </div>
                    ) : recentDocuments.length === 0 ? (
                      <div className="py-10 text-center">
                        <Files size={30} className="mx-auto mb-3 text-slate-500" />
                        <p className="text-sm text-slate-300">
                          No documents uploaded yet
                        </p>
                        <button
                          onClick={() => setActivePage('Upload Documents')}
                          className="mt-4 text-sm text-violet-300"
                        >
                          Upload your first document
                        </button>
                      </div>
                    ) : (
                      recentDocuments.map((document) => (
                        <div
                          key={document.document_id}
                          className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
                        >
                          <div className="rounded-lg bg-violet-500/10 p-3 text-violet-300">
                            <FileText size={20} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-200">
                              {document.filename}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {document.word_count} words · {formatDate(document.created_at)}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-2.5 py-1 text-xs ${
                              document.indexing_status === 'indexed'
                                ? 'bg-emerald-500/10 text-emerald-300'
                                : 'bg-yellow-500/10 text-yellow-300'
                            }`}
                          >
                            {document.indexing_status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Quick actions */}
                <div className="rounded-2xl border border-white/[0.07] bg-[#101727] p-6">
                  <h3 className="font-semibold">Quick actions</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Get started with DocuMind AI
                  </p>

                  <div className="mt-5 space-y-3">
                    <button
                      onClick={() => setActivePage('Upload Documents')}
                      className="flex w-full items-center gap-3 rounded-xl border border-white/[0.07] p-4 text-left transition hover:border-violet-500/30 hover:bg-violet-500/5"
                    >
                      <div className="rounded-lg bg-blue-500/10 p-2.5 text-blue-400">
                        <UploadCloud size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-medium">Upload document</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Add PDF, DOCX or TXT
                        </p>
                      </div>

                      <ArrowUpRight className="ml-auto text-slate-500" size={16} />
                    </button>

                    <button
                      onClick={() => setActivePage('AI Search')}
                      className="flex w-full items-center gap-3 rounded-xl border border-white/[0.07] p-4 text-left transition hover:border-violet-500/30 hover:bg-violet-500/5"
                    >
                      <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400">
                        <BrainCircuit size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-medium">AI semantic search</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Find information by meaning
                        </p>
                      </div>

                      <ArrowUpRight className="ml-auto text-slate-500" size={16} />
                    </button>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-white/[0.07] pt-5 text-xs text-slate-500">
                    <Clock3 size={14} />
                    {loading
                      ? 'Loading workspace data'
                      : `${indexedDocuments} of ${totalDocuments} documents indexed`}
                  </div>
                </div>
              </section>

            </>
          ) : (

            /* Other pages - temporary placeholders */
            <section className="rounded-2xl border border-white/[0.07] bg-[#101727] p-8">
              <div className="mx-auto flex max-w-md flex-col items-center py-12 text-center">
                <div className="mb-5 rounded-2xl bg-violet-500/10 p-4 text-violet-300">
                  {activePage === 'My Documents' ? (
                    <Files size={32} />
                  ) : activePage === 'Upload Documents' ? (
                    <UploadCloud size={32} />
                  ) : activePage === 'AI Search' ? (
                    <Search size={32} />
                  ) : (
                    <Settings size={32} />
                  )}
                </div>

                <h3 className="text-xl font-semibold">{activePage}</h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {activePage === 'Upload Documents'
                    ? 'Upload PDF, DOCX and TXT files. We will connect this page to your FastAPI upload endpoint next.'
                    : activePage === 'AI Search'
                    ? 'Search across your documents using natural language. We will connect this page to your semantic search API next.'
                    : activePage === 'My Documents'
                    ? 'View, organize and manage your uploaded documents. Your document list will load from the backend.'
                    : 'Workspace settings will be available here.'}
                </p>

                <button
                  onClick={() => setActivePage('Dashboard')}
                  className="mt-6 rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 hover:bg-white/5"
                >
                  Back to dashboard
                </button>
              </div>
            </section>
          )}

          {/* Footer */}
          <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-white/[0.07] py-6 text-xs text-slate-600 sm:flex-row">
            <p>© 2026 DocuMind AI. Intelligent document management.</p>

            <p className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              Built with AI
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
