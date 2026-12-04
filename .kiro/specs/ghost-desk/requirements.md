# Requirements Document

## Introduction

The Ghost Desk is a haunted desktop web app for freelance admin. Original ghost characters take real jobs: The Rite turns a messy brief into a project plan, Drafty writes proposals and client emails, Smudge builds a quick visual moodboard, and Screech drafts unpaid-invoice follow-ups. Folio (research with sources) is stretch. The product must be trademark-safe, usable, and demoable as working software for Kiroween 2026.

This document uses EARS acceptance criteria. Requirement numbers (for example 3.2) are the traceability IDs referenced from `design.md` and `tasks.md`.

## Glossary

- **Desk:** The haunted desktop environment (wallpaper, icons, windows, taskbar).
- **Ghost:** An original character who owns one job and a window.
- **Job:** A freelance project record (title, client, brief, plan, drafts, invoices).
- **Active job:** The job currently attached to ghost windows.
- **Séance:** A visible in-progress generation state for a ghost.
- **Draft:** User-editable text produced by a ghost. Drafts are never sent automatically.
- **Blocklist:** Banned third-party trademark strings that must not appear in the product UI.

## Requirements

### Requirement 1: Haunted desktop shell

**User Story:** As a freelancer, I want a desktop of windows, icons, and a taskbar, so that the Desk feels like a place I work in rather than a single chat thread.

#### Acceptance Criteria

1. WHEN the app loads on a viewport 1280px or wider THEN THE SYSTEM SHALL render a desktop with wallpaper, a taskbar, and icons for the MVP ghosts, Jobs, and The Manual.
2. WHEN the user opens a ghost or folder icon THEN THE SYSTEM SHALL open or focus that window.
3. WHEN the user drags a window by its title bar THEN THE SYSTEM SHALL move the window with the pointer and keep at least 40px of the title bar inside the viewport.
4. WHEN the user focuses a window THEN THE SYSTEM SHALL place that window above other windows and visually mark it as active.
5. WHEN the user minimizes, maximizes, or closes a window THEN THE SYSTEM SHALL perform that action and update the taskbar.
6. WHEN the user activates an already open window from the taskbar THEN THE SYSTEM SHALL focus and restore that window if it was minimized.
7. IF the viewport is between 768px and 1279px wide THEN THE SYSTEM SHALL show one working window above the taskbar and use the taskbar to switch windows.
8. IF the viewport is under 768px wide THEN THE SYSTEM SHALL show a single-pane fallback with a ghost switcher and a notice that the Desk is built for a larger screen.

### Requirement 2: First boot and onboarding

**User Story:** As a new user, I want a short, skippable introduction, so that I can meet the ghosts without being blocked from the work.

#### Acceptance Criteria

1. WHEN the app is opened for the first time THEN THE SYSTEM SHALL show a short boot sequence followed by a skippable onboarding flow of at most three steps.
2. WHEN the user provides a practice name THEN THE SYSTEM SHALL persist that name locally and use it in the desktop chrome.
3. WHEN the user skips onboarding or finishes it THEN THE SYSTEM SHALL land on the desktop.
4. WHEN the user chooses to load the demo job THEN THE SYSTEM SHALL set the seeded job as the active job.
5. WHEN the user has already completed or skipped onboarding THEN THE SYSTEM SHALL skip onboarding on later visits unless they reset it.
6. WHEN the user clicks or presses a key during boot THEN THE SYSTEM SHALL skip the remainder of the boot animation.

### Requirement 3: Shared job context

**User Story:** As a freelancer, I want a single job that all the ghosts can see, so that the plan, proposal, moodboard, and invoices are about the same work.

#### Acceptance Criteria

1. WHEN the user creates a job with a title THEN THE SYSTEM SHALL store a job record and make it available as the active job.
2. WHEN the user pastes or edits a brief on the active job THEN THE SYSTEM SHALL persist the brief and show it as context in ghost windows that need it.
3. WHEN a ghost produces a plan, draft, or moodboard for the active job THEN THE SYSTEM SHALL attach that output to the job and keep earlier outputs until replaced or deleted.
4. WHEN the user switches the active job THEN THE SYSTEM SHALL update open ghost windows to that job's data.
5. WHEN the user reloads the app in the same browser THEN THE SYSTEM SHALL restore jobs, the active job id, and stored outputs.
6. IF no job exists WHEN the user opens a ghost that requires a job THEN THE SYSTEM SHALL prompt the user to create a job or load the demo job.
7. THE SYSTEM SHALL include a seeded demo job that can be loaded without typing a brief from scratch.

### Requirement 4: The Rite (brief to plan)

**User Story:** As a freelancer, I want to turn a messy client brief into a step-by-step plan, so that I know the goal, deliverables, risks, and questions before I write a proposal.

#### Acceptance Criteria

1. WHEN the user opens The Rite with an active job THEN THE SYSTEM SHALL show a wizard starting with a brief paste area populated from the job if a brief exists.
2. WHEN the user submits a brief that contains visible text THEN THE SYSTEM SHALL start a séance and request a structured plan from the server.
3. WHEN the server returns a valid plan THEN THE SYSTEM SHALL present editable sections for goal, deliverables, ordered steps, risks, questions to ask the client, and a suggested timeline, and SHALL persist the plan on the job.
4. WHEN the user edits a plan field THEN THE SYSTEM SHALL persist the edited plan.
5. WHEN the user chooses to send the plan to Drafty THEN THE SYSTEM SHALL set the plan as context for Drafty and open or focus Drafty's window.
6. IF the brief is empty or only whitespace WHEN the user tries to begin THEN THE SYSTEM SHALL not call the model and SHALL tell the user the brief is silent.
7. IF the request fails or returns invalid data THEN THE SYSTEM SHALL end the séance with a failure message and a retry action, without showing a raw stack trace.
8. THE SYSTEM SHALL walk the plan in discrete wizard steps rather than only one uneditable block of text.

### Requirement 5: Drafty (proposals and emails)

**User Story:** As a freelancer, I want a ghost to write a proposal or client email from my job, so that I can copy a usable draft instead of starting from a blank page.

#### Acceptance Criteria

1. WHEN the user opens Drafty with an active job THEN THE SYSTEM SHALL show job context (title, client, brief or plan excerpt) and actions to write a proposal or a client email.
2. WHEN the user chooses a tone (direct, warm, or firm) and requests a draft THEN THE SYSTEM SHALL start a séance and request a structured draft (subject and body) from the server using the active job context.
3. WHEN the server returns a valid draft THEN THE SYSTEM SHALL place subject and body in editable fields, persist them on the job, and show a short lowercase aside from Drafty.
4. WHEN the user edits the draft THEN THE SYSTEM SHALL persist the edits.
5. WHEN the user copies or exports the draft THEN THE SYSTEM SHALL copy or download the current visible subject and body, not a stale version.
6. IF required job context is missing THEN THE SYSTEM SHALL ask the user to add a brief or run The Rite before writing.
7. IF the request fails THEN THE SYSTEM SHALL show a séance-failed state with retry and SHALL not pretend a draft was written.
8. THE SYSTEM SHALL write the draft body in professional sentence case suitable for sending, and keep Drafty's asides in lowercase.

### Requirement 6: Smudge (visual direction)

**User Story:** As a freelancer, I want a quick visual direction from the job, so that I can show a client a palette, type pairing, and composition frames the same day.

#### Acceptance Criteria

1. WHEN the user asks Smudge to generate from the active job THEN THE SYSTEM SHALL start a séance and request structured visual direction (palette, type pairing, composition notes, art-direction lines).
2. WHEN the server returns valid direction THEN THE SYSTEM SHALL render a moodboard inside the Smudge window with at least four composition frames, at least five palette swatches with hex values, a type pairing, and art-direction lines, and SHALL persist it on the job.
3. THE SYSTEM SHALL render MVP frames with original typographic and geometric layouts, not third-party artwork or trademarked characters.
4. WHEN the user copies a hex value THEN THE SYSTEM SHALL copy that exact hex string.
5. IF the request fails THEN THE SYSTEM SHALL show a séance-failed state with retry.
6. IF an optional image-generation path is disabled or unavailable THEN THE SYSTEM SHALL still produce the MVP moodboard without it.

### Requirement 7: Screech (invoice follow-ups)

**User Story:** As a freelancer, I want follow-up drafts for unpaid invoices, so that I can chase payment without writing the reminder from scratch or accidentally sending mail from the Desk.

#### Acceptance Criteria

1. WHEN the user adds an invoice with client, amount, currency, issue date, and due date THEN THE SYSTEM SHALL store it on the active job (or a shared invoice list tied to jobs) and show it in Screech's list.
2. WHEN invoices are listed THEN THE SYSTEM SHALL sort late invoices first and label each status with a word (paid, due, late), not color alone.
3. WHEN the user asks Screech to draft a follow-up for a selected unpaid invoice THEN THE SYSTEM SHALL produce a subject and body whose tone matches invoice age (polite reminder, firm second note, or final notice) and persist it as a draft.
4. THE SYSTEM SHALL never send email, enqueue email, or call a send-mail API from Screech.
5. WHEN a follow-up draft is visible THEN THE SYSTEM SHALL display a persistent notice that the text is a draft and does not leave the Desk.
6. WHEN the user copies the follow-up THEN THE SYSTEM SHALL copy the current visible subject and body.
7. IF the selected invoice is marked paid THEN THE SYSTEM SHALL not generate a chase follow-up and SHALL say that nothing is outstanding for that invoice.
8. IF the request fails THEN THE SYSTEM SHALL show a séance-failed state with retry.

### Requirement 8: Séance, possession, and errors

**User Story:** As a freelancer, I want to see when a ghost is working, done, or failing, so that loading and errors make sense in the haunted desktop and I know whether I can keep editing.

#### Acceptance Criteria

1. WHILE a ghost request is in flight THEN THE SYSTEM SHALL mark that window as possessed, show an "in séance" status, and disable the triggering action until the request finishes or fails.
2. WHEN a request succeeds THEN THE SYSTEM SHALL end the possession state and present the new output in the window.
3. WHEN a request fails THEN THE SYSTEM SHALL end the possession state, show an in-world error with a retry action, and log technical details only to the console.
4. THE SYSTEM SHALL not display API keys, stack traces, or raw provider payloads in the UI.
5. IF the server is missing a required provider key THEN THE SYSTEM SHALL show a clear configuration failure, not an empty success.

### Requirement 9: Server-side generation and safety

**User Story:** As a user, I want generation to happen on the server with structured results, so that keys stay private and the UI can trust the shape of a plan or draft.

#### Acceptance Criteria

1. THE SYSTEM SHALL send provider API keys only from a server-side function, never to or from browser-exposed source.
2. WHEN the client requests generation THEN THE SYSTEM SHALL call a server endpoint with a ghost id, job context, and request type.
3. WHEN the server returns generation output THEN THE SYSTEM SHALL validate it against a schema for that ghost before the UI treats it as a success.
4. IF validation fails THEN THE SYSTEM SHALL treat the response as a failure and ask the user to retry.
5. THE SYSTEM SHALL apply the trademark blocklist to visible generated text and rewrite or strip blocked terms before render.

### Requirement 10: Trademark-safe presentation

**User Story:** As a submitter, I want the product to use original names and art, so that the entry does not use third-party trademarks or likenesses.

#### Acceptance Criteria

1. THE SYSTEM SHALL use only original character and product names in the UI: The Ghost Desk, the Desk, Drafty, Smudge, The Rite, Screech, and Folio if present.
2. THE SYSTEM SHALL NOT present names, logos, or likenesses of third-party office assistants, commercial operating systems, commercial paint programs, commercial mail clients, or commercial research attendants.
3. WHEN generated or authored text includes a blocked trademark THEN THE SYSTEM SHALL not render the blocked term in the UI.
4. THE SYSTEM SHALL use original marks and window chrome that do not copy a commercial OS visual identity.

### Requirement 11: Accessibility and motion preferences

**User Story:** As a user, I want the Desk to be keyboard-usable and safe to look at, so that the costume does not get in the way of the work.

#### Acceptance Criteria

1. THE SYSTEM SHALL make all primary actions available with a keyboard and SHALL show a visible focus ring.
2. WHEN `prefers-reduced-motion` is set to reduce THEN THE SYSTEM SHALL disable CRT flicker, scanline crawl, RGB split, blinking indicators, and window-scale motion, and SHALL use short fades and static status labels instead.
3. THE SYSTEM SHALL not flash any element more than three times in any one-second period.
4. THE SYSTEM SHALL keep body text contrast at or above a 4.5:1 ratio by using bone text on void surfaces, not long blood-colored body text on black.
5. WHEN a séance starts or ends THEN THE SYSTEM SHALL announce the state change once through a polite live region.
6. THE SYSTEM SHALL not autoplay sound. IF sound exists THEN it SHALL be muted by default and toggleable.

### Requirement 12: Copy, export, and persistence integrity

**User Story:** As a freelancer, I want to copy or export what I see and find it again later, so that I can actually use the work in email and client docs.

#### Acceptance Criteria

1. WHEN the user copies a plan or draft THEN THE SYSTEM SHALL place the current visible content on the clipboard.
2. WHEN the user exports a plan or draft THEN THE SYSTEM SHALL download a text or markdown file containing the current visible content.
3. WHEN jobs are saved THEN THE SYSTEM SHALL persist enough data to restore title, client, brief, plan, drafts, moodboard, and invoices after a reload.
4. IF local storage is unavailable THEN THE SYSTEM SHALL still allow a session of work and SHALL warn that refresh may lose data.

### Requirement 13: MCP integration

**User Story:** As a judge or developer, I want the Desk to use MCP in a real way, so that the Frankenstein stitch is more than a skin on a single LLM call.

#### Acceptance Criteria

1. THE SYSTEM SHALL include a Kiro workspace MCP configuration at `.kiro/settings/mcp.json` for use while building in Kiro.
2. THE SYSTEM SHALL implement at least one application-level MCP path: a local desk MCP server exposing ghost tools, or a server function that calls an external MCP tool (such as web search).
3. IF an external search MCP is used by Folio and the server is disconnected THEN THE SYSTEM SHALL refuse to invent citations and SHALL say the catalog is offline.
4. IF only the local desk MCP is ready in time THEN THE SYSTEM SHALL still route at least one ghost job through that MCP tool interface so the stitch is demonstrable.

### Requirement 14: Folio research (stretch)

**User Story:** As a freelancer, I want a research ghost that cites sources, so that I can answer a client or briefing question without a made-up bibliography.

#### Acceptance Criteria

1. WHEN the user submits a research query and a search tool is connected THEN THE SYSTEM SHALL return a short briefing with one or more source URLs.
2. IF no search tool is connected THEN THE SYSTEM SHALL not invent sources and SHALL explain that the catalog is dark.
3. THE SYSTEM SHALL display each finding with a title, a short summary, and a source URL when results exist.
4. Folio is optional for the MVP submission. IF Folio is hidden THEN THE SYSTEM SHALL still meet all MVP requirements without it.

### Requirement 15: Property-testable invariants

**User Story:** As a builder using Kiro, I want core rules expressed as testable properties, so that randomized tests can catch edge cases in plans, invoices, blocklists, and persistence.

#### Acceptance Criteria

1. WHEN a brief contains only whitespace THEN THE SYSTEM SHALL reject plan generation for any such brief.
2. WHEN a plan is accepted as valid THEN THE SYSTEM SHALL include an ordered list of unique, non-empty steps.
3. WHEN a draft is accepted as valid THEN THE SYSTEM SHALL include a non-empty subject and a non-empty body.
4. WHEN any invoice follow-up is created THEN THE SYSTEM SHALL leave it in a draft state and SHALL not mark it sent.
5. WHEN visible UI strings are processed THEN THE SYSTEM SHALL contain none of the blocklist terms after sanitization.
6. WHEN a job is saved and loaded THEN THE SYSTEM SHALL restore canonical fields with equal values.
7. WHEN a money amount is formatted THEN THE SYSTEM SHALL produce a consistent formatted string for the same amount and currency.
