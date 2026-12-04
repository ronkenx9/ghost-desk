---
inclusion: always
---

# Structure

Repo root is the app root (Vite). Product docs (`PRD.md`, `DESIGN.md`, `KIRO_WRITEUP_NOTES.md`) stay at the root so they ship with the public repo.

```
/
  PRD.md
  DESIGN.md
  KIRO_WRITEUP_NOTES.md
  README.md
  LICENSE
  .env.example
  .kiro/
    specs/ghost-desk/     # requirements.md, design.md, tasks.md
    steering/             # this folder
    hooks/                # *.json hooks
    settings/mcp.json
  api/                    # Vercel function(s)
  server/                 # MCP, prompts, sanitize
  shared/                 # types and schemas used by client and server
  src/
    app/
    desktop/              # Desktop, Window, WindowManager, Taskbar
    ghosts/               # one window component per ghost
    jobs/                 # store, seed, Jobs window
    onboarding/
    lib/                  # blocklist, money, motion, schemas re-exports
    styles/
    assets/
  tests/                  # or colocate *.test.ts with the unit
```

## Conventions

- Components: PascalCase files, one main component per file.
- Hooks: `useThing.ts`.
- Pure helpers: camelCase files in `src/lib` or `shared`.
- Ghost ids in code: `rite`, `drafty`, `smudge`, `screech`, `folio`.
- CSS: Tailwind utilities plus tokens in `src/styles/tokens.css`. No styled-components unless already present.
- Tests: `*.test.ts` next to the unit or in `tests/`. Property-based tests use fast-check and stay off the network.
- Name assets after original characters (`drafty.svg`, not a third-party mark).

When in doubt, follow `.kiro/specs/ghost-desk/design.md` and put new UI in the matching folder instead of a grab-bag `components/` directory.
