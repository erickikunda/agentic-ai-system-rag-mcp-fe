import type { RagAnswer } from '../types'

export interface RagRequest {
  question: string
  strategy: string
  transform: string
  use_vector_store: boolean
}

export async function queryRag(req: RagRequest): Promise<RagAnswer> {
  const res = await fetch('/api/rag', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
