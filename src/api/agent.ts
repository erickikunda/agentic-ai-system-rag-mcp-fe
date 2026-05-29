import type { AgentRun } from '../types'

export async function runAgent(task: string): Promise<AgentRun> {
  const res = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
