import type { EvalReport } from '../types'

export async function runEvaluation(datasetPath?: string): Promise<EvalReport> {
  const res = await fetch('/api/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataset_path: datasetPath }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
