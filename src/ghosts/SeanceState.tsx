// Classic 90s "Loading..." segmented block bar + planchette séance indicator,
// or classic system alert error message with beveled retry button.

import { useEffect } from "react";
import { useReducedMotion } from "@/lib/motion";

interface SeanceStateProps {
  ghostId: string;
  isActive: boolean;
  error?: { code: string; message: string } | null;
  onRetry?: () => void;
  announce?: (msg: string) => void;
}

const SEGMENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function SeanceState({
  ghostId,
  isActive,
  error,
  onRetry,
  announce,
}: SeanceStateProps) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!announce) return;
    if (isActive) {
      announce(`${ghostId} is in séance.`);
    }
  }, [isActive, ghostId, announce]);

  if (!isActive && !error) return null;

  if (error) {
    return (
      <div
        role="alert"
        className="desk-bevel-in"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 12px",
          background: "#ffffff",
          borderLeft: "4px solid #000080",
        }}
      >
        <span
          style={{
            fontFamily: "IBM Plex Sans, Tahoma, sans-serif",
            fontSize: "var(--text-13)",
            color: "#000000",
            flex: 1,
            lineHeight: 1.4,
          }}
        >
          {error.message}
        </span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="desk-bevel-out"
            style={{
              background: "#c0c0c0",
              color: "#000000",
              fontFamily: "IBM Plex Sans, Tahoma, sans-serif",
              fontSize: "var(--text-13)",
              fontWeight: 600,
              padding: "4px 14px",
              flexShrink: 0,
              outline: "none",
            }}
          >
            try again
          </button>
        )}
      </div>
    );
  }

  // isActive: classic 90s segmented navy block progress bar
  return (
    <div
      role="status"
      aria-live="polite"
      className="desk-bevel-out"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "6px 10px",
        background: "#c0c0c0",
      }}
    >
      <div
        aria-hidden="true"
        className="desk-bevel-in"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 3,
          padding: "3px 4px",
          background: "#ffffff",
        }}
      >
        {SEGMENTS.map((idx) => (
          <span
            key={idx}
            style={{
              width: 10,
              height: 12,
              background: "#000080",
              display: "block",
              animation: reduced
                ? "none"
                : `seance-block 1200ms ease-in-out ${idx * 100}ms infinite`,
            }}
          />
        ))}
      </div>

      <span
        style={{
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: "12px",
          fontWeight: 600,
          color: "#000080",
          userSelect: "none",
        }}
      >
        Loading… (in séance)
      </span>
    </div>
  );
}
