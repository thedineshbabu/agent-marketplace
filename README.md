# Agent Marketplace

A marketplace for AI agents that automate real workflows. Users browse a catalog of agents, submit structured inputs, and receive LLM-generated output — powered by Google Gemini and OpenAI via LangChain.js.

## Architecture

```
agent-marketplace/
├── src/                    # React frontend (Vite + TypeScript)
│   ├── api/client.ts       # HTTP client for backend API
│   ├── components/         # AgentCard, RunModal, StarRating
│   ├── constants/          # Categories, step messages
│   ├── data/agents.ts      # Static agent seed (offline fallback)
│   ├── hooks/useAgentRun.ts # Run submission + polling hook
│   ├── pages/              # AgentMarketplace page
│   ├── theme/tokens.ts     # Veridian Slate design tokens
│   ├── types/agent.ts      # Shared TypeScript interfaces
│   ├── utils/              # filterAgents utility + tests
│   ├── App.tsx             # Root with QueryClientProvider
│   └── main.tsx            # Entry point
├── server/                 # Express backend (TypeScript)
│   ├── src/
│   │   ├── db.ts           # SQLite database (better-sqlite3)
│   │   ├── seed.ts         # Seed agents with prompts
│   │   ├── index.ts        # Express server entry
│   │   ├── routes/
│   │   │   ├── agents.ts   # GET /api/agents, GET /api/agents/:id
│   │   │   └── runs.ts     # POST /api/runs, GET /api/runs/:id
│   │   └── llm/
│   │       ├── factory.ts  # LangChain provider factory
│   │       └── executor.ts # Run execution pipeline
│   └── data/               # SQLite database file (gitignored)
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

### Request flow

```
Browser → Vite dev server (:3000)
           ├── static assets (React app)
           └── /api/* → proxy → Express server (:3001)
                                   ├── SQLite (agents + runs)
                                   └── LangChain.js
                                        ├── Google Gemini (ChatGoogleGenerativeAI)
                                        └── OpenAI (ChatOpenAI)
```

1. **GET /api/agents** — frontend fetches the catalog via TanStack Query.
2. **POST /api/runs** — user submits `{ agentId, inputs }`. Server validates with Zod, creates a `running` row, returns `202 { runId, status }`, then executes the LLM call asynchronously.
3. **GET /api/runs/:id** — frontend polls until `status` is `completed` or `failed`.

## Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- At least one API key:
  - `GOOGLE_API_KEY` — from [Google AI Studio](https://aistudio.google.com/)
  - `OPENAI_API_KEY` — from [OpenAI Platform](https://platform.openai.com/api-keys)

## Quick start

```bash
# 1. Install dependencies (frontend + server)
npm install
cd server && npm install && cd ..

# 2. Seed the database with 9 agents
npm run seed

# 3. Set API keys for the server
#    Copy server/.env.example to server/.env and fill in your keys.
#    Alternatively, export them in your shell:
export GOOGLE_API_KEY="your-key"
export OPENAI_API_KEY="your-key"

# 4. Start both (two terminals)

# Terminal 1 — API server
npm run dev:server

# Terminal 2 — Frontend
npm run dev
```

The frontend opens at **http://localhost:3000**. The API runs on **http://localhost:3001**. Vite proxies all `/api/*` requests to the server automatically.

## Environment variables

### Server (`server/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3001` | Server listen port |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Allowed CORS origin |
| `GOOGLE_API_KEY` | Yes* | — | Google AI API key for Gemini models |
| `OPENAI_API_KEY` | Yes* | — | OpenAI API key for GPT models |

*At least one key is required. Runs targeting a provider whose key is missing will fail with a clear error message.

### Frontend (`.env` or Vite CLI)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | No | `""` (relative) | Override API base URL for production builds |

## Available scripts

### Frontend (root `package.json`)

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server on :3000 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve production build locally |
| `npm run lint` | ESLint check on `src/` |
| `npm run test` | Run Vitest tests |
| `npm run test:watch` | Vitest in watch mode |
| `npm run typecheck` | TypeScript type check (no emit) |
| `npm run dev:server` | Start the API server in dev mode |
| `npm run seed` | Seed/reset the agent database |

### Server (`server/package.json`)

| Script | Description |
|---|---|
| `npm run dev` | Start with tsx watch (auto-reload) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run compiled server |
| `npm run seed` | Seed SQLite with 9 agents |

## API reference

### `GET /health`

Health check.

**Response:** `200`
```json
{ "status": "ok", "timestamp": "2026-03-25T21:00:00.000Z" }
```

### `GET /api/agents`

List agents with optional filtering and sorting.

**Query parameters:**
| Param | Type | Description |
|---|---|---|
| `category` | string | Filter by category (e.g. `Sales`, `Marketing`) |
| `search` | string | Search name or category (case-insensitive) |
| `sort` | string | `runs` (default), `rating`, or `price` |

**Response:** `200` — array of agent objects.

### `GET /api/agents/:id`

Get a single agent by ID.

**Response:** `200` — agent object, or `404` if not found.

### `POST /api/runs`

Start a new agent run.

**Request body:**
```json
{
  "agentId": 1,
  "inputs": {
    "Lead Name": "Sarah",
    "Company": "Acme",
    "Your Value Prop": "AI sales tools"
  }
}
```

**Response:** `202`
```json
{ "runId": "uuid", "status": "running" }
```

**Errors:** `400` for validation failures, `404` if agent not found.

### `GET /api/runs/:id`

Poll run status and results.

**Response:** `200`
```json
{
  "runId": "uuid",
  "agentId": 1,
  "status": "completed",
  "output": "Generated text...",
  "error": null,
  "llmProvider": "google",
  "model": "gemini-1.5-pro",
  "startedAt": "2026-03-25T21:00:00",
  "completedAt": "2026-03-25T21:00:02"
}
```

Status values: `queued`, `running`, `completed`, `failed`.

## Agent catalog

The seed includes 9 agents split across both LLM providers:

| # | Agent | Category | Provider | Model |
|---|---|---|---|---|
| 1 | Cold Email Writer | Sales | Google | gemini-1.5-pro |
| 2 | Contract Reviewer | Legal | OpenAI | gpt-4o |
| 3 | SEO Auditor | Marketing | Google | gemini-1.5-pro |
| 4 | User Story Expander | Dev Tools | OpenAI | gpt-4o-mini |
| 5 | PR Drafter | Marketing | Google | gemini-1.5-pro |
| 6 | Expense Categorizer | Finance | OpenAI | gpt-4o-mini |
| 7 | Literature Reviewer | Research | OpenAI | gpt-4o |
| 8 | Job Description Writer | HR | Google | gemini-1.5-pro |
| 9 | Competitive Intel | Sales | OpenAI | gpt-4o |

Each agent has a tailored `system_prompt` and `user_prompt_template` with `{{placeholder}}` substitution for inputs.

## LLM provider architecture

The server uses **LangChain.js** as an abstraction layer so that all providers share the same invocation path:

```
createChatModel({ provider, model })
  ├── "google" → ChatGoogleGenerativeAI (@langchain/google-genai)
  └── "openai" → ChatOpenAI (@langchain/openai)

invokeLlm({ systemPrompt, userMessage, ... })
  → SystemMessage + HumanMessage
  → chatModel.invoke(messages)
  → string output
```

Adding a new provider (e.g. Anthropic, Azure OpenAI, Vertex AI) requires:
1. Install the LangChain integration package.
2. Add a new `case` branch in `createChatModel()` inside `server/src/llm/factory.ts`.
3. Add the provider's API key to the environment.
4. Update agent rows to reference the new provider.

## Tech stack

### Frontend
- React 18 + TypeScript
- Vite 5 (dev server + build)
- TanStack Query (server state)
- Veridian Slate design system (inline style tokens)
- Vitest + React Testing Library

### Backend
- Express 4 + TypeScript
- SQLite via better-sqlite3
- Zod (request validation)
- LangChain.js (LLM abstraction)
- express-rate-limit (20 req/min on runs)

## Rate limiting

`POST /api/runs` is rate-limited to **20 requests per minute** per IP. This is a cost-control measure since each run invokes a paid LLM API. Adjust in `server/src/index.ts`.

## What's deferred

The following are explicitly out of scope for this MVP:

- **Authentication** — no login, sessions, JWT, or per-user run history.
- **Credits / billing** — the nav credits badge is a static placeholder.
- **External tools** — agents use LLM text generation only. Tool integrations (web search, Jira, Gmail) are planned for a future phase.
- **Marketplace features** — payouts, reviews, agent publishing.

## License

Private — not published.
