import type { MemorySnapshot } from '../types'

export async function getMemory(query: string, userId: string): Promise<MemorySnapshot> {
  const res = await fetch('/api/memory', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, user_id: userId }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
