import { useState } from 'react'
import { RagPage } from './pages/RagPage'
import { AgentPage } from './pages/AgentPage'
import { WorkflowPage } from './pages/WorkflowPage'
import { MemoryPage } from './pages/MemoryPage'
import { McpPage } from './pages/McpPage'
import { EvaluatePage } from './pages/EvaluatePage'
import { GuidePage } from './pages/GuidePage'
import { UploadPage } from './pages/UploadPage'

type Page = 'rag' | 'agent' | 'workflow' | 'memory' | 'mcp' | 'evaluate' | 'upload' | 'guide'

const NAV: { id: Page; label: string; icon: string; dividerBefore?: boolean }[] = [
  { id: 'rag', label: 'RAG Query', icon: '🔍' },
  { id: 'agent', label: 'Agent', icon: '🤖' },
  { id: 'workflow', label: 'Workflow', icon: '🔀' },
  { id: 'memory', label: 'Memory', icon: '🧠' },
  { id: 'mcp', label: 'MCP Tools', icon: '🔧' },
  { id: 'evaluate', label: 'Evaluate', icon: '📊' },
  { id: 'upload', label: 'Upload Docs', icon: '📤', dividerBefore: true },
  { id: 'guide', label: 'User Guide', icon: '📖' },
]

const PAGES: Record<Page, React.ReactNode> = {
  rag: <RagPage />,
  agent: <AgentPage />,
  workflow: <WorkflowPage />,
  memory: <MemoryPage />,
  mcp: <McpPage />,
  evaluate: <EvaluatePage />,
  upload: <UploadPage />,
  guide: <GuidePage />,
}

export default function App() {
  const [page, setPage] = useState<Page>('rag')

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900">
      {/* Sidebar */}
      <aside className="flex w-56 shrink-0 flex-col border-r border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-4 py-5">
          <h1 className="text-base font-bold tracking-tight text-gray-900">genai-lab</h1>
          <p className="mt-0.5 text-xs text-gray-400">Research Assistant</p>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          {NAV.map(({ id, label, icon, dividerBefore }) => (
            <div key={id}>
              {dividerBefore && <div className="my-2 mx-4 border-t border-gray-100" />}
              <button
                onClick={() => setPage(id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                  page === id
                    ? 'bg-blue-50 text-blue-700 font-medium border-r-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span>{icon}</span>
                {label}
              </button>
            </div>
          ))}
        </nav>
        <div className="border-t border-gray-200 px-4 py-3 text-xs text-gray-400">
          dev profile · local corpus
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-8">
        {PAGES[page]}
      </main>
    </div>
  )
}
