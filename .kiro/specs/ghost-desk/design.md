# Technical Design: The Ghost Desk

## Overview

The Ghost Desk is a single-page React application that presents a windowed desktop, plus a small serverless API that talks to an LLM (and, where enabled, MCP tools). Job state lives in the browser. Provider keys live only on the server.

This design implements `.kiro/specs/ghost-desk/requirements.md` and follows the visual rules in `/DESIGN.md` (repo root).

## Architecture

```mermaid
flowchart LR
  subgraph client [Browser]
    UI[Desk UI<br/>windows, taskbar, ghosts]
    Store[Job store<br/>localStorage]
    UI --> Store
  end

  subgraph vercel [Vercel]
    API["/api/possess"]
    MCPLocal[Local desk MCP tools]
    LLM[LLM provider]
    MCPExt[Optional search MCP]
    API --> MCPLocal
    API --> LLM
    API --> MCPExt
  end

  UI -->|"ghost, job context, intent"| API
  API -->|"validated JSON"| UI
```

### Runtime flow

```mermaid
sequenceDiagram
  participant User
  participant Window as Ghost window
  participant Store as Job store
  participant API as /api/possess
  participant Tools as MCP tools
  participant Model as LLM

  User->>Window: submit brief or action
  Window->>Window: start séance, disable submit
  Window->>Store: read active job
  Window->>API: POST { ghostId, intent, job }
  API->>API: validate input, reject empty brief
  alt MCP path enabled
    API->>Tools: call desk or search tool
    Tools-->>API: tool result
  end
  API->>Model: structured output request
  Model-->>API: JSON candidate
  API->>API: schema validate, run blocklist
  alt valid
    API-->>Window: result
    Window->>Store: persist output
    Window->>Window: end séance, render
  else invalid or transport error
    API-->>Window: error
    Window->>Window: séance failed, retry
  end
```

### Frankenstein stitch

The unusual joint is intentional: a ceremonial late-90s desktop is an MCP host. Each ghost job is a tool (`rite_plan`, `drafty_write`, `smudge_board`, `screech_followup`, optional `folio_search`). The React window is a costume over that tool call. The LLM may still do the writing, but the app is not "a chat window with wallpaper."

If an external search MCP is not configured, the local desk MCP still satisfies the "one application-level MCP path" requirement. Kiro also reads `.kiro/settings/mcp.json` during development.

## Technology stack

| Layer | Choice | Reason |
|---|---|---|
| App | Vite, React 18+, TypeScript, Tailwind CSS | Fast UI iteration, typed models, token-friendly styling |
| Routing | None required, or a single `/` route | The Desk is one surface |
| Server | Vercel Serverless or Edge function | One deploy, one secret surface |
| LLM | Vercel AI SDK + one provider (OpenAI or Anthropic) | Structured output, short time to first token |
| MCP | `@modelcontextprotocol/sdk` in the server, plus optional remote search | Frankenstein requirement |
| State | `localStorage` via a small store (Zustand is allowed if it stays thin) | No database in the MVP |
| Tests | Vitest + fast-check | Unit + property-based tests |
| Lint / format | ESLint + Prettier (or biome, pick one and stick to it) | Hook-friendly |

The browser never receives the provider API key. Environment variables stay on the server. `.env*.local` is gitignored.

## Components

```
src/
  main.tsx
  app/App.tsx                 # boot, onboarding gate, desktop
  styles/tokens.css           # color, type, motion tokens
  desktop/
    Desktop.tsx
    Wallpaper.tsx
    Taskbar.tsx
    DesktopIcon.tsx
    Window.tsx                # drag, focus, min/max/close
    WindowManager.tsx         # z-order, open list
  ghosts/
    RiteWindow.tsx
    DraftyWindow.tsx
    SmudgeWindow.tsx
    ScreechWindow.tsx
    FolioWindow.tsx           # stretch
    GhostAside.tsx
    SeanceState.tsx
  jobs/
    JobsWindow.tsx
    jobStore.ts
    seedJob.ts
  onboarding/
    BootSequence.tsx
    Onboarding.tsx
  api/
    possessClient.ts
  lib/
    blocklist.ts
    money.ts
    invoiceAge.ts
    planSchema.ts
    draftSchema.ts
    motion.ts                 # honor reduced motion
  assets/
```

Server:

```
api/possess.ts                # Vercel function (or src/app/api if a later adapter is needed)
server/mcp/deskServer.ts      # local MCP tool definitions
server/mcp/client.ts
server/prompts/*.ts           # ghost system prompts
server/sanitize.ts
```

Keep Vite at the repo root. If the Vercel function needs a `/api` directory at the root, use that layout and import shared schemas from a `shared/` folder so the client and server use the same types.

## Data models

```ts
type GhostId = "rite" | "drafty" | "smudge" | "screech" | "folio";

type Tone = "direct" | "warm" | "firm";

interface Job {
  id: string;
  title: string;
  clientName: string;
  brief: string;
  plan?: Plan;
  proposal?: Draft;
  email?: Draft;
  moodboard?: Moodboard;
  invoices: Invoice[];
  updatedAt: string; // ISO
}

interface Plan {
  goal: string;
  deliverables: string[];
  steps: PlanStep[];
  risks: string[];
  questions: string[];
  timeline: string;
}

interface PlanStep {
  id: string;
  order: number;
  title: string;
  detail: string;
}

interface Draft {
  kind: "proposal" | "email" | "invoice-followup";
  subject: string;
  body: string;
  tone?: Tone;
  aside?: string; // lowercase ghost aside, not part of the copied email unless the user chooses
  status: "draft"; // never "sent"
  invoiceId?: string;
}

interface Moodboard {
  palette: { hex: string; name: string }[]; // min 5
  typography: { heading: string; body: string; notes: string };
  frames: { title: string; notes: string }[]; // min 4
  direction: string[];
}

interface Invoice {
  id: string;
  clientName: string;
  amount: number; // integer minor units (cents) to avoid float bugs
  currency: "USD" | "NGN" | "GBP" | "EUR";
  issuedOn: string; // ISO date
  dueOn: string;
  status: "draft" | "due" | "late" | "paid";
  lastContactOn?: string;
  followup?: Draft;
}

interface PossessRequest {
  ghostId: GhostId;
  intent:
    | "rite.plan"
    | "drafty.proposal"
    | "drafty.email"
    | "smudge.board"
    | "screech.followup"
    | "folio.search";
  job: Pick<Job, "id" | "title" | "clientName" | "brief" | "plan">;
  tone?: Tone;
  invoice?: Invoice;
  query?: string;
}

interface PossessSuccess {
  ok: true;
  ghostId: GhostId;
  payload: Plan | Draft | Moodboard | FolioBriefing;
}

interface PossessFailure {
  ok: false;
  code: "empty_brief" | "validation" | "provider" | "offline_catalog" | "config" | "blocked";
  message: string; // safe to show
}

type FolioBriefing = {
  query: string;
  findings: { title: string; summary: string; url: string }[];
};
```

Invoice status should be derived from `dueOn` and `paid` when displayed: if `status !== "paid"` and `dueOn < today`, treat as `late`.

## Window manager

Keep this in memory, not in localStorage (except "open on launch" if you have time, which you do not need).

```ts
interface WindowState {
  id: string; // "rite", "drafty", ...
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}
```

Focus increments a monotonic z-index. The taskbar lists open ids in open order.

## Server design

`POST /api/possess`

1. Reject unknown `ghostId` / `intent` with 400.
2. For `rite.plan`, reject whitespace-only briefs with `{ ok: false, code: "empty_brief" }`.
3. Optionally call the matching MCP tool to gather context (Folio search, or a pass-through desk tool).
4. Call the LLM with a tight system prompt, a JSON schema, and the job context.
5. Validate with the shared schema. On failure, return `validation` (optionally one repair retry, then fail).
6. Run the blocklist on all string fields. If a blocked term remains after a rewrite attempt, return `blocked` rather than showing the raw text.
7. Return `{ ok: true, ghostId, payload }`.

Timeouts: fail by ~25s so the UI is not possessed forever. Map provider 401/403 to `config`, 429/5xx to `provider`.

### Prompt rules (all ghosts)

- Stay in character in `aside` only.
- Client-facing `subject` and `body` are professional and free of product lore unless the user asks.
- Never use blocklist terms.
- Do not claim email was sent.
- Screech must not threaten, harass, or invent legal consequences. Firm, not abusive.
- Folio may only cite URLs actually returned by the search tool.

## Error handling

| Case | API | UI |
|---|---|---|
| Empty brief | `empty_brief` | "the brief is silent…" no network call required if validated on the client too |
| Schema miss | `validation` | "the séance failed…" retry |
| No server key | `config` | "the desk cannot reach the other side (server key missing)." |
| Provider down / timeout | `provider` | "the line is noisy. try again in a moment." |
| Folio with no search | `offline_catalog` | "the catalog is dark. i won't fabricate a shelf number." |
| Blocklist could not be cleaned | `blocked` | "i had to stop. let me try that again in different words." retry |
| localStorage quota / denied | n/a | work continues, warn that refresh may lose data |

The UI never renders `error.stack` or provider bodies.

## Trademark blocklist

Implement in `src/lib/blocklist.ts` as a case-insensitive word-boundary list. Keep the exact terms in one module used by the server and by tests. Do not display the inspiration table from the PRD in the product UI.

## Accessibility and motion in code

- `--motion-none` class or a `useReducedMotion()` hook that reads `prefers-reduced-motion`.
- Window open/close and possession animations branch on that hook.
- `aria-live="polite"` region for séance start/end, announced once.
- Windows: labeled dialogs or regions, focus trapped only for onboarding modals, not for free-floating work windows (those behave like OS windows).

## Testing strategy

### Example-based (Vitest)

- Window z-order: focusing B puts B above A.
- Onboarding skip writes the flag and shows the desktop.
- Invoice display status: paid stays paid; unpaid past due is late.
- Copy helper uses the current draft, not the previous one (unit-test the selector).
- Smudge palette always exposes the exact hex it will copy.
- Fallback layout branches (can be a pure function of width).

### Property-based tests (fast-check)

These map to Requirement 15 and should be called out in the Kiro write-up even if only a subset runs before submit. Properties are optional in Kiro's workflow by default; implement the ones below as real tests on pure functions so they do not need the network.

| ID | Property | Function under test |
|---|---|---|
| P15.1 | For any string that is empty or only whitespace, plan input is rejected | `assertBriefReady` |
| P15.2 | For any accepted `Plan`, `steps` is a non-empty array of unique, non-empty titles with strictly increasing `order` | `validatePlan` |
| P15.3 | For any accepted `Draft`, `subject` and `body` are non-empty after trim, and `status === "draft"` | `validateDraft` |
| P15.4 | For any invoice follow-up draft, `status` is never `"sent"` and no send flag is set | `validateDraft` / invoice reducer |
| P15.5 | For any string, after `sanitizeVisibleText`, no blocklist term remains (case-insensitive) | `sanitizeVisibleText` |
| P15.6 | For any canonical `Job`, `load(save(job))` equals the canonical fields of `job` | `serializeJob` / `deserializeJob` |
| P15.7 | For any finite integer amount in minor units and supported currency, `formatMoney(a, c) === formatMoney(a, c)` and parsing recovers `a` | `formatMoney` / `parseMoney` |

Use `fast-check` arbitraries for strings (including punctuation and long briefs), arrays of steps, and integer amounts. Do not property-test the live LLM. Mock `/api/possess` in any component test.

### Manual / demo

- The seeded job walkthrough: brief → The Rite → Drafty → Smudge → Screech, on a 1280×800 viewport.
- Reduced-motion path.
- Keyboard tab through The Rite.
- Server key removed locally to see the config error (do not demo this with a real leaked key).

## Security

- Secrets only in Vercel env and local `.env`.
- No secret in client bundles, README screenshots, or the demo video.
- Sanitize model output before render (HTML is text, not `dangerouslySetInnerHTML`).
- Tighten CORS to the app origin if the function is reachable broadly.
- Rate-limit is a stretch; a simple per-IP throttle is welcome if cheap.

## Deployment

- `npm run build` must pass typecheck.
- Deploy to Vercel with `LLM` (or provider) key set in the project, not in git.
- Public GitHub repo, MIT license, `.kiro/` committed.

## Out of scope for this design

Accounts, a database, live email send, payment collection, mobile-first layouts, custom model training, and any UI that depends on a third-party trademarked character or OS identity.
