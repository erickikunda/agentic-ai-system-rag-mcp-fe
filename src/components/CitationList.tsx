import type { Citation } from '../types'

interface Props {
  citations: Citation[]
}

export function CitationList({ citations }: Props) {
  if (citations.length === 0) return null
  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-2">Citations</h3>
      <ol className="space-y-2">
        {citations.map((c) => (
          <li key={c.source_id} className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3 text-sm">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
              {c.source_id}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-gray-900">{c.source_name}</span>
                <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                  score {c.score.toFixed(3)}
                </span>
                {c.flags.map((f) => (
                  <span key={f} className="rounded bg-yellow-100 px-1.5 py-0.5 text-xs text-yellow-700">{f}</span>
                ))}
              </div>
              <p className="mt-1 text-gray-600 truncate">{c.snippet}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
