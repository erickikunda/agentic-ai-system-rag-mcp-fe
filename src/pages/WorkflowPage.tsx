import { useState } from 'react'
import { startWorkflow, resumeWorkflow } from '../api/workflow'
import type { WorkflowResult } from '../types'
import { AuditLog } from '../components/AuditLog'
import { Badge } from '../components/Badge'
import { ErrorBanner } from '../components/ErrorBanner'
import { ExampleChips } from '../components/ExampleChips'
import { Spinner } from '../components/Spinner'

const EXAMPLES = [
  { label: 'What is embedding drift?', value: 'What is embedding drift?' },
  { label: 'Trigger human review', value: 'Guarantee this answer is always correct and will never fail.' },
  { label: 'Unbounded loop risks', value: 'What are the risks of unbounded agent retry loops?' },
]

export function WorkflowPage() {
  const [task, setTask] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<WorkflowResult | null>(null)

  async function handleStart(e: React.FormEvent) {
    e.preventDefault()
    if (!task.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await startWorkflow(task))
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleReview(decision: string) {
    if (!result) return
    setLoading(true)
    setError(null)
    try {
      setResult(await resumeWorkflow(result.thread_id, decision))
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Multi-Agent Workflow</h2>
        <p className="mt-1 text-sm text-gray-500">LangGraph orchestration with planner, evidence, risk, synthesis, and human-review nodes.</p>
      </div>

      <form onSubmit={handleStart} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <textarea
          className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          rows={3}
          placeholder='Try "What is embedding drift?" or "Guarantee this answer is always correct."'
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
            Start
          </button>
        </div>
      </form>

      {loading && <Spinner />}
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {result && (
        <div className="space-y-4">
          {result.interrupted && (
            <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Badge label="Human Review Required" variant="yellow" />
                {result.confidence !== null && (
                  <span className="text-sm text-gray-600">confidence: {result.confidence.toFixed(2)}</span>
                )}
              </div>
              {result.risk_flags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {result.risk_flags.map((f) => <Badge key={f} label={f} variant="red" />)}
                </div>
              )}
              {result.draft_answer && (
                <div className="rounded-lg border border-yellow-200 bg-white p-3">
                  <p className="text-xs font-medium text-gray-500 mb-1">Draft answer</p>
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">{result.draft_answer}</p>
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={() => handleReview('approved')} disabled={loading}
                  className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50">
                  Approve
                </button>
                <button onClick={() => handleReview('revise')} disabled={loading}
                  className="rounded-lg bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-700 disabled:opacity-50">
                  Revise
                </button>
                <button onClick={() => handleReview('rejected')} disabled={loading}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
                  Reject
                </button>
              </div>
            </div>
          )}

          {result.final_answer && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-gray-500 mb-2">Final Answer</p>
              <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap">{result.final_answer}</p>
              <p className="mt-3 text-xs text-gray-400">thread: {result.thread_id}</p>
            </div>
          )}

          <AuditLog entries={result.audit_log} />
        </div>
      )}
    </div>
  )
}
