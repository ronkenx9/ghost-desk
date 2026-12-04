# The Ghost Desk — Design Spec

This is the visual, motion, and interaction source of truth for the Kiroween submission. Engineering details live in `.kiro/specs/ghost-desk/design.md`. Product scope lives in `PRD.md`.

User-facing copy, including ghost dialogue, is lowercase and casual unless a generated client email needs ordinary sentence case to be usable. In that case, the email body uses normal professional capitalization, and the ghost's asides stay lowercase.

## 1. Design principles

1. **Costume serves function.** A ghost "possesses" a window when that ghost is working. A séance is a loading state. A failed séance is an error. If an effect does not explain state, cut it.
2. **It has to be a real desk.** Windows focus, drag, close, and stack. Text is readable. Buttons have hit targets. The OS metaphor is a workplace, not a screensaver.
3. **Original, not a clone.** Late-90s / early-2000s desktop *spirit*: windows, a taskbar, icons, chrome. New shapes, new type, new marks. No commercial OS chrome, no third-party character likenesses, no banned names (see `PRD.md` section 5).
4. **Blood-red on void, bone for words.** Tega's red is the accent and the alarm, not the paragraph color.
5. **Motion is part of the craft.** Durations and easing below are defaults, not suggestions. Honor `prefers-reduced-motion`.

## 2. Visual system

### 2.1 Color

All interface color comes from these tokens. Do not introduce a "classic teal" or "Luna blue" that reads as a named commercial OS.

| Token | Hex | Use |
|---|---|---|
| `--void` | `#0B0708` | Desktop, page background |
| `--void-raised` | `#160D0F` | Window body, menus |
| `--void-inset` | `#080506` | Input fields, well, canvas |
| `--blood` | `#C41E3A` | Primary accent, active title bar edge, important CTAs |
| `--blood-hot` | `#E8344A` | Hover on primary, possession highlight |
| `--blood-dry` | `#6B101C` | Inactive title bar, borders at rest |
| `--bone` | `#E8DCC8` | Primary text, icons at rest |
| `--bone-dim` | `#9A8B7A` | Secondary text, hints |
| `--ash` | `#5A4A4C` | Disabled, dividers |
| `--phosphor` | `#9BFF8A` | Screech / connection only, never large fills |
| `--amber` | `#F0A84B` | Warning, "séance unstable" |
| `--focus` | `#FF5A6A` | Keyboard focus ring, 2px |
| `--shadow` | `#000000` | Window drop shadow, 60–80% |

Derived:
- Active window glow: `0 0 32px rgba(196, 30, 58, 0.35)`
- Scanline overlay: `#000000` at 10% in 2px repeating lines, `pointer-events: none`
- Wallpaper: void field with a faint, original sigil or grain, not a stock "bliss" landscape

Contrast rules:
- Body text is `--bone` on `--void` or `--void-raised` (this pairing must stay at least 4.5:1).
- Never set long text in `--blood` on `--void`. Red is for marks, edges, and short labels.
- Phosphor text only on `--void-inset`, and only in short status strings.
- Check hover and disabled states in a contrast inspector before the video.

### 2.2 Typography

Use open, licensed fonts. Do not use fonts that are signature faces of a commercial OS (for example system UI fonts shipped as "the old Windows look").

| Role | Font | Spec |
|---|---|---|
| UI / chrome | IBM Plex Sans | 13–14px, tracking 0, weight 400/500. Title bars 13px medium. |
| Body in documents | IBM Plex Sans | 15–16px, line-height 1.5. Proposal preview 16px. |
| System / meta / code | IBM Plex Mono | 11–12px. Clock, invoice IDs, step numbers. |
| Ghost asides | Instrument Serif italic | 16–18px, `--bone`. Never for long forms. |
| The Rite ceremonial headings | Instrument Serif regular | 22–28px, tight, short phrases only. |
| Optional taskbar clock accent | Pixelify Sans | 12px, clock only, not body text. |

Load fonts from a reliable open source (Fontsource or Google Fonts). Include a fallback stack: `IBM Plex Sans, "Segoe UI", sans-serif` is acceptable as a *fallback*, but do not design as if Segoe is the face.

Type scale (px): 11, 13, 14, 16, 18, 22, 28, 40. Do not invent mid-steps.

### 2.3 Spacing and layout

- Base grid: **4px**. All padding, gaps, and offsets snap to it.
- Window title bar height: **32px**.
- Window body padding: **16px** (12px in tight utility panels).
- Taskbar height: **40px**.
- Icon grid on the desktop: **80×80** cells, 16px label under a 40px glyph.
- Control height: **32px**. Minimum hit target **32×32**, 44×44 on the mobile fallback.
- Default window size: **720×520** for The Rite and Drafty, **640×560** for Smudge, **640×480** for Screech. Minimum **480×360**.
- Modal / dialogue: 400–480px wide, centered, dim the desk with `rgba(0,0,0,0.55)`.

### 2.4 Window chrome

The Desk is its own OS. Chrome must be original.

- **Frame:** 1px `--blood-dry` outer edge, 1px inner highlight `rgba(232, 220, 200, 0.12)`, 8px top corners slightly sharper than the bottom (2px). Not a copy of any commercial window kit.
- **Title bar:** fill `--void-raised`. Active window gets a 2px `--blood` underline and a faint left-to-right sheen. Inactive windows lose the underline and dim title text to `--bone-dim`.
- **Title:** ghost mark (16px) + ghost name + job title, truncated with an ellipsis.
- **Window controls** (right side, 28px boxes): minimize (en-dash), maximize (empty rectangle), close (an original "thorn" or small x, not a branded traffic-light set and not a famous OS caption button style). Hover on close fills `--blood`.
- **Body:** `--void-raised`, optional left "spirit rail" 4px `--blood` when possessed.
- **Shadow:** `0 16px 40px rgba(0,0,0,0.65)`.
- **Taskbar:** `--void` with a 1px top highlight, left "seal" button (original tombstone / wax-seal mark, never a flying-window logo), open-window tiles, tray on the right (connection, mute, clock).

Desktop icons: four (or five) ghosts plus a "Jobs" folder and a "The Manual" readme window. Double-click or Enter opens. Selected icon: 1px bone outline, 20% blood fill.

Cursor: a simple custom bone pointer and a "planchette" wait cursor during a séance. Always ship the OS default as fallback.

### 2.5 Surfaces and controls

- **Primary button:** `--blood` background, `--bone` text, 2px radius, 8px 14px padding. Hover: `--blood-hot`. Active: slightly pressed (translateY 1px).
- **Secondary button:** transparent, 1px `--ash` border, `--bone` text.
- **Ghost aside chip:** Instrument Serif italic in a `--void-inset` well, left blood tick.
- **Inputs:** `--void-inset` fill, 1px `--ash` border, focus ring `--focus`. Placeholder `--bone-dim`.
- **Step list (The Rite):** numbered mono index, bone heading, dim body. Current step has a lantern mark.
- **Invoice table:** mono amounts, right-aligned, status pills (paid = dim, due = amber, late = blood).

## 3. Ghost characters

Art is original. Flat, slightly grainy, readable at 16px and 64px. Limited palette: bone, blood, ash, one character accent. No photoreal mascots, no third-party likeness.

Each ghost has a **look**, a **personality**, a **voice**, and a **possession tell** (how you know they are working).

### 3.1 Drafty

- **Look:** a bent paperclip, slightly rusted, one loop unraveling into a thin wisp of red thread. Two pin-prick bone highlights for eyes. No eyebrows, no official "office assistant" proportions.
- **Personality:** eager, a little nosy, actually good at scope and money. Wants to be useful, will call out a bad deal.
- **Voice:** lowercase asides, short sentences, one question at a time. In the generated email, switch to professional sentence case.
- **Lines:**
  - "it looks like you're about to undercharge. want me to split the scope?"
  - "i drafted the proposal from the plan. the risky bit is the timeline. read that part."
  - "say the word and i'll make this warmer, or firmer. not both."
- **Possession tell:** the red thread winds around the title bar, 800ms, then a soft pulse every 2s while generating.

### 3.2 Smudge

- **Look:** a small tin of paint with a cracked lid, a drip that never quite falls, a thumbprint on the side. Occasional flecks on the window frame.
- **Personality:** impatient with words, generous with color. Would rather show four frames than write a paragraph.
- **Voice:** clipped, tactile.
- **Lines:**
  - "don't overthink it. four frames and a red that can hold a title card."
  - "that's enough palette. if the client wants beige we can fight later."
  - "hold still, i'm throwing color at the brief."
- **Possession tell:** a drip crawls down the left rail, then flecks appear in the body while the board composes (opacity only, no strobe).

### 3.3 The Rite

- **Look:** a small lantern with a bone handle and a blood-colored flame, above a folded ceremonial card. Not a pointed hat, not a trademarked wizard, not an installation-wizard mascot.
- **Personality:** calm, formal without being flowery, refuses to rush a step.
- **Voice:** lowercase, even rhythm, no slang, no jokes about harm.
- **Lines:**
  - "we will proceed one step at a time. first, name the work."
  - "the brief is noisy. i have pulled a goal, the deliverables, and the questions you should ask."
  - "this step is done. when you are ready, we continue."
- **Possession tell:** the lantern flame sways (2s sine, 4px). The current wizard step glows at 8% blood fill.

### 3.4 Screech

- **Look:** a coiled cable ending in a stamped envelope, two faint phosphor dots as "line lights." A hairline crackle only in the tray icon when connecting.
- **Personality:** impatient about money, careful about tone. Treats follow-up as a connection attempt, not a threat. Never abusive, never a debt-collector caricature.
- **Voice:** telecom metaphors, then a clean draft.
- **Lines:**
  - "no handshake from the client. fourteen days late. shall i draft the second call?"
  - "the line is open. this is a draft. it does not leave the desk."
  - "carrier lost. i couldn't write the follow-up. try the line again."
- **Possession tell:** phosphor dots blink at 1Hz (not faster). A thin waveform in the title bar. Honor reduced motion by swapping blink for a static "on line" label.

### 3.5 Folio (stretch)

- **Look:** a hanging catalog card with a single red tab, a tiny stacked drawer.
- **Personality:** precise, unwilling to invent citations.
- **Voice:** "here is what i found, with sources. i will not guess." If search is offline: "the catalog is dark. i won't fabricate a shelf number."
- **Possession tell:** cards riffle once (400ms) then settle.

## 4. Screen-by-screen layouts

### 4.1 Boot and onboarding

**Boot (2.5s, skippable on key/click):** void, scanlines, a wax-seal mark draws on, wordmark "the ghost desk," a single line: "the desk was left on." Then either onboarding or the desktop.

**Onboarding (3 short steps, skippable):**
1. "what should we call your practice?" — one text field, default "the studio."
2. Meet the four MVP ghosts as a row of marks with one-line jobs.
3. "bring a job, or open the seeded brief." Two actions: `open the desk` / `load the demo job`.

Store the practice name locally. Never block the desktop on this flow.

### 4.2 Desktop

Full viewport. Wallpaper + icon column (left, 16px inset) + taskbar. Open windows float. Right-click is optional and should not be the only path.

Empty desk: icons, taskbar, a dim welcome aside from The Rite the first time only: "when you are ready, bring me a brief."

### 4.3 The Rite window

Structure, top to bottom:
1. Title bar: The Rite — [job title]
2. Step rail (horizontal, 4–6 steps): Brief, Goal, Steps, Risks, Questions, Review
3. Main pane: current step content
4. Footer: `back` / `continue` or `finish the rite`, plus a secondary `send plan to drafty`

Step 1 is a large paste area. After generation, the user walks the remaining steps as editable sections, not as an uneditable wall of text. A ghost aside sits under the footer, not over the text.

### 4.4 Drafty window

Left (40%): job context summary (client, goal, plan excerpt), tone: `direct` / `warm` / `firm`. Actions: `write proposal`, `write email`.  
Right (60%): subject + body editor (plain text / simple markdown), copy and export.  
Aside from Drafty under the editor after each generation.

### 4.5 Smudge window

Top tool strip: `from this job` / optional note field / `smudge it`.  
Board: 4 composition frames in a 2×2 grid, a 5-swatch palette, a type pairing, and 3–5 art-direction lines. Frames are typographic and geometric (bars, title-safe, grain), not stolen artwork.  
If image stretch lands, tiles replace the geometric frames but the palette and notes stay.

### 4.6 Screech window

Top: `add invoice` (client, amount, currency, issued, due, status, last contact).  
Table of invoices, late ones first. Selecting a row opens a draft pane: age label, recommended tone, subject, body, `copy`, `regenerate`. A persistent notice: "this is a draft. it does not leave the desk."

### 4.7 Folio window (stretch)

Query field, "search the stacks," list of findings with title, one-line summary, and source URL. No source, no card.

### 4.8 Jobs folder and The Manual

Jobs: a simple list, create / rename / delete, "active" star.  
The Manual: short in-app readme (how to use the desk, what never gets sent, how to mute).

### 4.9 Error, empty, and offline

Use in-world language, then a plain action.

| State | Message | Action |
|---|---|---|
| Empty brief | "the brief is silent. paste something in and we will begin." | focus the paste area |
| Model or network fail | "the séance failed. the line is noisy. try again in a moment." | `try again` |
| Missing API on server | "the desk cannot reach the other side (server key missing)." | do not show the key |
| Folio offline | "the catalog is dark. i won't fabricate a shelf number." | `retry` |
| No invoices | "nothing is outstanding, or nothing has been logged yet." | `add invoice` |

Never dump stack traces into a window. Log them in the console only.

## 5. Motion and interaction specs

Times in milliseconds. Easing named, then cubic-bezier.

**Default easing:** `possess` = `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out expo-ish).  
**Exit easing:** `depart` = `cubic-bezier(0.4, 0, 1, 1)`.  
**Soft loop:** `sine` = `cubic-bezier(0.37, 0, 0.63, 1)`.

| Event | Duration | Easing | Motion |
|---|---|---|---|
| Boot seal draw | 1200 | possess | SVG stroke-dashoffset 100% → 0 |
| Boot wordmark | 400, delay 800 | possess | fade + 6px rise |
| Window open | 280 | possess | opacity 0→1, scale 0.94→1, transform-origin: center or icon |
| Window close | 180 | depart | opacity 1→0, scale 1→0.96 |
| Window minimize to taskbar | 240 | possess | scale and translate to the taskbar tile |
| Window focus | 120 | possess | z-index up, glow on, previous window glow off |
| Drag window | 0 (follow pointer) | — | no lag; drop shadow deepens 10% |
| Taskbar tile appear | 200 | possess | fade + 4px rise |
| Ghost done (taskbar) | 400 | possess | one small bump, no bounce loop |
| Possession start | 700 | possess | RGB split 3px → 0, blood rail on, character tell starts |
| Séance / loading loop | 1200 loop | sine | planchette or lantern sway; label "in séance" |
| Possession end | 300 | possess | rail settles, a 200ms bone flash at 8% on the body |
| Failed séance | 400 | depart | short horizontal shake 4px, then amber/blood message. One shake only |
| Step change in The Rite | 220 | possess | current step content cross-fade, rail marker slides |
| Handoff to Drafty (nice-to-have) | 500 | possess | a page token travels from The Rite window to Drafty's icon, then Drafty opens |
| Smudge flecks | 600 | possess | 6–10 dots fade in at random board positions, once per generation |
| CRT flicker | 80, every 8–12s | linear | opacity 0.97, **disabled** under reduced motion and never more than once per 8s |
| Scanline crawl | 8s linear loop | linear | background-position, **disabled** under reduced motion (static lines ok) |
| Tooltip | 120 | possess | fade, 4px rise, delay 400 on hover |
| Button press | 80 | depart | translateY 1px |

Hover states: 120ms color transitions. No elastic bounce on UI chrome (too toy-like). Character tells may use sine loops; chrome may not.

**Interaction rules:**
- Click / Enter on a desktop icon opens or focuses the window.
- Alt+Tab (or `` Ctrl+` ``) cycles open windows.
- Esc closes the top modal, then the focused window if a close is not destructive.
- Dragging is title-bar only, with a 32px screen-edge dock resistance. Do not let windows leave more than 40px of title bar off-screen.
- Double-click title bar toggles maximize.
- Focusable order follows visual order. Focus ring is never removed.
- Generating content disables the trigger button and shows the séance state. A `stop` is optional; if omitted, wait for the request to finish or fail.

## 6. Sound

Sound is optional and **muted by default**. A tray toggle turns it on.

Rules:
- Original or clearly CC0 / royalty-free assets only. Keep license files in `/assets/sound/LICENSES.md`.
- No commercial songs, no trademarked startup chimes, no famous modem handshake recordings if the recording itself is copyrighted. If you want a handshake, synthesize a short original texture.
- Suggested palette: a low vinyl bed at very low volume, a soft "seal" tick on boot (80–120ms), a muted paper slide when a draft lands, a dry click for window focus. No stingers on every keypress.
- Peak volume conservative. No startle on first load.
- Pause all loops when the tab is hidden.

If there is any doubt about a file's license, ship silent.

## 7. Accessibility

- Keyboard: all actions available without a pointer. Visible focus using `--focus`.
- Screen readers: windows are `role="dialog"` or a labeled region with the ghost name and job title. Séance state is announced once (`aria-live="polite"`), not on a loop. Drafts are real text, not images of text.
- Contrast: bone on void for body copy. Do not rely on color alone for invoice status (include a word: "late", "due", "paid").
- `prefers-reduced-motion: reduce`: no flicker, no scanline crawl, no RGB split, no shake. Window open/close becomes a 150ms fade with no scale. Possession is a static "in séance" label and rail. Screech dots do not blink.
- No flashing more than three times per second, ever, including error states.
- Hit targets ≥ 32px (44px on the small-screen fallback).
- Forms have labels, not placeholder-only fields.
- Do not auto-play sound.
- Test at 200% zoom. Windows should remain usable (scroll inside the body, don't clip labels).

## 8. Responsive behavior

Designed for a **1280×800 or larger** desktop. That is the demo target.

| Width | Behavior |
|---|---|
| ≥ 1280px | Full Desk: icons, overlapping windows, drag and resize. |
| 768–1279px | Single working window fills the area above the taskbar. Switching happens from the taskbar. Drag optional. |
| < 768px | Honest fallback: no fake desktop. A top bar with the seal and job name, a ghost switcher, one pane at a time. Windows are not draggable. A short notice: "the desk is built for a larger screen." |

Never hide primary actions in a hover-only control on the fallback.

## 9. Content and trademark guard

- Product, demo, README, and Devpost copy use only original names: Drafty, Smudge, The Rite, Screech, Folio, the Desk, The Ghost Desk.
- Blocklist for generated and handwritten UI: the marks listed in `PRD.md` section 5, plus obvious misspellings used as a dodge.
- If a model emits a blocked word, strip or rewrite before render, and log a console warning in development.
- Image assets are original. No ripped icons from commercial OSes or office suites.
- Client-facing drafts should not mention The Ghost Desk unless the user asks; they should read like something a freelancer would send.

## 10. Asset checklist

- [ ] Original wordmark and seal (SVG)
- [ ] Four (five if Folio) ghost marks at 16, 32, 64
- [ ] Desktop icons for Jobs and The Manual
- [ ] Cursors (pointer, planchette wait) + fallback
- [ ] Wallpaper grain / sigil
- [ ] Optional CC0 sound + license file
- [ ] Favicon from the seal

Ship SVG first. Raster only if a texture needs it, and keep it small.
