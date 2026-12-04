---
inclusion: always
---

# Tech

## Stack

- Vite + React + TypeScript + Tailwind CSS
- Vercel Serverless or Edge function at `POST /api/possess`
- Vercel AI SDK and one LLM provider
- Job state in `localStorage` (IndexedDB only if needed)
- Vitest + fast-check for unit and property-based tests
- `@modelcontextprotocol/sdk` for the desk MCP path
- Deploy on Vercel

Do not add a database, an auth provider, or a new application framework unless a current MVP task is blocked without it.

## Hard constraints

- Provider keys live only on the server. Never import a secret into client code, README screenshots, or seed files.
- Validate LLM output with shared schemas before the UI treats it as success.
- Run the trademark blocklist on visible generated text before render.
- Do not use `dangerouslySetInnerHTML` for model output. Render text.
- Honor `prefers-reduced-motion`. No flicker or blink loops when reduced motion is on. Never flash more than three times per second.
- Amounts of money are integer minor units, not floats.
- Screech must not call a send-mail API.
- Keep `.kiro/` in git. Never add `.kiro` to `.gitignore`.
- Do not commit `.env`, `.env.local`, or real API keys. Use env var references in `.kiro/settings/mcp.json`.

## Implementation notes

- Shared types and validators belong in `shared/` so the client and server stay aligned.
- Prefer existing tokens in `src/styles/tokens.css` over ad-hoc hex values.
- Motion durations and easings are specified in `/DESIGN.md`; use them.
- Property-based tests should target pure functions (validators, sanitizer, serialization, money), not live model calls.

Architecture: `#[[file:.kiro/specs/ghost-desk/design.md]]`
