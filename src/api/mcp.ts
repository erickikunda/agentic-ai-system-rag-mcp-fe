import type { McpResult } from '../types'

export async function callMcpTool(tool: string, value: string, level?: string): Promise<McpResult> {
  const res = await fetch(`/api/mcp/${tool}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value, level }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
