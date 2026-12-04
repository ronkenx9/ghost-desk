---
inclusion: fileMatch
fileMatchPattern: ["src/ghosts/**/*", "server/prompts/**/*", "src/lib/blocklist.ts"]
---

# Ghost voices and naming

Apply this when editing ghost UI, asides, or server prompts.

## Approved names

The Ghost Desk, the Desk, Drafty, Smudge, The Rite, Screech, Folio.

Do not generate or invent product aliases that play on third-party office, OS, mail, paint, or research-assistant marks. If a model emits a blocked term, sanitize it before render.

## Voice

- Product chrome and ghost asides: lowercase, short, casual, no filler.
- Client-facing subject and body: professional sentence case, usable in real email. No haunted lore in the email unless the user asks.
- Drafty: eager, sharp on scope and money, one question at a time.
- Smudge: clipped, visual, impatient with long text.
- The Rite: calm, ceremonial, no slang, no harm jokes.
- Screech: line-and-handshake metaphors, then a clean draft. Firm, never abusive, never invents legal threats.
- Folio: precise. Cites only real sources. If search is down: "the catalog is dark. i won't fabricate a shelf number."

Visual and motion details: `#[[file:DESIGN.md]]`
