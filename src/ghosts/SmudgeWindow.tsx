// SmudgeWindow — visual moodboard from job brief (Requirement 6, Task 10).
// Frames are CSS-only geometry — no third-party images.

import { useState } from "react";
import { useJobStore, selectActiveJob } from "@/jobs/jobStore";
import { possess } from "@/api/possessClient";
import SeanceState from "@/ghosts/SeanceState";
import GhostAside from "@/ghosts/GhostAside";
import type { Moodboard } from "@shared/types";

// ─── Palette swatch ───────────────────────────────────────────────────────────

function PaletteSwatch({ hex, name }: { hex: string; name: string }) {
  const [copied, setCopied] = useState(false);

  async function handleClick() {
    await navigator.clipboard.writeText(hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Copy ${hex}`}
      aria-label={`Copy colour ${name} ${hex}`}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        background: "transparent",
        border: "none",
        cursor: "pointer",
        padding: 4,
        outline: "none",
        borderRadius: 2,
      }}
      onFocus={(e) => { e.currentTarget.style.outline = "2px solid var(--focus)"; }}
      onBlur={(e) => { e.currentTarget.style.outline = "none"; }}
    >
      {/* Swatch square */}
      <span
        style={{
          display: "block",
          width: 48,
          height: 48,
          background: hex,
          borderRadius: 2,
          border: "1px solid rgba(232,220,200,0.12)",
        }}
      />
      {/* Colour name */}
      <span
        style={{
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: "var(--text-11)",
          color: "var(--bone)",
          textAlign: "center",
          maxWidth: 60,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </span>
      {/* Hex value or "copied" */}
      <span
        style={{
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: "var(--text-11)",
          color: copied ? "var(--phosphor)" : "var(--bone-dim)",
          textAlign: "center",
        }}
      >
        {copied ? "copied" : hex}
      </span>
    </button>
  );
}

// ─── Type pairing ─────────────────────────────────────────────────────────────

function TypePairing({ typography }: { typography: Moodboard["typography"] }) {
  return (
    <div
      style={{
        padding: "10px 14px",
        background: "var(--void-inset)",
        borderRadius: 2,
        border: "1px solid var(--ash)",
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <span
        style={{
          fontFamily: "Instrument Serif, Georgia, serif",
          fontSize: "var(--text-18)",
          color: "var(--bone)",
          fontWeight: 400,
        }}
      >
        {typography.heading}
      </span>
      <span
        style={{
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
          fontSize: "var(--text-14)",
          color: "var(--bone)",
        }}
      >
        {typography.body}
      </span>
      {typography.notes && (
        <span
          style={{
            fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
            fontSize: "var(--text-13)",
            color: "var(--bone-dim)",
            marginTop: 2,
          }}
        >
          {typography.notes}
        </span>
      )}
    </div>
  );
}

// ─── Composition frame ────────────────────────────────────────────────────────

function CompositionFrame({ title, notes, index }: { title: string; notes: string; index: number }) {
  // Alternate corner decoration orientation per frame for visual variety
  const cornerVariants: Array<{ borderTop: string; borderLeft: string; borderRight: string; borderBottom: string }> = [
    { borderTop: "2px solid var(--blood)", borderLeft: "2px solid var(--blood)", borderRight: "none", borderBottom: "none" },
    { borderTop: "2px solid var(--blood)", borderLeft: "none", borderRight: "2px solid var(--blood)", borderBottom: "none" },
    { borderTop: "none", borderLeft: "2px solid var(--blood)", borderRight: "none", borderBottom: "2px solid var(--blood)" },
    { borderTop: "none", borderLeft: "none", borderRight: "2px solid var(--blood)", borderBottom: "2px solid var(--blood)" },
  ];
  const corner = cornerVariants[index % 4];

  return (
    <div
      style={{
        background: "var(--void-inset)",
        borderRadius: 2,
        padding: 16,
        minHeight: 160,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        position: "relative",
        // Outer subtle border
        border: "1px solid var(--ash)",
      }}
    >
      {/* L-shape corner decoration — original geometric mark */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 2,
          borderTop: corner.borderTop,
          borderLeft: corner.borderLeft,
          borderRight: corner.borderRight,
          borderBottom: corner.borderBottom,
          pointerEvents: "none",
        }}
      />

      <span
        style={{
          fontFamily: "Instrument Serif, Georgia, serif",
          fontSize: "var(--text-22)",
          color: "var(--bone)",
          fontWeight: 400,
          textAlign: "center",
        }}
      >
        {title}
      </span>
      {notes && (
        <span
          style={{
            fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
            fontSize: "var(--text-13)",
            color: "var(--bone-dim)",
            textAlign: "center",
            lineHeight: 1.5,
          }}
        >
          {notes}
        </span>
      )}
    </div>
  );
}

// ─── Art direction lines ──────────────────────────────────────────────────────

function ArtDirectionLines({ lines }: { lines: string[] }) {
  return (
    <ul
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {lines.map((line, i) => (
        <li
          key={i}
          style={{
            display: "flex",
            gap: 8,
            alignItems: "flex-start",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              color: "var(--blood)",
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "var(--text-14)",
              flexShrink: 0,
              lineHeight: 1.5,
            }}
          >
            —
          </span>
          <span
            style={{
              fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
              fontSize: "var(--text-14)",
              color: "var(--bone)",
              lineHeight: 1.5,
            }}
          >
            {line}
          </span>
        </li>
      ))}
    </ul>
  );
}

// ─── Moodboard display ────────────────────────────────────────────────────────

function MoodboardDisplay({ moodboard }: { moodboard: Moodboard }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Palette row */}
      <section aria-label="Colour palette">
        <h3
          style={{
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: "var(--text-11)",
            color: "var(--bone-dim)",
            margin: "0 0 10px",
            fontWeight: 400,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          palette
        </h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {moodboard.palette.map((swatch, i) => (
            <PaletteSwatch key={i} hex={swatch.hex} name={swatch.name} />
          ))}
        </div>
      </section>

      {/* Type pairing */}
      <section aria-label="Type pairing">
        <h3
          style={{
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: "var(--text-11)",
            color: "var(--bone-dim)",
            margin: "0 0 10px",
            fontWeight: 400,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          typography
        </h3>
        <TypePairing typography={moodboard.typography} />
      </section>

      {/* Composition frames 2×2 grid */}
      <section aria-label="Composition frames">
        <h3
          style={{
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: "var(--text-11)",
            color: "var(--bone-dim)",
            margin: "0 0 10px",
            fontWeight: 400,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          frames
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
          }}
        >
          {moodboard.frames.slice(0, 4).map((frame, i) => (
            <CompositionFrame key={i} title={frame.title} notes={frame.notes} index={i} />
          ))}
        </div>
      </section>

      {/* Art direction lines */}
      {moodboard.direction.length > 0 && (
        <section aria-label="Art direction">
          <h3
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "var(--text-11)",
              color: "var(--bone-dim)",
              margin: "0 0 10px",
              fontWeight: 400,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            direction
          </h3>
          <ArtDirectionLines lines={moodboard.direction} />
        </section>
      )}
    </div>
  );
}

// ─── Placeholder board ────────────────────────────────────────────────────────

function PlaceholderBoard() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        minHeight: 240,
        border: "1px dashed var(--ash)",
        borderRadius: 2,
        padding: 24,
      }}
    >
      <span
        style={{
          fontFamily: "Instrument Serif, Georgia, serif",
          fontStyle: "italic",
          fontSize: "var(--text-18)",
          color: "var(--bone-dim)",
          textAlign: "center",
        }}
      >
        hold still, i'm throwing color at the brief.
      </span>
      <span
        style={{
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: "var(--text-11)",
          color: "var(--ash)",
        }}
      >
        hit "smudge it" to generate a board
      </span>
    </div>
  );
}

// ─── Main SmudgeWindow ────────────────────────────────────────────────────────

export default function SmudgeWindow() {
  const activeJob = useJobStore(selectActiveJob);
  const setMoodboard = useJobStore((s) => s.setMoodboard);

  const [note, setNote] = useState("");
  const [seanceActive, setSeanceActive] = useState(false);
  const [seanceError, setSeanceError] = useState<{ code: string; message: string } | null>(null);

  if (!activeJob) {
    return (
      <div
        style={{
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
          fontSize: "var(--text-14)",
          color: "var(--bone-dim)",
          padding: 8,
        }}
      >
        no job is open.
      </div>
    );
  }

  if (!activeJob.brief || !activeJob.brief.trim()) {
    return (
      <div
        style={{
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
          fontSize: "var(--text-14)",
          color: "var(--bone-dim)",
          padding: 8,
        }}
      >
        the brief is silent. add a brief in The Rite first.
      </div>
    );
  }

  const { moodboard } = activeJob;

  async function handleSmudgeIt() {
    if (!activeJob) return;
    setSeanceActive(true);
    setSeanceError(null);

    const response = await possess({
      ghostId: "smudge",
      intent: "smudge.board",
      job: {
        id: activeJob.id,
        title: activeJob.title,
        clientName: activeJob.clientName,
        brief: note.trim() ? `${activeJob.brief}\n\nNote: ${note.trim()}` : activeJob.brief,
        plan: activeJob.plan,
      },
    });

    setSeanceActive(false);

    if (response.ok) {
      const board = response.payload as Moodboard;
      setMoodboard(activeJob.id, board);
    } else {
      setSeanceError({ code: response.code, message: response.message });
    }
  }

  function handleRetry() {
    void handleSmudgeIt();
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        height: "100%",
        fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
      }}
    >
      {/* Top tool strip */}
      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          paddingBottom: 12,
          borderBottom: "1px solid var(--ash)",
        }}
      >
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="add a note or reference (optional)"
          aria-label="Note or reference for Smudge"
          style={{
            flex: 1,
            background: "var(--void-inset)",
            border: "1px solid var(--ash)",
            borderRadius: 2,
            color: "var(--bone)",
            fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
            fontSize: "var(--text-13)",
            padding: "5px 8px",
            height: "var(--control-height)",
            outline: "none",
            boxSizing: "border-box",
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--focus)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "var(--ash)"; }}
          disabled={seanceActive}
        />
        <button
          type="button"
          onClick={() => void handleSmudgeIt()}
          disabled={seanceActive}
          style={{
            padding: "0 16px",
            height: "var(--control-height)",
            background: seanceActive ? "var(--blood-dry)" : "var(--blood)",
            border: "none",
            borderRadius: 2,
            color: "var(--bone)",
            fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
            fontSize: "var(--text-13)",
            cursor: seanceActive ? "not-allowed" : "pointer",
            opacity: seanceActive ? 0.7 : 1,
            outline: "none",
            whiteSpace: "nowrap",
          }}
          onFocus={(e) => { e.currentTarget.style.outline = "2px solid var(--focus)"; }}
          onBlur={(e) => { e.currentTarget.style.outline = "none"; }}
          onMouseEnter={(e) => {
            if (!seanceActive) e.currentTarget.style.background = "var(--blood-hot)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = seanceActive ? "var(--blood-dry)" : "var(--blood)";
          }}
        >
          smudge it
        </button>
      </div>

      {/* Séance state */}
      <SeanceState
        ghostId="smudge"
        isActive={seanceActive}
        error={seanceError}
        onRetry={handleRetry}
      />

      {/* Board */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {moodboard ? (
          <MoodboardDisplay moodboard={moodboard} />
        ) : (
          !seanceActive && <PlaceholderBoard />
        )}
      </div>

      {/* Ghost aside */}
      <GhostAside
        ghostId="smudge"
        message={
          moodboard
            ? "that's enough palette. if the client wants beige we can fight later."
            : seanceActive
            ? "hold still, i'm throwing color at the brief."
            : "don't overthink it. four frames and a palette from the brief."
        }
      />
    </div>
  );
}

