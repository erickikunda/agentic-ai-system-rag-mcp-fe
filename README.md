# genai-lab — Web Frontend

React dashboard for the [genai-lab](https://github.com/erickikunda/agentic-ai-system-rag-mcp) research assistant backend. Provides a browser UI for every backend module: RAG query, tool-using agent, multi-agent workflow, memory, MCP tools, and RAG evaluation.

## Stack

| Concern | Choice |
|---|---|
| Build tool | Vite 6 |
| UI | React 19 + TypeScript |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| HTTP | Native `fetch` with typed wrappers |
| Routing | None — `useState` page switcher in `App.tsx` |

## Prerequisites

- **Node.js ≥ 18** and **npm**
- The [genai-lab backend](https://github.com/erickikunda/agentic-ai-system-rag-mcp) running on `http://localhost:8000`

## Setup

```bash
npm install
```

## Development

```bash
npm run dev
# → http://localhost:5173
```

All `/api/*` requests are proxied to `http://localhost:8000` by the Vite dev server — no CORS configuration needed locally.

Start the backend first:

```bash
# from agentic-ai-system-rag-mcp/
uv run genai-lab-api
```

## Production build

```bash
npm run build   # outputs to dist/
npm run preview # local preview of the production build
```

In production, deploy `dist/` to a CDN or static host and configure your reverse proxy to route `/api/*` to the FastAPI backend.

## Project structure

```
src/
  api/          # typed fetch wrappers — one file per backend domain
  components/   # shared UI primitives (Badge, Spinner, CitationList, …)
  pages/        # one page component per module
  App.tsx       # sidebar layout + page switcher
  types.ts      # TypeScript interfaces mirroring backend response shapes
  main.tsx      # React root
```

## Pages

| Page | Backend endpoint | What it shows |
|---|---|---|
| RAG Query | `POST /api/rag` | Grounded answer with citations, strategy/transform controls |
| Agent | `POST /api/agent` | Structured response, tool-used chips, collapsible tool trace |
| Workflow | `POST /api/workflow/start` + `/resume` | Audit log, human-review panel (Approve / Revise / Reject) |
| Memory | `POST /api/memory` | Short-term context, long-term results, entity tags |
| MCP Tools | `POST /api/mcp/{tool}` | Three domain tools: Normalize Claim, Venue Lookup, Reading Plan |
| Evaluate | `POST /api/evaluate` | Score cards + per-question results table |

## Related

- **Backend**: [`agentic-ai-system-rag-mcp`](https://github.com/erickikunda/agentic-ai-system-rag-mcp) — Python · FastAPI · LangChain · LangGraph · LlamaIndex
- **API docs**: `http://localhost:8000/docs` (when backend is running)
