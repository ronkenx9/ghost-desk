// Drafty — writes proposals and client emails from the active job.
// Left pane (40%): job context + tone + actions
// Right pane (60%): subject + body editor + copy/export

import { useState, useCallback, useRef } from "react";
import { useJobStore, selectActiveJob } from "@/jobs/jobStore";
import { possess } from "@/api/possessClient";
import type { Draft, Tone } from "@shared/types";
import SeanceState from "@/ghosts/SeanceState";
import GhostAside from "@/ghosts/GhostAside";
import { copyToClipboard, downloadText, draftToMarkdown } from "@/lib/copyExport";

interface DraftyWindowProps {
  onOpenJobs?: () => void;
}

type DraftKind = "proposal" | "email";

interface SeanceError {
  code: string;
  message: string;
}

export default function DraftyWindow({ onOpenJobs }: DraftyWindowProps) {
  const activeJob = useJobStore(selectActiveJob);
  const setProposal = useJobStore((s) => s.setProposal);
  const setEmail = useJobStore((s) => s.setEmail);

  const [tone, setTone] = useState<Tone>("direct");
  const [seanceActive, setSeanceActive] = useState(false);
  const [seanceError, setSeanceError] = useState<SeanceError | null>(null);
  const [currentKind, setCurrentKind] = useState<DraftKind | null>(null);
  const [aside, setAside] = useState("");
  const [copyFeedback, setCopyFeedback] = useState("");

  // Local subject/body state so edits are reflected immediately
  const [localSubject, setLocalSubject] = useState("");
  const [localBody, setLocalBody] = useState("");

  // Debounce timer for persisting edits
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const jobId = activeJob?.id ?? null;
  const hasBrief = (activeJob?.brief ?? "").trim().length > 0;

  // Sync local state when a draft is generated or the job changes
  const syncDraft = useCallback(
    (draft: Draft | undefined) => {
      setLocalSubject(draft?.subject ?? "");
      setLocalBody(draft?.body ?? "");
    },
    []
  );

  // Determine which draft to show (proposal takes precedence unless a newer
  // action was just taken, tracked by currentKind)
  const getDisplayDraft = useCallback((): Draft | undefined => {
    if (!activeJob) return undefined;
    if (currentKind === "email") return activeJob.email;
    if (currentKind === "proposal") return activeJob.proposal;
    // Default: show proposal if it exists, then email
    return activeJob.proposal ?? activeJob.email;
  }, [activeJob, currentKind]);

  // Persist edits to store (debounced)
  const persistEdits = useCallback(
    (subject: string, body: string) => {
      if (!jobId || !currentKind) return;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        const draft: Draft = {
          kind: currentKind === "proposal" ? "proposal" : "email",
          subject,
          body,
          tone,
          status: "draft",
        };
        if (currentKind === "proposal") {
          setProposal(jobId, draft);
        } else {
          setEmail(jobId, draft);
        }
      }, 300);
    },
    [jobId, currentKind, tone, setProposal, setEmail]
  );

  const handleSubjectChange = useCallback(
    (value: string) => {
      setLocalSubject(value);
      persistEdits(value, localBody);
    },
    [localBody, persistEdits]
  );

  const handleBodyChange = useCallback(
    (value: string) => {
      setLocalBody(value);
      persistEdits(localSubject, value);
    },
    [localSubject, persistEdits]
  );

  const runSeance = useCallback(
    async (kind: DraftKind) => {
      if (!jobId || !activeJob || !hasBrief) return;

      setSeanceActive(true);
      setSeanceError(null);
      setCurrentKind(kind);
      setAside("");

      const response = await possess({
        ghostId: "drafty",
        intent: kind === "proposal" ? "drafty.proposal" : "drafty.email",
        job: {
          id: activeJob.id,
          title: activeJob.title,
          clientName: activeJob.clientName,
          brief: activeJob.brief,
          plan: activeJob.plan,
        },
        tone,
      });

      setSeanceActive(false);

      if (response.ok) {
        const draft = response.payload as Draft;
        if (kind === "proposal") {
          setProposal(jobId, draft);
        } else {
          setEmail(jobId, draft);
        }
        setLocalSubject(draft.subject);
        setLocalBody(draft.body);
        setAside(
          draft.aside ??
            (kind === "proposal"
              ? "i drafted the proposal from the plan. the risky bit is the timeline. read that part."
              : "say the word and i'll make this warmer, or firmer. not both.")
        );
      } else {
        setSeanceError({ code: response.code, message: response.message });
      }
    },
    [jobId, activeJob, hasBrief, tone, setProposal, setEmail]
  );

  const handleCopy = useCallback(async () => {
    if (!localSubject && !localBody) return;
    const draft: Draft = {
      kind: currentKind === "email" ? "email" : "proposal",
      subject: localSubject,
      body: localBody,
      status: "draft",
    };
    const text = draftToMarkdown(draft);
    const ok = await copyToClipboard(text);
    setCopyFeedback(ok ? "copied." : "copy failed.");
    setTimeout(() => setCopyFeedback(""), 2000);
  }, [localSubject, localBody, currentKind]);

  const handleExport = useCallback(() => {
    if (!localSubject && !localBody) return;
    const draft: Draft = {
      kind: currentKind === "email" ? "email" : "proposal",
      subject: localSubject,
      body: localBody,
      status: "draft",
    };
    const text = draftToMarkdown(draft);
    const slug = activeJob?.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") ?? "draft";
    const kindLabel = currentKind ?? "draft";
    downloadText(text, `${slug}-${kindLabel}.txt`);
  }, [localSubject, localBody, currentKind, activeJob]);

  // Sync local state once on mount / job change if no seance was run
  const prevJobId = useRef<string | null>(null);
  if (prevJobId.current !== jobId) {
    prevJobId.current = jobId;
    const display = getDisplayDraft();
    if (display && localSubject === "" && localBody === "") {
      syncDraft(display);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        gap: 0,
      }}
    >
      {/* Left pane — context + controls */}
      <div
        style={{
          width: "40%",
          minWidth: 180,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          borderRight: "1px solid var(--void-inset)",
          paddingRight: 14,
          overflowY: "auto",
        }}
      >
        {/* No active job */}
        {!activeJob && (
          <>
            <p style={asideTextStyle}>
              no job is open. open a job to continue.
            </p>
            {onOpenJobs && (
              <button
                type="button"
                onClick={onOpenJobs}
                style={secondaryButtonStyle}
                onFocus={focusRing}
                onBlur={blurRing}
              >
                open jobs
              </button>
            )}
          </>
        )}

        {activeJob && (
          <>
            {/* Job context */}
            <div>
              <MetaLabel>job</MetaLabel>
              <p style={contextTextStyle}>{activeJob.title}</p>
              {activeJob.clientName && (
                <>
                  <MetaLabel>client</MetaLabel>
                  <p style={contextTextStyle}>{activeJob.clientName}</p>
                </>
              )}
            </div>

            {activeJob.brief && (
              <div>
                <MetaLabel>brief excerpt</MetaLabel>
                <p style={{ ...contextTextStyle, color: "var(--bone-dim)" }}>
                  {activeJob.brief.length > 200
                    ? `${activeJob.brief.slice(0, 200)}…`
                    : activeJob.brief}
                </p>
              </div>
            )}

            {activeJob.plan && (
              <div>
                <MetaLabel>plan excerpt</MetaLabel>
                <p style={{ ...contextTextStyle, color: "var(--bone-dim)" }}>
                  <strong style={{ color: "var(--bone)" }}>goal:</strong>{" "}
                  {activeJob.plan.goal.length > 120
                    ? `${activeJob.plan.goal.slice(0, 120)}…`
                    : activeJob.plan.goal}
                </p>
                {activeJob.plan.steps.slice(0, 2).map((s, i) => (
                  <p key={s.id} style={{ ...contextTextStyle, color: "var(--bone-dim)", margin: "4px 0 0" }}>
                    {i + 1}. {s.title}
                  </p>
                ))}
              </div>
            )}

            {/* Missing brief warning */}
            {!hasBrief && (
              <p style={asideTextStyle}>
                the brief is missing. run The Rite or add a brief first.
              </p>
            )}

            {/* Tone selector */}
            <div>
              <MetaLabel>tone</MetaLabel>
              <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                {(["direct", "warm", "firm"] as Tone[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    disabled={seanceActive}
                    aria-pressed={tone === t}
                    style={toneButtonStyle(t === tone, seanceActive)}
                    onFocus={focusRing}
                    onBlur={blurRing}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
              <button
                type="button"
                onClick={() => { void runSeance("proposal"); }}
                disabled={seanceActive || !hasBrief}
                style={primaryButtonStyle(seanceActive || !hasBrief)}
                onFocus={focusRing}
                onBlur={blurRing}
                onMouseEnter={(e) => {
                  if (!seanceActive && hasBrief)
                    (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)";
                }}
                onMouseLeave={(e) => {
                  if (!seanceActive && hasBrief)
                    (e.currentTarget as HTMLButtonElement).style.background = "var(--blood)";
                }}
              >
                write proposal
              </button>
              <button
                type="button"
                onClick={() => { void runSeance("email"); }}
                disabled={seanceActive || !hasBrief}
                style={secondaryButtonStyle}
                onFocus={focusRing}
                onBlur={blurRing}
              >
                write email
              </button>
            </div>

            {/* Séance state */}
            {seanceActive && (
              <SeanceState ghostId="drafty" isActive={true} />
            )}
            {!seanceActive && seanceError && (
              <SeanceState
                ghostId="drafty"
                isActive={false}
                error={seanceError}
                onRetry={() => { if (currentKind) void runSeance(currentKind); }}
              />
            )}
          </>
        )}

        {/* No job no brief aside */}
        {!activeJob && (
          <GhostAside
            message="i need a job and a brief before i can write anything."
            ghostId="drafty"
          />
        )}
      </div>

      {/* Right pane — editor */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          paddingLeft: 14,
          overflowY: "auto",
        }}
      >
        {/* Draft kind label */}
        {currentKind && (
          <div
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "var(--text-11)",
              color: "var(--bone-dim)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {currentKind}
          </div>
        )}

        {/* Subject */}
        <div>
          <label
            htmlFor="drafty-subject"
            style={metaLabelStyle}
          >
            subject
          </label>
          <input
            id="drafty-subject"
            type="text"
            value={localSubject}
            onChange={(e) => handleSubjectChange(e.target.value)}
            placeholder="subject line…"
            disabled={seanceActive}
            style={{ ...inputStyle, marginTop: 4 }}
            onFocus={focusRing}
            onBlur={blurRing}
          />
        </div>

        {/* Body */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <label
            htmlFor="drafty-body"
            style={metaLabelStyle}
          >
            body
          </label>
          <textarea
            id="drafty-body"
            value={localBody}
            onChange={(e) => handleBodyChange(e.target.value)}
            placeholder="the draft will appear here…"
            disabled={seanceActive}
            style={{
              ...inputStyle,
              flex: 1,
              resize: "none",
              minHeight: 180,
              marginTop: 4,
              lineHeight: 1.6,
            }}
            onFocus={focusRing}
            onBlur={blurRing}
          />
        </div>

        {/* Séance overlay */}
        {seanceActive && (
          <SeanceState ghostId="drafty" isActive={true} />
        )}

        {/* Ghost aside */}
        {aside && <GhostAside message={aside} ghostId="drafty" />}

        {/* Copy / export */}
        {(localSubject || localBody) && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => { void handleCopy(); }}
              style={secondaryButtonStyle}
              onFocus={focusRing}
              onBlur={blurRing}
            >
              {copyFeedback || "copy"}
            </button>
            <button
              type="button"
              onClick={handleExport}
              style={secondaryButtonStyle}
              onFocus={focusRing}
              onBlur={blurRing}
            >
              export .txt
            </button>
          </div>
        )}

        {/* Empty state */}
        {!localSubject && !localBody && !seanceActive && activeJob && hasBrief && (
          <p style={asideTextStyle}>
            choose a tone and hit "write proposal" or "write email" to begin.
          </p>
        )}
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function MetaLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={metaLabelStyle}>
      {children}
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const metaLabelStyle: React.CSSProperties = {
  fontFamily: "IBM Plex Mono, monospace",
  fontSize: "var(--text-11)",
  color: "var(--bone-dim)",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  display: "block",
};

const contextTextStyle: React.CSSProperties = {
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-13)",
  color: "var(--bone)",
  margin: "2px 0 0",
  lineHeight: 1.5,
};

const asideTextStyle: React.CSSProperties = {
  fontFamily: "Instrument Serif, serif",
  fontStyle: "italic",
  fontSize: "var(--text-14)",
  color: "var(--bone-dim)",
  margin: 0,
};

const inputStyle: React.CSSProperties = {
  background: "var(--void-inset)",
  border: "1px solid var(--ash)",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-14)",
  padding: "7px 10px",
  width: "100%",
  boxSizing: "border-box",
  outline: "none",
};

function primaryButtonStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: "8px 14px",
    background: disabled ? "var(--ash)" : "var(--blood)",
    border: "none",
    borderRadius: 2,
    color: "var(--bone)",
    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
    fontSize: "var(--text-13)",
    cursor: disabled ? "not-allowed" : "pointer",
    outline: "none",
    transition: "background 120ms ease",
  };
}

const secondaryButtonStyle: React.CSSProperties = {
  padding: "8px 14px",
  background: "transparent",
  border: "1px solid var(--ash)",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-13)",
  cursor: "pointer",
  outline: "none",
};

function toneButtonStyle(active: boolean, disabled: boolean): React.CSSProperties {
  return {
    padding: "5px 10px",
    background: active ? "var(--blood)" : "transparent",
    border: `1px solid ${active ? "var(--blood)" : "var(--ash)"}`,
    borderRadius: 2,
    color: active ? "var(--bone)" : "var(--bone-dim)",
    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
    fontSize: "var(--text-13)",
    cursor: disabled ? "not-allowed" : "pointer",
    outline: "none",
    transition: "background 120ms ease, border-color 120ms ease",
  };
}

function focusRing(e: React.FocusEvent<HTMLElement>) {
  (e.currentTarget as HTMLElement).style.outline = "2px solid var(--focus)";
  (e.currentTarget as HTMLElement).style.outlineOffset = "1px";
}

function blurRing(e: React.FocusEvent<HTMLElement>) {
  (e.currentTarget as HTMLElement).style.outline = "none";
}
