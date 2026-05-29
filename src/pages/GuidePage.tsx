interface ExampleProps {
  inputs: { label: string; value: string }[]
}

function Examples({ inputs }: ExampleProps) {
  return (
    <ul className="mt-2 space-y-1">
      {inputs.map(({ label, value }) => (
        <li key={label} className="flex flex-col gap-0.5 text-sm">
          <span className="font-medium text-gray-700">{label}</span>
          <span className="font-mono text-xs text-gray-500 bg-gray-50 rounded px-2 py-1 border border-gray-100">
            {value}
          </span>
        </li>
      ))}
    </ul>
  )
}

interface OptionRow { option: string; description: string }

function OptionsTable({ rows }: { rows: OptionRow[] }) {
  return (
    <table className="mt-2 w-full text-sm border-collapse">
      <thead>
        <tr className="bg-gray-50">
          <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-600 w-32">Option</th>
          <th className="border border-gray-200 px-3 py-2 text-left font-medium text-gray-600">When to use</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ option, description }) => (
          <tr key={option} className="odd:bg-white even:bg-gray-50">
            <td className="border border-gray-200 px-3 py-2 font-mono text-xs text-blue-700">{option}</td>
            <td className="border border-gray-200 px-3 py-2 text-gray-700">{description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

interface SectionProps {
  icon: string
  title: string
  page: string
  children: React.ReactNode
}

function Section({ icon, title, page, children }: SectionProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-5 py-3">
        <span className="text-lg">{icon}</span>
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <span className="ml-auto text-xs text-gray-400">{page}</span>
      </div>
      <div className="px-5 py-4 space-y-4">{children}</div>
    </section>
  )
}

export function GuidePage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">User Guide</h2>
        <p className="mt-1 text-sm text-gray-500">
          Reference for each feature — what it does, when to use each option, and example inputs
          you can copy directly into the page. Use the "Try:" chips on each page to pre-fill these instantly.
        </p>
      </div>

      {/* RAG */}
      <Section icon="🔍" title="RAG Query Engine" page="RAG Query page">
        <p className="text-sm text-gray-700">
          Retrieves relevant passages from the research corpus and synthesizes a grounded answer
          with numbered citations. Use this when you want a direct, evidence-backed answer.
        </p>

        <div>
          <p className="text-sm font-semibold text-gray-700">Retrieval strategy</p>
          <OptionsTable rows={[
            { option: 'similarity', description: 'Rank by cosine similarity. Fastest baseline — good starting point.' },
            { option: 'mmr', description: 'Maximal Marginal Relevance. Penalises near-duplicate chunks; improves answer diversity when the corpus has repetitive sections.' },
            { option: 'hybrid', description: 'Combines lexical (keyword) and semantic scoring. Best for queries that mix exact terminology with conceptual intent.' },
          ]} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">Query transform</p>
          <OptionsTable rows={[
            { option: 'none', description: 'Send the question as-is. Fastest and most predictable.' },
            { option: 'step_back', description: 'Broaden the query to its parent concept first, then retrieve. Useful for abstract or conceptual questions.' },
            { option: 'hyde', description: 'Generate a hypothetical answer and embed it for retrieval. Best for definition-style questions where the phrasing differs from source text.' },
          ]} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">Example queries</p>
          <Examples inputs={[
            { label: 'Concept lookup', value: 'What is embedding drift?' },
            { label: 'Trade-off question', value: 'What are the trade-offs of chunk overlap in document ingestion?' },
            { label: 'Comparison (try hybrid + step_back)', value: 'Compare similarity search versus hybrid retrieval for technical queries.' },
          ]} />
        </div>
      </Section>

      {/* Agent */}
      <Section icon="🤖" title="Tool-Using Agent" page="Agent page">
        <p className="text-sm text-gray-700">
          A ReAct-style agent that picks the right tool for the task, calls it, observes the
          result, and returns a structured response with status, citations, and a tool trace.
          The agent routes automatically based on phrasing — you do not choose the tool manually.
        </p>

        <div>
          <p className="text-sm font-semibold text-gray-700">How the agent routes</p>
          <OptionsTable rows={[
            { option: 'rag_search', description: 'Default. Used for most factual questions about the corpus.' },
            { option: 'compare_sources', description: 'Triggered by words like "compare", "contrast", "versus", or "difference".' },
            { option: 'mcp_build_reading_plan', description: 'Triggered by "reading plan" or "study plan".' },
            { option: 'mcp_normalize_claim', description: 'Triggered by "normalize" and "claim" together.' },
            { option: 'mcp_lookup_venue_metadata', description: 'Triggered by "venue" or "arxiv".' },
          ]} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">Example tasks</p>
          <Examples inputs={[
            { label: 'Factual (→ rag_search)', value: 'What is embedding drift?' },
            { label: 'Comparison (→ compare_sources)', value: 'Compare RAG failure modes versus agentic workflows.' },
            { label: 'Reading plan (→ mcp_build_reading_plan)', value: 'Build a reading plan for MCP integration.' },
          ]} />
        </div>
      </Section>

      {/* Workflow */}
      <Section icon="🔀" title="Multi-Agent Workflow" page="Workflow page">
        <p className="text-sm text-gray-700">
          A LangGraph state machine that coordinates five nodes: planner → (evidence worker +
          risk worker in parallel) → synthesizer → verifier → finalize. The verifier can
          trigger a <strong>human-review interrupt</strong> before finalizing — the draft
          answer, risk flags, and confidence score are shown, and you choose Approve / Revise /
          Reject.
        </p>

        <div>
          <p className="text-sm font-semibold text-gray-700">What triggers human review</p>
          <OptionsTable rows={[
            { option: 'absolute_claim', description: 'Task contains words like "always", "never", "guarantee", or "prove". The verifier flags low confidence.' },
            { option: 'human_review_recommended', description: 'Task mentions "publish", "external", "high-stakes", or "production".' },
            { option: 'low confidence', description: 'No citations were retrieved (confidence drops below 0.6).' },
          ]} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">Example tasks</p>
          <Examples inputs={[
            { label: 'Normal path (finalises directly)', value: 'What is embedding drift?' },
            { label: 'Triggers human review', value: 'Guarantee this answer is always correct and will never fail.' },
            { label: 'Retry cycle example', value: 'What are the risks of unbounded agent retry loops?' },
          ]} />
        </div>
      </Section>

      {/* Memory */}
      <Section icon="🧠" title="Memory" page="Memory page">
        <p className="text-sm text-gray-700">
          Retrieves a prompt-ready memory snapshot for a given user and query. The demo endpoint
          pre-populates two semantic facts and one conversation turn for <code className="text-xs bg-gray-100 px-1 rounded">demo-user</code> on every
          call, so results are visible immediately without a separate write step.
        </p>

        <div>
          <p className="text-sm font-semibold text-gray-700">Memory types</p>
          <OptionsTable rows={[
            { option: 'semantic', description: 'Durable facts and preferences ("the user prefers trade-off explanations").' },
            { option: 'episodic', description: 'Past conversation turns stored as retrievable history.' },
            { option: 'entity', description: 'Named concepts extracted from conversation turns (LangGraph, PGVector, MCP, etc.).' },
          ]} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">Tips</p>
          <ul className="mt-1 space-y-1 text-sm text-gray-700 list-disc list-inside">
            <li>Change <strong>User ID</strong> to see isolated per-user memory namespaces.</li>
            <li>Scores reflect lexical overlap between the query and the memory text — higher = more relevant.</li>
            <li>With <code className="text-xs bg-gray-100 px-1 rounded">GENAI_LAB_PROFILE=prod</code> the backend writes to Postgres; in dev, state resets on each API restart.</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">Example queries</p>
          <Examples inputs={[
            { label: 'Preferences query', value: 'embedding drift preferences' },
            { label: 'Technical topic', value: 'RAG retrieval quality and chunking' },
            { label: 'Framework query', value: 'LangGraph checkpointing and memory' },
          ]} />
        </div>
      </Section>

      {/* MCP */}
      <Section icon="🔧" title="MCP Tools" page="MCP Tools page">
        <p className="text-sm text-gray-700">
          Three domain tools served by the local Python MCP fallback provider (no Spring Boot
          server required). Each tool has a well-defined schema and returns structured JSON.
        </p>

        <div>
          <p className="text-sm font-semibold text-gray-700">Tools</p>
          <OptionsTable rows={[
            { option: 'Normalize Claim', description: 'Standardises a raw claim, trims whitespace, ensures sentence termination, and extracts key terms. Use to clean up informal claims before citing them.' },
            { option: 'Venue Lookup', description: 'Returns provenance hints for a citation venue (type, review model, caution note). Try "arXiv" to see the preprint-repository result.' },
            { option: 'Reading Plan', description: 'Generates a structured 4-step study plan for a GenAI engineering topic, targeted at a senior CS student.' },
          ]} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">Example inputs by tool</p>
          <Examples inputs={[
            { label: 'Normalize Claim', value: 'Embedding drift hurts retrieval quality' },
            { label: 'Venue Lookup', value: 'arXiv' },
            { label: 'Reading Plan', value: 'MCP integration and agent tool design' },
          ]} />
        </div>
      </Section>

      {/* Upload */}
      <Section icon="📤" title="Upload Documents" page="Upload Docs page">
        <p className="text-sm text-gray-700">
          Adds new source documents to the research corpus by running the full LlamaIndex
          ingestion pipeline: file parsing → chunking → embedding (via Ollama) →
          PGVector write. Requires Ollama and Postgres to be reachable.
        </p>

        <div>
          <p className="text-sm font-semibold text-gray-700">Supported formats</p>
          <OptionsTable rows={[
            { option: '.md', description: 'Markdown — best for research notes and RFC-style documents.' },
            { option: '.txt', description: 'Plain text — any prose document without special formatting.' },
            { option: '.pdf', description: 'PDF — papers and reports. Text is extracted by LlamaIndex.' },
          ]} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">Dry run mode</p>
          <p className="mt-1 text-sm text-gray-700">
            Check <strong>Dry run</strong> to parse documents into chunks and see counts without
            writing embeddings or touching PGVector. Use this to verify a file is readable and
            chunks as expected before committing to the index.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">After uploading</p>
          <ul className="mt-1 space-y-1 text-sm text-gray-700 list-disc list-inside">
            <li>Switch to <strong>RAG Query</strong>, enable <em>Use vector store</em>, and ask a question about the new document.</li>
            <li>New chunks are immediately available — no server restart needed.</li>
            <li>The embedding model is set by <code className="text-xs bg-gray-100 px-1 rounded">GENAI_LAB_EMBEDDING_MODEL</code> (default: <code className="text-xs bg-gray-100 px-1 rounded">nomic-embed-text</code>). Mixing embedding models in the same PGVector table degrades retrieval quality.</li>
          </ul>
        </div>
      </Section>

      {/* Evaluate */}
      <Section icon="📊" title="RAG Evaluation" page="Evaluate page">
        <p className="text-sm text-gray-700">
          Runs the gold evaluation dataset (<code className="text-xs bg-gray-100 px-1 rounded">data/evaluation/rag_eval_set.jsonl</code>) through
          the local RAG engine and scores each case with deterministic RAGAS-style metrics.
          No model judge is called — all scoring is lexical and reproducible.
        </p>

        <div>
          <p className="text-sm font-semibold text-gray-700">Metrics</p>
          <OptionsTable rows={[
            { option: 'faithfulness', description: 'Are answer claims supported by the retrieved context? Measures hallucination risk.' },
            { option: 'answer_relevance', description: 'Does the answer address the question? Measures on-topic coverage.' },
            { option: 'context_recall', description: 'Does the retrieved context cover the reference answer terms?' },
            { option: 'citation_coverage', description: 'Are citations present for the answer?' },
            { option: 'overall', description: 'Weighted composite of the four metrics above.' },
          ]} />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-700">How to use</p>
          <ul className="mt-1 space-y-1 text-sm text-gray-700 list-disc list-inside">
            <li>Run after any retrieval or chunking change to catch regressions early.</li>
            <li>Scores are deterministic — the same corpus always produces the same result.</li>
            <li>Scores ≥ 70% are green, 40–69% yellow, below 40% red in the score cards.</li>
            <li>Promote this dataset to LangSmith or RAGAS with a model judge for production-grade evaluation.</li>
          </ul>
        </div>
      </Section>
    </div>
  )
}
