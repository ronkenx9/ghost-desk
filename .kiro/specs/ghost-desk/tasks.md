# Implementation Plan

Implement in order. Each item is a coding or test task a Kiro agent can execute. Check boxes as you complete them. Stretch tasks are marked optional and should stay unchecked until the MVP walkthrough works.

- [x] 1. Scaffold the Vite + React + TypeScript + Tailwind app and shared folders
  - Create the Vite React TypeScript project at the repo root, add Tailwind, ESLint, and Vitest + fast-check
  - Add folder structure from the design doc (`src/desktop`, `src/ghosts`, `src/jobs`, `src/lib`, `src/api`, `shared`, `server`, `api`)
  - Add `.env.example` (no secrets), a root README, and confirm `.kiro` is not gitignored
  - _Requirements: 9.1, 13.1_

- [x] 2. Add shared types, schemas, and pure utilities with tests first
  - [x] 2.1 Write TypeScript types and validators for Job, Plan, Draft, Moodboard, Invoice, and Possess request/response
  - [x] 2.2 Implement money formatting, invoice age/status, and persistence serialize/deserialize
  - [x] 2.3 Implement the trademark blocklist and `sanitizeVisibleText`
  - [x] 2.4 Add fast-check property tests for brief rejection, plan invariants, draft status, persistence round-trip, and money format

- [x] 3. Build the desktop shell and window manager
  - [x] 3.1 Add design tokens, wallpaper, typography, and taskbar chrome
    - Implement color, type, and spacing tokens from `/DESIGN.md`
    - Original seal and taskbar; no third-party OS marks
    - _Requirements: 1.1, 10.1, 10.2, 10.4, 11.4_
  - [x] 3.2 Implement Window and WindowManager (open, focus z-order, drag, min/max/close, taskbar tiles)
    - Unit-test that focusing a window raises its z-index above the others
    - Keep 40px of the title bar on-screen while dragging
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6_
  - [x] 3.3 Implement desktop icons and viewport layout branches (desktop, mid, small fallback)
    - Pure function or hook over width, plus the small-screen notice
    - _Requirements: 1.1, 1.7, 1.8_
  - [x] 3.4 Implement reduced-motion and accessibility primitives (focus ring, live region, `useReducedMotion`)
    - Disable flicker, crawl, RGB split, blink, and scale opens when reduced motion is set
    - _Requirements: 11.1, 11.2, 11.3, 11.5, 11.6_

- [x] 4. Implement boot, onboarding, and the job store
  - [x] 4.1 Build the skippable boot sequence and three-step onboarding, including practice-name persistence
  - [x] 4.2 Implement the job store (create, update, switch active, persist, storage-unavailable warning)
  - [x] 4.3 Add the seeded demo job and the onboarding action that loads it as the active job

- [x] 5. Implement the possess API client, séance UI, and server endpoint
  - [x] 5.1 Write `possessClient` and the shared séance/error presentation
  - [x] 5.2 Implement `POST /api/possess` with schema validation, blocklist, and provider structured output

- [x] 6. Implement The Rite
  - [x] 6.1 Build The Rite window: brief step, séance, editable plan steps, persist to the active job
  - [x] 6.2 Add "send plan to Drafty" so the plan is job context and Drafty's window opens or focuses

- [x] 7. Implement Drafty
  - Build Drafty's context pane, tone control, proposal/email actions, editable subject/body, lowercase aside, and persistence

- [x] 8. Implement copy and export
  - Add copy and markdown/text download helpers that use the current visible plan or draft content

- [x] 9. Implement Screech
  - Invoice form and list sorted late-first, with textual status labels

- [x] 10. Implement Smudge MVP
  - Request structured visual direction and render palette, type pairing, four original frames, and direction lines

- [x] 11. Add the local desk MCP path
  - Local MCP server at `server/mcp/deskServer.ts`, MCP enrichment client at `server/mcp/client.ts`, wired into `/api/possess`

- [x] 12. Polish possession motion, The Manual window, and a trademark UI sweep
  - Possession/séance motion CSS in `src/styles/index.css`, `ManualWindow.tsx`, trademark sweep applied

- [ ] 13. (Optional) Folio with external search MCP
  - Add Folio window, search tool call, cited findings, and offline-catalog refusal when the tool is missing
  - _Requirements: 13.2, 13.3, 14.1, 14.2, 14.3, 14.4_

- [ ] 14. (Optional) Smudge image tiles
  - Replace geometric frames with generated tiles when a key is present, keeping palette and notes
  - _Requirements: 6.3, 6.6_
