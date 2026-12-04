// Three-step onboarding flow.
// Step 1: practice name
// Step 2: meet the ghosts
// Step 3: open desk or load demo

import { useState, useRef, useEffect } from "react";
import { GhostIcon } from "@/desktop/GhostIcons";

interface OnboardingProps {
  onComplete: (practiceName: string, loadDemo: boolean) => void;
}

const GHOSTS = [
  {
    id: "rite",
    mark: "🕯️",
    name: "The Rite",
    job: "paste a brief. i pull the goal, the deliverables, and the questions you should ask.",
  },
  {
    id: "drafty",
    mark: "📎",
    name: "Drafty",
    job: "give me the job. i draft the proposal or the email and call out a bad deal.",
  },
  {
    id: "smudge",
    mark: "🎨",
    name: "Smudge",
    job: "four frames and a palette from the brief. don't overthink it.",
  },
  {
    id: "screech",
    mark: "📧",
    name: "Screech",
    job: "log the invoice. i draft the follow-up. it does not leave the desk.",
  },
];

const ASIDES: Record<number, string> = {
  1: "we begin with the work. your practice name is the mark on the door.",
  2: "four ghosts, four functions. each one answers the desk when called.",
  3: "the brief is waiting. bring your own, or open the seeded job to see the desk in motion.",
};

// ── Shared styles ─────────────────────────────────────────────────────────────

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.55)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 10000,
};

const modalStyle: React.CSSProperties = {
  background: "var(--void-raised)",
  border: "1px solid var(--blood-dry)",
  borderRadius: 8,
  width: 460,
  maxWidth: "calc(100vw - 32px)",
  padding: 32,
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: 24,
};

const inputStyle: React.CSSProperties = {
  background: "var(--void-inset)",
  border: "1px solid var(--ash)",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-16)",
  padding: "8px 12px",
  width: "100%",
  outline: "none",
  boxSizing: "border-box",
};

const primaryBtnStyle: React.CSSProperties = {
  background: "var(--blood)",
  border: "none",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-14)",
  padding: "8px 14px",
  cursor: "pointer",
  transition: "background 120ms",
};

const secondaryBtnStyle: React.CSSProperties = {
  background: "transparent",
  border: "1px solid var(--ash)",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-14)",
  padding: "8px 14px",
  cursor: "pointer",
};

const skipBtnStyle: React.CSSProperties = {
  position: "absolute",
  top: 16,
  right: 16,
  background: "transparent",
  border: "none",
  color: "var(--bone-dim)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-13)",
  cursor: "pointer",
  padding: "4px 8px",
};

const asideStyle: React.CSSProperties = {
  background: "var(--void-inset)",
  borderLeft: "4px solid var(--blood)",
  padding: "10px 14px",
  borderRadius: "0 4px 4px 0",
};

const asideTextStyle: React.CSSProperties = {
  fontFamily: "Instrument Serif, serif",
  fontStyle: "italic",
  fontSize: "var(--text-16)",
  color: "var(--bone)",
  margin: 0,
};

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [practiceName, setPracticeName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on step 1 mount
  useEffect(() => {
    if (step === 1) {
      inputRef.current?.focus();
    }
  }, [step]);

  function handleSkip() {
    onComplete(practiceName || "the studio", false);
  }

  function handleStep1Submit() {
    setStep(2);
  }

  function handleStep1KeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleStep1Submit();
  }

  function handleStep3Open() {
    onComplete(practiceName || "the studio", false);
  }

  function handleStep3Demo() {
    onComplete(practiceName || "the studio", true);
  }

  return (
    <div style={overlayStyle} role="dialog" aria-modal="true" aria-label="Welcome to The Ghost Desk">
      <div className="desk-bevel-out" style={modalStyle}>
        {/* Skip button */}
        <button
          type="button"
          style={skipBtnStyle}
          onClick={handleSkip}
          aria-label="Skip onboarding"
        >
          skip
        </button>

        {/* Step indicator */}
        <div
          aria-label={`Step ${step} of 3`}
          style={{
            display: "flex",
            gap: 6,
            alignItems: "center",
          }}
        >
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              aria-hidden="true"
              style={{
                width: n === step ? 20 : 8,
                height: 4,
                borderRadius: 2,
                background: n === step ? "var(--blood)" : "var(--ash)",
                transition: "width 220ms",
              }}
            />
          ))}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label
                htmlFor="practice-name"
                style={{
                  fontFamily: "Instrument Serif, serif",
                  fontSize: "var(--text-22)",
                  color: "var(--bone)",
                  fontWeight: 400,
                }}
              >
                what should we call your practice?
              </label>
              <input
                ref={inputRef}
                id="practice-name"
                type="text"
                style={inputStyle}
                value={practiceName}
                onChange={(e) => setPracticeName(e.target.value)}
                onKeyDown={handleStep1KeyDown}
                placeholder="the studio"
                autoComplete="off"
                onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = "var(--focus)"; }}
                onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = "var(--ash)"; }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                style={primaryBtnStyle}
                onClick={handleStep1Submit}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood)"; }}
                onMouseDown={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(1px)"; }}
                onMouseUp={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = ""; }}
              >
                continue →
              </button>
            </div>
          </>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <>
            <h2
              style={{
                fontFamily: "Instrument Serif, serif",
                fontSize: "var(--text-22)",
                color: "var(--bone)",
                fontWeight: 400,
                margin: 0,
              }}
            >
              meet the ghosts.
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              {GHOSTS.map((ghost) => (
                <div
                  key={ghost.id}
                  style={{
                    background: "var(--void-inset)",
                    border: "1px solid var(--ash)",
                    borderRadius: 4,
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div aria-hidden="true" style={{ lineHeight: 1 }}>
                    <GhostIcon id={ghost.id} size={32} />
                  </div>
                  <span
                    style={{
                      fontFamily: "Instrument Serif, serif",
                      fontSize: "var(--text-18)",
                      color: "var(--bone)",
                      fontWeight: 400,
                    }}
                  >
                    {ghost.name}
                  </span>
                  <span
                    style={{
                      fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                      fontSize: "var(--text-14)",
                      color: "var(--bone-dim)",
                      lineHeight: 1.4,
                    }}
                  >
                    {ghost.job}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                style={primaryBtnStyle}
                onClick={() => setStep(3)}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood)"; }}
                onMouseDown={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(1px)"; }}
                onMouseUp={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = ""; }}
              >
                continue →
              </button>
            </div>
          </>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <>
            <h2
              style={{
                fontFamily: "Instrument Serif, serif",
                fontSize: "var(--text-22)",
                color: "var(--bone)",
                fontWeight: 400,
                margin: 0,
              }}
            >
              bring a job, or open the seeded brief.
            </h2>
            <p
              style={{
                fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                fontSize: "var(--text-14)",
                color: "var(--bone-dim)",
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              the demo job is a brand film brief — a good way to see the desk in full motion.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", flexWrap: "wrap" }}>
              <button
                type="button"
                style={secondaryBtnStyle}
                onClick={handleStep3Open}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--bone-dim)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--ash)"; }}
              >
                open the desk
              </button>
              <button
                type="button"
                style={primaryBtnStyle}
                onClick={handleStep3Demo}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood)"; }}
                onMouseDown={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(1px)"; }}
                onMouseUp={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = ""; }}
              >
                load the demo job
              </button>
            </div>
          </>
        )}

        {/* Ghost aside */}
        <div style={asideStyle} role="note" aria-label="The Rite's aside">
          <p style={asideTextStyle}>{ASIDES[step]}</p>
        </div>
      </div>
    </div>
  );
}
