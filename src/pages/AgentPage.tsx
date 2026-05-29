import { useState } from 'react'
import { runAgent } from '../api/agent'
import type { AgentRun } from '../types'
import { Badge, statusVariant } from '../components/Badge'
import { ErrorBanner } from '../components/ErrorBanner'
import { ExampleChips } from '../components/ExampleChips'
import { Spinner } from '../components/Spinner'

const EXAMPLES = [
  { label: 'What is embedding drift?', value: 'What is embedding drift?' },
  { label: 'Compare sources', value: 'Compare RAG failure modes versus agentic workflows.' },
  { label: 'Reading plan', value: 'Build a reading plan for MCP integration.' },
]

export function AgentPage() {
  const [task, setTask] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AgentRun | null>(null)
  const [traceOpen, setTraceOpen] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!task.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    setTraceOpen(false)
    try {
      setResult(await runAgent(task))
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Tool-Using Agent</h2>
        <p className="mt-1 text-sm text-gray-500">ReAct-style agent with RAG search, source comparison, and MCP tools.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <textarea
          className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          rows={3}
          placeholder="Build a reading plan for MCP integration"
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />
        <ExampleChips chips={EXAMPLES} onSelect={setTask} />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Run
          </button>
        </div>
      </form>

      {loading && <Spinner />}
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {result && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <Badge label={result.response.status} variant={statusVariant(result.response.status)} />
            <div className="flex flex-wrap gap-1">
              {result.response.tools_used.map((t) => (
                <Badge key={t} label={t} variant="blue" />
              ))}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap">{result.response.answer}</p>

          {result.response.citations.length > 0 && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">Sources: </span>
              {result.response.citations.join(', ')}
            </div>
          )}

          {result.response.warnings.length > 0 && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
              {result.response.warnings.join(', ')}
            </div>
          )}

          {result.traces.length > 0 && (
            <div>
              <button
                onClick={() => setTraceOpen(!traceOpen)}
                className="text-sm text-blue-600 hover:underline"
              >
                {traceOpen ? 'Hide' : 'Show'} tool trace ({result.traces.length} call{result.traces.length !== 1 ? 's' : ''})
              </button>
              {traceOpen && (
                <table className="mt-2 w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-600">Tool</th>
                      <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-600">Attempt</th>
                      <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-600">Status</th>
                      <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-600">Output</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.traces.map((t, i) => (
                      <tr key={i} className="odd:bg-white even:bg-gray-50">
                        <td className="border border-gray-200 px-3 py-2 font-mono">{t.tool_name}</td>
                        <td className="border border-gray-200 px-3 py-2">{t.attempt}</td>
                        <td className="border border-gray-200 px-3 py-2">
                          <Badge label={t.ok ? 'ok' : 'error'} variant={t.ok ? 'green' : 'red'} />
                        </td>
                        <td className="border border-gray-200 px-3 py-2 text-gray-600 truncate max-w-xs">{t.output_summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
