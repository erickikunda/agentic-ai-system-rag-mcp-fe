import { useState } from 'react'
import { runEvaluation } from '../api/evaluate'
import type { EvalReport } from '../types'
import { ErrorBanner } from '../components/ErrorBanner'
import { Spinner } from '../components/Spinner'

function ScoreCard({ label, value }: { label: string; value: number }) {
  const pct = Math.round(value * 100)
  const color = pct >= 70 ? 'text-green-700' : pct >= 40 ? 'text-yellow-700' : 'text-red-700'
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 text-center shadow-sm">
      <div className={`text-2xl font-bold ${color}`}>{pct}%</div>
      <div className="mt-1 text-xs text-gray-500">{label}</div>
    </div>
  )
}

export function EvaluatePage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<EvalReport | null>(null)

  async function handleRun() {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await runEvaluation())
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">RAG Evaluation</h2>
        <p className="mt-1 text-sm text-gray-500">Deterministic RAGAS-style metrics over the local evaluation dataset.</p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <button
          onClick={handleRun}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Run Evaluation
        </button>
      </div>

      {loading && <Spinner />}
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <ScoreCard label="Overall" value={result.summary.overall} />
            <ScoreCard label="Faithfulness" value={result.summary.faithfulness} />
            <ScoreCard label="Relevance" value={result.summary.answer_relevance} />
            <ScoreCard label="Recall" value={result.summary.context_recall} />
            <ScoreCard label="Citations" value={result.summary.citation_coverage} />
          </div>

          <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Question</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Overall</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Faith.</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">Relev.</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Citations</th>
                </tr>
              </thead>
              <tbody>
                {result.results.map((r, i) => (
                  <tr key={i} className="border-t border-gray-100 odd:bg-white even:bg-gray-50">
                    <td className="px-4 py-3 text-gray-800 max-w-xs truncate">{r.case.question}</td>
                    <td className="px-4 py-3 text-right font-mono text-gray-700">{(r.score.overall * 100).toFixed(0)}%</td>
                    <td className="px-4 py-3 text-right font-mono text-gray-700">{(r.score.faithfulness * 100).toFixed(0)}%</td>
                    <td className="px-4 py-3 text-right font-mono text-gray-700">{(r.score.answer_relevance * 100).toFixed(0)}%</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{r.citations.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
