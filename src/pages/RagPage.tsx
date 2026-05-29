import { useState } from 'react'
import { queryRag } from '../api/rag'
import type { RagAnswer } from '../types'
import { CitationList } from '../components/CitationList'
import { ErrorBanner } from '../components/ErrorBanner'
import { ExampleChips } from '../components/ExampleChips'
import { Spinner } from '../components/Spinner'

const EXAMPLES = [
  { label: 'What is embedding drift?', value: 'What is embedding drift?' },
  { label: 'Chunk overlap trade-offs', value: 'What are the trade-offs of chunk overlap in document ingestion?' },
  { label: 'Compare retrieval strategies', value: 'Compare similarity search versus hybrid retrieval for technical queries.' },
]

export function RagPage() {
  const [question, setQuestion] = useState('')
  const [strategy, setStrategy] = useState('similarity')
  const [transform, setTransform] = useState('none')
  const [useVectorStore, setUseVectorStore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<RagAnswer | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!question.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const answer = await queryRag({ question, strategy, transform, use_vector_store: useVectorStore })
      setResult(answer)
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">RAG Query Engine</h2>
        <p className="mt-1 text-sm text-gray-500">Retrieval-augmented answers with citations from the research corpus.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <textarea
          className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          rows={3}
          placeholder="What is embedding drift?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <ExampleChips chips={EXAMPLES} onSelect={setQuestion} />
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            Strategy
            <select
              className="rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none"
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
            >
              <option value="similarity">Similarity</option>
              <option value="mmr">MMR</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            Transform
            <select
              className="rounded border border-gray-300 px-2 py-1 text-sm focus:outline-none"
              value={transform}
              onChange={(e) => setTransform(e.target.value)}
            >
              <option value="none">None</option>
              <option value="hyde">HyDE</option>
              <option value="step_back">Step Back</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              className="rounded border-gray-300"
              checked={useVectorStore}
              onChange={(e) => setUseVectorStore(e.target.checked)}
            />
            Use vector store
          </label>
          <button
            type="submit"
            disabled={loading}
            className="ml-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Ask
          </button>
        </div>
      </form>

      {loading && <Spinner />}
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {result && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
          {result.warnings.length > 0 && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
              Warnings: {result.warnings.join(', ')}
            </div>
          )}
          <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap">{result.answer}</p>
          <CitationList citations={result.citations} />
          <div className="text-xs text-gray-400">
            strategy={result.strategy} · transform={result.transform} ·
            queries: {result.transformed_queries.join(' / ')}
          </div>
        </div>
      )}
    </div>
  )
}
