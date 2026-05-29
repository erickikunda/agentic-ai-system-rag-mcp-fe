import { useState } from 'react'
import { getMemory } from '../api/memory'
import type { MemorySnapshot } from '../types'
import { Badge } from '../components/Badge'
import { ErrorBanner } from '../components/ErrorBanner'
import { ExampleChips } from '../components/ExampleChips'
import { Spinner } from '../components/Spinner'

const EXAMPLES = [
  { label: 'Embedding drift', value: 'embedding drift preferences' },
  { label: 'Retrieval quality', value: 'RAG retrieval quality and chunking' },
  { label: 'LangGraph memory', value: 'LangGraph checkpointing and memory' },
]

export function MemoryPage() {
  const [query, setQuery] = useState('')
  const [userId, setUserId] = useState('demo-user')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<MemorySnapshot | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await getMemory(query, userId))
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Memory</h2>
        <p className="mt-1 text-sm text-gray-500">Retrieve short-term, long-term, and entity memory for a user.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <input
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="embedding drift preferences"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <ExampleChips chips={EXAMPLES} onSelect={setQuery} />
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            User ID
            <input
              className="rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none w-32"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="ml-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Retrieve
          </button>
        </div>
      </form>

      {loading && <Spinner />}
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {result && (
        <div className="space-y-4">
          {result.short_term_context && (
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Short-term Context</h3>
              <pre className="text-xs text-gray-700 whitespace-pre-wrap font-mono bg-gray-50 p-3 rounded-lg">{result.short_term_context}</pre>
            </section>
          )}

          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Long-term Memory ({result.long_term_context.length})</h3>
            {result.long_term_context.length === 0
              ? <p className="text-sm text-gray-400">No results.</p>
              : (
                <ul className="space-y-2">
                  {result.long_term_context.map((r) => (
                    <li key={r.key} className="flex gap-3 text-sm">
                      <Badge label={r.kind} variant="blue" />
                      <span className="text-gray-500 shrink-0">score {r.score.toFixed(2)}</span>
                      <span className="text-gray-800">{r.text}</span>
                    </li>
                  ))}
                </ul>
              )}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Entity Memory ({result.entity_context.length})</h3>
            {result.entity_context.length === 0
              ? <p className="text-sm text-gray-400">No entities.</p>
              : (
                <div className="flex flex-wrap gap-2">
                  {result.entity_context.map((r) => (
                    <Badge key={r.key} label={r.metadata['entity'] ?? r.text} variant="gray" />
                  ))}
                </div>
              )}
          </section>
        </div>
      )}
    </div>
  )
}
