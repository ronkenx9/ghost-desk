# The Ghost Desk

A haunted desktop for freelance admin. Original ghosts come back for the work: they turn a messy brief into a plan, write the proposal, mock a visual, and draft the invoice follow-up.

Built for [Kiroween 2026](https://kiroween.devpost.com/). Categories: Frankenstein and Costume Contest.

This folder is a **build-ready product and Kiro scaffold**. The app itself is not implemented yet. Start in Kiro, with the spec at `.kiro/specs/ghost-desk/`, and follow `tasks.md`.

## Characters (original)

| Ghost | Job |
|---|---|
| **The Rite** | Messy client brief → step-by-step plan |
| **Drafty** | Proposals and client emails |
| **Smudge** | Quick moodboard (palette, type, frames) |
| **Screech** | Unpaid-invoice follow-up drafts (never sends mail) |
| **Folio** (stretch) | Research with sources |

All names, art, and voices are original. See `PRD.md` section 5 for the trademark decision.

## Docs

- `PRD.md` — problem, scope, roster, build plan, demo outline
- `DESIGN.md` — visual system, motion, screens, accessibility
- `.kiro/specs/ghost-desk/` — EARS requirements, technical design, tasks
- `.kiro/steering/` — product, tech, structure, voices
- `.kiro/hooks/` — lint, trademark/voice, secret scan
- `KIRO_WRITEUP_NOTES.md` — skeleton for the Devpost Kiro write-up

## Quick start (after scaffold, task 1)

```bash
# requires Node 20+
npm install
cp .env.example .env.local   # fill server-side keys only
npm run dev
```

Do not commit `.env.local`. Set the same keys in Vercel when you deploy.

## Kiroween checklist

- [ ] Public GitHub repo
- [ ] OSI license (MIT is included)
- [ ] `/.kiro` committed at the repo root (never gitignored)
- [ ] Working live URL
- [ ] Demo video under 3 minutes
- [ ] Write-up of how Kiro was used
- [ ] Eligibility confirmed against the official rules

## License

MIT. See `LICENSE`.
