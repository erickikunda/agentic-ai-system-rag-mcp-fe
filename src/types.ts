// ── RAG ──────────────────────────────────────────────────────────────────────

export interface Citation {
  source_id: number
  source_name: string
  source_path: string
  score: number
  snippet: string
  flags: string[]
}

export interface RagAnswer {
  question: string
  transformed_queries: string[]
  answer: string
  citations: Citation[]
  strategy: string
  transform: string
  warnings: string[]
}

// ── Agent ─────────────────────────────────────────────────────────────────────

export interface AgentResponse {
  status: 'answered' | 'needs_review' | 'failed'
  answer: string
  citations: string[]
  tools_used: string[]
  warnings: string[]
}

export interface ToolTrace {
  tool_name: string
  attempt: number
  ok: boolean
  input_summary: string
  output_summary: string
}

export interface AgentRun {
  response: AgentResponse
  traces: ToolTrace[]
}

// ── Workflow ──────────────────────────────────────────────────────────────────

export interface WorkflowResult {
  thread_id: string
  interrupted: boolean
  interrupt_payload: Record<string, unknown> | null
  final_answer: string | null
  draft_answer: string | null
  audit_log: string[]
  confidence: number | null
  risk_flags: string[]
  needs_human_review: boolean
}

// ── Memory ────────────────────────────────────────────────────────────────────

export interface MemorySearchResult {
  key: string
  text: string
  kind: string
  score: number
  metadata: Record<string, string>
}

export interface MemorySnapshot {
  short_term_context: string
  summary: string | null
  long_term_context: MemorySearchResult[]
  entity_context: MemorySearchResult[]
}

// ── MCP ───────────────────────────────────────────────────────────────────────

export interface McpResult {
  name: string
  payload: Record<string, unknown>
  provider: string
}

// ── Ingestion ─────────────────────────────────────────────────────────────────

export interface IngestResult {
  documents_loaded: number
  nodes_created: number
  vector_store: string
  dry_run: boolean
  filenames: string[]
}

// ── Evaluation ────────────────────────────────────────────────────────────────

export interface EvalScore {
  faithfulness: number
  answer_relevance: number
  context_recall: number
  citation_coverage: number
  overall: number
}

export interface EvalCase {
  case_id: string
  question: string
  reference_answer: string
  required_terms: string[]
}

export interface EvalResult {
  case: EvalCase
  score: EvalScore
  answer: string
  citations: string[]
}

export interface EvalReport {
  summary: EvalScore
  results: EvalResult[]
}
