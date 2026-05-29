import { useState } from 'react'
import { callMcpTool } from '../api/mcp'
import type { McpResult } from '../types'
import { JsonPanel } from '../components/JsonPanel'
import { ErrorBanner } from '../components/ErrorBanner'
import { ExampleChips } from '../components/ExampleChips'
import { Spinner } from '../components/Spinner'

const TOOLS = [
  {
    id: 'normalize_claim',
    label: 'Normalize Claim',
    placeholder: 'Embedding drift hurts retrieval quality',
    examples: [
      { label: 'Embedding drift', value: 'Embedding drift hurts retrieval quality' },
      { label: 'Chunk overlap', value: 'High chunk overlap improves context but increases cost' },
      { label: 'HyDE retrieval', value: 'HyDE can introduce retrieval drift when the hypothetical answer diverges' },
    ],
  },
  {
    id: 'lookup_venue_metadata',
    label: 'Venue Lookup',
    placeholder: 'arXiv',
    examples: [
      { label: 'arXiv', value: 'arXiv' },
      { label: 'NeurIPS', value: 'NeurIPS' },
      { label: 'Internal RFC', value: 'Internal RFC' },
    ],
  },
  {
    id: 'build_reading_plan',
    label: 'Reading Plan',
    placeholder: 'MCP integration and agent tool design',
    examples: [
      { label: 'MCP integration', value: 'MCP integration and agent tool design' },
      { label: 'RAG failure modes', value: 'RAG failure modes and mitigation strategies' },
      { label: 'LangGraph workflows', value: 'LangGraph stateful multi-agent orchestration' },
    ],
  },
]

export function McpPage() {
  const [activeTool, setActiveTool] = useState(TOOLS[0].id)
  const [value, setValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<McpResult | null>(null)

  const tool = TOOLS.find((t) => t.id === activeTool)!

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!value.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await callMcpTool(activeTool, value))
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">MCP Tools</h2>
        <p className="mt-1 text-sm text-gray-500">Domain tools exposed via the Model Context Protocol.</p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex gap-2 border-b border-gray-200 pb-3">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => { setActiveTool(t.id); setValue(''); setResult(null); setError(null) }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTool === t.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder={tool.placeholder}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <ExampleChips chips={tool.examples} onSelect={setValue} />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Call
            </button>
          </div>
        </form>
      </div>

      {loading && <Spinner />}
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {result && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="font-medium">tool:</span> {result.name}
            <span className="font-medium ml-2">provider:</span> {result.provider}
          </div>
          <JsonPanel data={result.payload} />
        </div>
      )}
    </div>
  )
}
