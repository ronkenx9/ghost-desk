# How Kiro was used — write-up skeleton

Fill this in as you build, then paste a tightened version into the Devpost "how you used Kiro" field. Only claim features you actually used. If you skipped something, delete that section or write "not used."

Judges score Technological Implementation on depth of Kiro use, not on a feature checklist with empty boxes.

## Project

- **Name:** The Ghost Desk
- **Repo:** (add public GitHub URL)
- **Live URL:** (add Vercel URL)
- **Kiro surfaces used:** (IDE / CLI / Web / Kiro Crew — list the ones you actually opened)
- **Time window:** 4 December 2026, Africa/Lagos

## Specs

The feature spec lives at `.kiro/specs/ghost-desk/` (`requirements.md`, `design.md`, `tasks.md`).

- What you started from (this scaffold) and what you changed in Kiro after the first run:
- Which tasks you executed with Kiro vs by hand:
- One example of a requirement that changed a design or a task:
- Screenshot or note of the spec task list at submit time (optional but useful):

## Steering

Workspace steering in `.kiro/steering/`:

- `product.md` (always) — what the product is, trademark-safe names, MVP cut line
- `tech.md` (always) — stack, secrets, schemas, reduced motion
- `structure.md` (always) — folders and naming
- `ghost-voices.md` (`fileMatch`) — voice and naming when editing ghosts and prompts

Notes:

- Did Kiro follow the stack and naming without being reminded?
- Any steering you added or tightened mid-build (quote a line you added):

## Hooks

Hooks in `.kiro/hooks/`, format `version: v1` JSON, per [Kiro hooks docs](https://kiro.dev/docs/hooks/):

- `lint-on-save.json` (`PostFileSave`) — did it run? any change you made so it would run?
- `trademark-and-voice-guard.json` (`PostFileSave`, agent) — did it catch a banned name or voice slip? example:
- `secret-scan-on-stop.json` (`Stop`, agent) — did it catch anything? example:
- Other hooks you added:

## MCP

- Workspace config: `.kiro/settings/mcp.json`
- Servers you **enabled** and actually called while building (name, what you used them for):
- Application-level MCP path in the product (local desk tools, search, both):
- One concrete example of a tool call that changed the app or a ghost output:
- If a server stayed `disabled`, say so. Do not list it as used.

## Custom agents

- Did you create a custom agent? Name and job (for example, a motion pass, a trademark sweep):
- Which steering or resources you attached:
- If you did not, write "not used."

## Powers

- Which Kiro powers you turned on, and for what:
- If you did not, write "not used."

## Property-based testing (Correctness)

Tests live with the app (Vitest + fast-check). Properties are defined in `.kiro/specs/ghost-desk/design.md` and Requirement 15.

- Which properties you implemented and ran (P15.1–P15.7):
- A failure that was interesting, and whether you fixed the code, the test, or the spec:
- If you did not run them in Kiro's Correctness UI, say you ran them with Vitest, or that they were not run.

## Other Kiro features

Use only what applies: Kiro Crew, hooks + MCP together, checkpoints / rewind, sub-agents, skills.

- Feature:
- What you used it for:

## What you would do again

Two or three short lines, honest:

1.
2.
3.

## What you would change

One or two lines about a miss (a hook that was too noisy, a spec you had to rewrite, a stretch you should have cut earlier):

## Links to paste at the end of the official write-up

- Repo (must be public, OSI license, `/.kiro` visible at the root)
- Live demo
- Demo video (under 3 minutes, YouTube)
- This file can stay in the repo as the long form
