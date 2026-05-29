import { useRef, useState } from 'react'
import { ingestFiles } from '../api/ingest'
import type { IngestResult } from '../types'
import { ErrorBanner } from '../components/ErrorBanner'
import { Spinner } from '../components/Spinner'

const ACCEPTED = ['.md', '.txt', '.pdf']
const MAX_MB = 10

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileKey(f: File) {
  return `${f.name}-${f.size}`
}

export function UploadPage() {
  const [files, setFiles] = useState<File[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [dryRun, setDryRun] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<IngestResult | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function addFiles(incoming: FileList | File[]) {
    const valid: File[] = []
    const rejected: string[] = []
    for (const f of Array.from(incoming)) {
      const ext = '.' + f.name.split('.').pop()?.toLowerCase()
      if (!ACCEPTED.includes(ext)) {
        rejected.push(f.name)
        continue
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        rejected.push(`${f.name} (exceeds ${MAX_MB} MB)`)
        continue
      }
      if (!files.some((existing) => fileKey(existing) === fileKey(f))) {
        valid.push(f)
      }
    }
    if (rejected.length) {
      setError(`Skipped: ${rejected.join(', ')}`)
    }
    setFiles((prev) => [...prev, ...valid])
    setResult(null)
  }

  function removeFile(key: string) {
    setFiles((prev) => prev.filter((f) => fileKey(f) !== key))
    setResult(null)
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (files.length === 0) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await ingestFiles(files, dryRun)
      setResult(res)
      setFiles([])
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Upload Documents</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add <code className="text-xs bg-gray-100 px-1 rounded">.md</code>,{' '}
          <code className="text-xs bg-gray-100 px-1 rounded">.txt</code>, or{' '}
          <code className="text-xs bg-gray-100 px-1 rounded">.pdf</code> files to the research
          corpus. The ingestion pipeline chunks, embeds, and writes them to PGVector.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drop zone */}
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 transition-colors
            ${dragOver
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 bg-white hover:border-blue-300 hover:bg-gray-50'
            }`}
        >
          <span className="text-3xl">📄</span>
          <p className="text-sm font-medium text-gray-700">
            Drag files here or <span className="text-blue-600 underline">browse</span>
          </p>
          <p className="text-xs text-gray-400">
            .md · .txt · .pdf — up to {MAX_MB} MB each
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED.join(',')}
            className="hidden"
            onChange={(e) => e.target.files && addFiles(e.target.files)}
          />
        </div>

        {/* Selected file list */}
        {files.length > 0 && (
          <ul className="space-y-2">
            {files.map((f) => (
              <li
                key={fileKey(f)}
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
              >
                <span className="text-base">
                  {f.name.endsWith('.pdf') ? '📕' : '📝'}
                </span>
                <span className="flex-1 truncate text-gray-800">{f.name}</span>
                <span className="shrink-0 text-xs text-gray-400">{formatBytes(f.size)}</span>
                <button
                  type="button"
                  onClick={() => removeFile(fileKey(f))}
                  className="shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                  aria-label={`Remove ${f.name}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Options + submit */}
        <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white px-5 py-4">
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              className="rounded border-gray-300"
              checked={dryRun}
              onChange={(e) => setDryRun(e.target.checked)}
            />
            Dry run
            <span className="text-xs text-gray-400">(parse only — no embeddings written)</span>
          </label>
          <button
            type="submit"
            disabled={loading || files.length === 0}
            className="ml-auto rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Ingesting…' : `Upload ${files.length > 0 ? `${files.length} file${files.length > 1 ? 's' : ''}` : ''}`}
          </button>
        </div>
      </form>

      {loading && <Spinner />}
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {result && (
        <div className={`rounded-xl border p-5 shadow-sm space-y-3 ${result.dry_run ? 'border-yellow-200 bg-yellow-50' : 'border-green-200 bg-green-50'}`}>
          <div className="flex items-center gap-2">
            <span className="text-lg">{result.dry_run ? '🔍' : '✅'}</span>
            <h3 className="font-semibold text-gray-900">
              {result.dry_run ? 'Dry run complete' : 'Ingestion complete'}
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Files', value: result.filenames.length },
              { label: 'Documents', value: result.documents_loaded },
              { label: 'Chunks', value: result.nodes_created },
              { label: 'Store', value: result.dry_run ? 'none' : result.vector_store },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg border border-white/60 bg-white/70 p-3 text-center">
                <p className="text-lg font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>
          <ul className="text-xs text-gray-600 space-y-0.5">
            {result.filenames.map((name) => (
              <li key={name} className="font-mono">• {name}</li>
            ))}
          </ul>
          {result.dry_run && (
            <p className="text-xs text-yellow-700">
              Dry run — no embeddings were written to PGVector. Uncheck "Dry run" to index for real.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
