import type { IngestResult } from '../types'

export async function ingestFiles(files: File[], dryRun: boolean): Promise<IngestResult> {
  const form = new FormData()
  for (const file of files) {
    form.append('files', file)
  }
  // FastAPI reads bool Form fields as the string "true" / "false"
  form.append('dry_run', String(dryRun))

  const res = await fetch('/api/ingest', { method: 'POST', body: form })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
