# The Ghost Desk — Product Requirements Document

**Hackathon:** Kiroween 2026 (Kiro / Devpost)  
**Categories:** Frankenstein + Costume Contest  
**Deadline:** Friday, 4 December 2026, 11:00 PM Africa/Lagos (2:00 PM Pacific)  
**Author:** Tega  
**Status:** Build-ready MVP spec  
**Companion docs:** `DESIGN.md`, `.kiro/specs/ghost-desk/`, `KIRO_WRITEUP_NOTES.md`

## 1. Overview

The Ghost Desk is a haunted desktop for freelance admin. Dead office and internet tools, killed by generic AI, come back as original ghost characters and take real jobs off a freelancer's plate: turn a messy brief into a plan, write the proposal, mock a visual, and chase the unpaid invoice.

The product is a working web app that looks and moves like a late-90s / early-2000s desktop OS, with modern LLMs and MCP tools underneath. The costume is the point of the interface. The use is the point of the pitch.

**One-line pitch:** AI admin tools all feel the same, so this one has a soul, and it actually does the work.

## 2. Problem

Freelancers lose hours every week on work that is not the craft: decoding messy client briefs, writing proposals and follow-up emails, knocking together a visual so the client can react, and chasing invoices. Existing AI chat tools can do pieces of this, but they are generic, cold, and easy to forget. There is no room you return to, no personality, and no sense that a specialist is handling a specific job.

The Ghost Desk turns that admin into a place with characters who own specific jobs, remember the current project, and hand work to each other.

## 3. Audience

Primary: solo freelancers and small creative practices (designers, motion designers, developers, writers) who juggle clients in email and docs, not in a full agency OS.

Secondary (demo and Costume Contest): anyone who will watch a horror-trailer demo and remember the product because of the ghosts.

Tega is the design partner and the first user. The end-to-end demo should run on a real (anonymized) freelance brief from his practice.

## 4. Goals and non-goals

### Goals

- Ship a complete, usable MVP before the deadline: a freelancer can paste a brief and leave with a plan, a proposal draft, a visual direction, and an invoice follow-up draft.
- Make the haunted desktop feel finished, not like a skin on a chatbot. Spooky motion should explain state (working, done, failed), not decorate it.
- Score in both target categories: Frankenstein (1998-style desktop stitched to LLMs + MCP) and Costume Contest (original haunted OS, polished motion, memorable characters).
- Use Kiro in a way that is visible in the repo: `.kiro` specs, steering, hooks, and a write-up of MCP / tests / any custom agents or powers.
- Stay trademark-safe and license-safe (OSI license, no third-party marks, no copyrighted music).

### Non-goals (not in this submission)

- A real multi-user SaaS, accounts, billing, or a backend database.
- Live sending of email or payment collection. Drafts only. The user copies or downloads and sends from their own mail client.
- A perfect recreation of any commercial OS, office suite, or branded assistant.
- A full agency tool (time tracking, contracts, tax, CRM pipelines).
- Mobile-first design. Phone is a degraded, single-window fallback. The demo is desktop.
- Training custom models.

## 5. Trademark-safe naming (decision)

Kiroween rules forbid third-party trademarks without permission. Clippy, Microsoft Paint, Windows, Windows XP, Outlook, Outlook Express, Ask Jeeves, and similar names and likenesses are off limits in the product, the repo, the demo, and the Devpost page.

**Decision:** all characters are original ghosts with original names, art, and voices. They are inspired by the *roles* of dead office tools (writing assistant, bitmap sketch app, setup wizard, dial-up mail client, research butler), not portraits or spoofs of specific branded characters.

Do not use those marks in UI copy, code identifiers that appear in the UI, image alt text, commit messages you paste into the submission, or the video script. Internal comments and this PRD may mention the inspiration once, as this section does, so the constraint is explicit.

### Official roster

| Ghost | Job | Inspired-by role (do not name in product) | Original identity |
|---|---|---|---|
| **Drafty** | Writes proposals and client emails | Eager paperclip writing assistant | A bent, rust-flecked paperclip wisp |
| **Smudge** | Quick visual / moodboard | Old bitmap paint program | A leaking paint-tin spirit |
| **The Rite** | Messy brief → step-by-step plan | Installation / setup wizard | A lantern-bearing ceremonial guide |
| **Screech** | Invoice follow-up drafts | Dial-up mail client | A 56k handshake spirit made of cable and stamps |
| **Folio** (stretch) | Research with sources | Old web-research attendant | A card-catalog archivist |

Product name: **The Ghost Desk**.  
Windowed environment name: **the Desk**.  
Do not call it a Windows clone, an XP theme, or a Clippy app. If a judge asks, the line is: "original haunted desktop, late-90s in spirit, all characters are ours."

A blocklist and review hook live in `.kiro/hooks/` and in the steering files so Kiro does not sneak banned names into generated copy.

## 6. Ghost roster and real jobs

### Drafty — proposals and client emails

Input: the active job (brief, plan if one exists, tone notes).  
Output: a proposal or email with subject, greeting, body, and a short "why this works" note.  
User can regenerate, tweak tone (direct, warm, firm), copy, or export.  
Voice: over-helpful, sharp about scope and money. Sample: "it looks like the brief has three projects hiding in one fee. want me to split them in the proposal?"

### Smudge — visual direction

Input: the active job plus optional references the user pastes (words, hex colors, "like this film but quieter").  
Output (MVP): a moodboard rendered in the app: palette, type pairing, composition frames, texture notes, and art direction. No third-party image search required.  
Stretch: generated image tiles.  
Voice: messy and fast. Sample: "don't overthink it. here are four frames and a red that will hold a title card."

### The Rite — brief to plan

Input: a messy brief (paste, or a seeded demo brief).  
Output: a numbered project plan: goal, deliverables, steps, risks, questions to ask the client, and a suggested timeline. Steps can be reordered and sent to Drafty as context.  
This is the first ghost to build. It starts the end-to-end demo.  
Voice: calm, ceremonial, plain. Sample: "we will proceed one step at a time. first, name the work."

### Screech — unpaid invoices

Input: a list of invoices the user adds or that come from seed data (client, amount, due date, status, last contact).  
Output: a follow-up email draft matched to how late the invoice is (polite reminder, firm second note, final notice). Never sends mail.  
Voice: impatient line noise, still professional on the page. Sample: "no handshake from the client. the invoice is fourteen days late. shall i draft the second call?"

### Folio — research with sources (stretch)

Input: a question tied to the active job.  
Output: a short briefing with citations. Prefer a real web-search MCP so this is not a hallucinated bibliography. If the search MCP is not connected, Folio must refuse to invent sources and say the catalog is offline.  
Voice: precise. Sample: "here is what i found, with sources. i will not guess."

## 7. User stories

1. As a freelancer, I can boot the Desk, skip or complete a short onboarding, and land on a desktop with the four MVP ghosts available.
2. As a freelancer, I can create or open a job and paste a messy client brief.
3. As a freelancer, I can run The Rite and get a clear step-by-step plan I can edit.
4. As a freelancer, I can hand that job to Drafty and get a proposal or client email I can copy.
5. As a freelancer, I can ask Smudge for a quick visual direction that I could actually put in a pitch.
6. As a freelancer, I can add an unpaid invoice and get a follow-up draft from Screech, without anything being sent.
7. As a freelancer, I can see when a ghost is working, done, or failed, including when the model or network is down.
8. As a freelancer, I can come back later (same browser) and still have my jobs, plans, and drafts.
9. As a judge watching the video, I can follow one real job from brief to plan to proposal to moodboard to invoice chase in under three minutes.

## 8. MVP vs stretch

### MVP (must ship)

- Haunted desktop shell: wallpaper, icons, draggable windows, taskbar, CRT/possession styling, reduced-motion fallback.
- Onboarding: one short first-boot flow (name your practice, meet the ghosts), skippable.
- Shared job context stored in the browser (job title, client name, brief, plan, drafts, invoices).
- The Rite, Drafty, Smudge (CSS/SVG moodboard), Screech, all producing real structured output via a server-side LLM call.
- Seed demo job so the video does not depend on typing a brief from scratch.
- Copy and markdown/text export for plans and drafts.
- Error and empty states in-world ("the séance failed", "the brief is silent").
- Trademark-safe original art and copy.
- Public GitHub repo, OSI license (MIT recommended), `.kiro/` committed and not gitignored.
- Deployed live URL (Vercel) plus a demo video under 3 minutes.

### Stretch (only after MVP is demoable)

- Folio with a real search MCP and cited sources.
- Image-generation tiles in Smudge.
- A thin in-app MCP tool layer so each ghost is also an MCP tool (stronger Frankenstein story). Live Gmail or calendar MCP is optional and should not block the video; OAuth can burn the remaining hours.
- Multi-window handoff animation (The Rite literally passes a page to Drafty).
- Property-based tests running in CI and mentioned in the write-up.
- Social post with `#KiroweenHackathon26` and a third-party blog post for bonus prizes.

## 9. Success criteria mapped to judging

| Criterion | What "good" looks like in this project |
|---|---|
| **Potential Impact** | A freelancer can go from messy brief to usable plan, proposal, moodboard, and invoice follow-up. The demo uses a real kind of job, not a toy prompt. The "who it's for" line is clear: creatives drowning in admin, tired of generic chat. |
| **Technological Implementation** | Built in Kiro. Repo has `.kiro/specs`, `.kiro/steering`, `.kiro/hooks`. Write-up covers specs, hooks, steering, MCP, and any powers, custom agents, or property-based tests actually used. At least one real MCP integration (in-app, in Kiro, or both). |
| **Design** | Complete product experience, not a chat proof of concept. Window chrome, typography, motion, and ghost voices feel intentional. Usable and accessible, including keyboard and reduced motion. |
| **Innovation / Idea** | Dead-tools-for-revenge is the hook; original ghosts doing real jobs is the idea. Frankenstein stitch: retro desktop + structured LLM jobs + MCP. Unusual combination, not a wrapped chatbot. |
| **Presentation** | Video under 3 minutes. Horror-trailer open, then a real end-to-end workflow, then a short close. Easy to follow. Memorable. No copyrighted music or banned marks. |

A submission can still place in Costume Contest if Impact is only "strong for a niche," but Impact should not be left to nostalgia alone.

## 10. Stack and Frankenstein stitch

**App:** Vite + React + TypeScript + Tailwind CSS.  
**AI:** One LLM provider, called only from a Vercel Serverless / Edge function (Vercel AI SDK is fine). The browser never holds the provider key.  
**State:** Client-side job store (localStorage, IndexedDB if the payload grows). Seed data in the repo.  
**MCP:** (1) Kiro workspace MCP in `.kiro/settings/mcp.json` for building. (2) App-side: a small server function that can call at least one MCP tool. MVP target is a web-search MCP used by Folio, or, if Folio slips, a local MCP server in the repo that exposes desk tools (`create_plan`, `draft_proposal`, `draft_invoice_followup`) so the "desktop is an MCP host" story is real even without an external key.  
**Deploy:** Vercel.  
**Tests:** Vitest + fast-check for property-based tests on pure functions (plan validation, invoice aging copy rules, trademark blocklist, money formatting, persistence round-trip).

### Why this stack

- It is the fastest path to a polished UI for a single frontend-native builder.
- TypeScript keeps ghost output schemas honest.
- Tailwind maps cleanly to a tokenized haunted-OS visual system.
- A serverless function is enough for LLM + MCP without standing up a long-lived server.
- Vercel ships a public URL judges can click.
- MCP is the unusual joint in the Frankenstein entry: a ceremonial 1998 desktop should not speak Model Context Protocol, and that is the joke and the architecture.

Do not add a database, auth provider, or extra framework unless something in MVP is blocked without it.

## 11. Risks

| Risk | Severity | Mitigation |
|---|---|---|
| **Eligibility.** Some countries/territories are excluded. Nigeria may be on that list. | Critical | Read the official rules and the excluded-territories list before writing code. If ineligible, stop and do not submit. |
| **Time.** About 20 hours from ~3:00 AM to 11:00 PM Africa/Lagos on 4 Dec 2026. | Critical | Follow the hour-by-hour plan. The Rite + Drafty + desktop shell are the demo. Cut Folio, image gen, and live mail first. Submit by 10:00 PM to keep a one-hour buffer. |
| **Trademark / likeness.** Generated copy or a "helpful" model may emit banned names. Visuals that clone a commercial OS or character can also fail the rules. | High | Original names only. Blocklist hook. Art is original. Chrome is a new OS, not a skin of a named one. Sweep the UI, README, and video script before submit. |
| **Copyrighted music or assets.** | High | Score and SFX must be original or clearly licensed CC0 / royalty-free, with attribution if required. Mute is the default if unsure. |
| **LLM flakiness or missing key.** | High | Keep a seed "already possessed" job with precomputed outputs for the video emergency path, plus a live path you try first. Surface séance-failed states. |
| **Scope creep.** Four ghosts, motion, MCP, tests, video, write-up. | High | MVP list is a gate. Stretch only after a recordable walkthrough exists. |
| **`.kiro` missing from the repo.** | High | Never gitignore `.kiro`. Confirm it is on GitHub before submitting. |
| **Accessibility vs costume.** Scanlines and flicker can be unusable or unsafe. | Medium | `prefers-reduced-motion` disables flicker and crawl. No flashes more than three times per second. Text contrast uses bone-on-void, not red-on-black for body copy. |
| **Gmail OAuth / MCP time sink.** | Medium | Do not start live inbox work until MVP is filmed. |

## 12. Hour-by-hour build plan

Times are **Africa/Lagos (WAT, UTC+1)** on Friday, 4 December 2026. The deadline is **11:00 PM**. This plan assumes a start around **3:00 AM**, with a short sleep. If you start later, keep the same order and protect the video and submission buffer first.

### Recommended track (sleep included)

| Time | Work |
|---|---|
| **3:00–3:20 AM** | Read the official rules and excluded-territory list. If eligible, create the public GitHub repo, add the MIT license, copy this folder in, confirm `.kiro` is not ignored. Request Kiro credits from the Resources tab if needed. Confirm an LLM key is ready. |
| **3:20–4:00 AM** | Scaffold Vite + React + TS + Tailwind in Kiro using the spec. Add `.env.example`, Vercel project, README. No UI polish yet. |
| **4:00–7:00 AM** | Desktop shell: tokens, wallpaper, window chrome, drag / focus / taskbar, icons, boot screen, reduced-motion path. Looks like a product before it thinks. |
| **7:00–10:00 AM** | Sleep. The video will suffer if you skip this. |
| **10:00 AM–12:00 PM** | API route + The Rite end-to-end, including empty/error states and seed brief. You should be able to paste a brief and get a plan. |
| **12:00–1:30 PM** | Drafty, wired to the active job and plan. Copy / export. |
| **1:30–2:00 PM** | Food. Do not start a new ghost mid-meal. |
| **2:00–3:15 PM** | Screech: invoice list, aging rules, follow-up drafts, never-send guarantee. |
| **3:15–4:15 PM** | Smudge MVP moodboard (palette, type, frames). If late, ship a simpler board, not a broken image model. |
| **4:15–5:30 PM** | Motion polish, possession / séance loading, handoff if cheap, accessibility pass, trademark sweep. Wire the local or search MCP if it is still unstarted. |
| **5:30–6:00 PM** | Folio or other stretch only if the walkthrough is already solid. Otherwise keep polishing the four MVP ghosts. |
| **6:00–6:30 PM** | Load the demo job, do a full rehearsal, fix the sharp edges you actually hit. |
| **6:30–8:00 PM** | Record and cut the video (see outline below). Upload to YouTube, unlisted is fine if the form allows it. |
| **8:00–9:00 PM** | Fill `KIRO_WRITEUP_NOTES.md` with what you actually used. Screenshots. Devpost fields. Blog / social only if this block is ahead. |
| **9:00–10:00 PM** | Submit. Confirm repo public, license present, `/.kiro` visible, live URL loads, video plays. |
| **10:00–11:00 PM** | Emergency buffer only. Do not start features. |

### No-sleep variant

If you do not sleep, use 7:00–10:00 AM for The Rite and Drafty, then follow the afternoon as written, and still stop new work at 6:00 PM. The extra three hours are not worth a shaky video.

### Cut order if you run out of time

1. Folio and image generation.  
2. In-app MCP server (keep Kiro MCP in the write-up if you used it while building).  
3. Smudge reduced to palette + three direction lines.  
4. Onboarding reduced to a single "enter the desk" button.  
5. Never cut: desktop shell, The Rite, Drafty, one invoice draft, deployed URL, video, `.kiro`, license.

## 13. Demo video outline (under 3:00)

Tone: horror trailer for the first 20–25 seconds, then a clear product walkthrough. No copyrighted music. No banned trademarks. Show the UI working, not slides.

| Time | Picture | Voice / text |
|---|---|---|
| **0:00–0:20** | Static, scanlines, dead icons fading in, a desk boot that nobody started. Title: The Ghost Desk. | "they were replaced. they came back for the work." |
| **0:20–0:35** | A messy real brief is pasted into The Rite (seeded or live). Possession state on the window. | "a freelancer, a messy client brief, no plan." |
| **0:35–1:05** | The Rite walks step by step; a real plan appears and is glanced over. | "the rite turns the noise into a project plan." |
| **1:05–1:35** | The job moves to Drafty. A proposal or client email is written, scrolled, copied. | "drafty writes the proposal, including the scope the brief tried to hide." |
| **1:35–2:00** | Smudge builds a moodboard the viewer can actually read (palette, frames). | "smudge puts a visual on the table so the client can react today." |
| **2:00–2:25** | Jump cut: an unpaid invoice. Screech drafts a firm follow-up. Make it obvious it is a draft, not a send. | "screech chases the money. nothing leaves the desk until you say so." |
| **2:25–2:50** | Wider desktop, four windows or a clean final frame. One line on why it matters, one line on Kiro, repo / URL. | "admin with a pulse, for freelancers who are tired of generic tools. built with kiro." |
| **2:50–3:00** | Hard cut to black, or a single cursor blink. End. | Silence or a short original sting. |

Record 1080p, tight cursor, no desktop clutter, no notifications, no API keys on screen. If the live model fails during recording, switch to the seeded possessed job and keep the cut honest (it is still the product). Prefer a live run.

## 14. Open questions

1. Confirm eligibility against the official excluded-territories list before building.  
2. Which LLM key is available tonight (and any image-model key, only if Smudge stretch happens)?  
3. Are the ghost names locked (Drafty, Smudge, The Rite, Screech, Folio), or do you want to rename before art is drawn?  
4. Do you have a real brief and invoice you can anonymize for the seed job?  
5. Will you attempt a search MCP, a local desk MCP, or both? Gmail OAuth is not recommended in this window.

Once those are answered, do not revisit product questions. Build in the order above.
