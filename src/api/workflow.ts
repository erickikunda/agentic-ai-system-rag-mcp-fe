import type { WorkflowResult } from '../types'

export async function startWorkflow(task: string, threadId?: string): Promise<WorkflowResult> {
  const res = await fetch('/api/workflow/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task, thread_id: threadId }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function resumeWorkflow(threadId: string, decision: string): Promise<WorkflowResult> {
  const res = await fetch('/api/workflow/resume', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ thread_id: threadId, decision }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
