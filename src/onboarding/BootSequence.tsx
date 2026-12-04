// Boot sequence: wax-seal draw + wordmark fade.
// Auto-advances after 2500ms. Skipped immediately on keydown or tap/click.
// Under prefers-reduced-motion: skip immediately.

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion";

interface BootSequenceProps {
  onSkip: () => void;
}

export default function BootSequence({ onSkip }: BootSequenceProps) {
  const reduced = useReducedMotion();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // If reduced motion is requested, skip immediately.
    if (reduced) {
      onSkip();
      return;
    }

    // Auto-advance after 2500ms.
    timerRef.current = setTimeout(() => {
      onSkip();
    }, 2500);

    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, [reduced, onSkip]);

  // Skip on keydown or pointer down.
  useEffect(() => {
    if (reduced) return;

    function handleSkip() {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      onSkip();
    }

    window.addEventListener("keydown", handleSkip, { once: true });
    window.addEventListener("pointerdown", handleSkip, { once: true });

    return () => {
      window.removeEventListener("keydown", handleSkip);
      window.removeEventListener("pointerdown", handleSkip);
    };
  }, [reduced, onSkip]);

  if (reduced) return null;

  // Wax-seal path: a circle (r=38, center 48,48) + 4 radiating lines
  // Using stroke-dasharray/dashoffset animation for the draw-on effect.
  // Total stroke length approximation: circle ≈ 239, 4 lines ≈ 48 each = 239+192 = ~431
  // We animate each element separately for clarity.
  const sealCircleLen = 2 * Math.PI * 38; // ≈ 238.76
  const sealCircleStr = sealCircleLen.toFixed(2);

  return (
    <div
      aria-label="The Ghost Desk is loading"
      role="status"
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--void)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        zIndex: 99999,
        // Scanlines via CSS repeating-linear-gradient
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(0,0,0,0.10) 0px, rgba(0,0,0,0.10) 1px, transparent 1px, transparent 2px)",
      }}
    >
      <style>{`
        @keyframes seal-draw {
          from { stroke-dashoffset: ${sealCircleStr}; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes seal-line-draw {
          from { stroke-dashoffset: 48; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes wordmark-rise {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes tagline-fade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>

      {/* Wax-seal SVG */}
      <svg
        width="96"
        height="96"
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        style={{ display: "block" }}
      >
        {/* Outer circle — draws on */}
        <circle
          cx="48"
          cy="48"
          r="38"
          stroke="var(--blood)"
          strokeWidth="2"
          strokeDasharray={sealCircleStr}
          style={{
            animation: `seal-draw 1200ms cubic-bezier(0.16,1,0.3,1) forwards`,
            strokeDashoffset: sealCircleStr,
          }}
        />
        {/* Inner ring */}
        <circle
          cx="48"
          cy="48"
          r="26"
          stroke="var(--blood-dry)"
          strokeWidth="1"
          strokeDasharray={`${(2 * Math.PI * 26).toFixed(2)}`}
          style={{
            animation: `seal-draw 1000ms 200ms cubic-bezier(0.16,1,0.3,1) forwards`,
            strokeDashoffset: `${(2 * Math.PI * 26).toFixed(2)}`,
          }}
        />
        {/* 4 radiating lines (cardinal) */}
        <line
          x1="48" y1="10" x2="48" y2="22"
          stroke="var(--blood)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="12"
          style={{
            animation: `seal-line-draw 400ms 600ms cubic-bezier(0.16,1,0.3,1) forwards`,
            strokeDashoffset: "12",
          }}
        />
        <line
          x1="48" y1="74" x2="48" y2="86"
          stroke="var(--blood)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="12"
          style={{
            animation: `seal-line-draw 400ms 650ms cubic-bezier(0.16,1,0.3,1) forwards`,
            strokeDashoffset: "12",
          }}
        />
        <line
          x1="10" y1="48" x2="22" y2="48"
          stroke="var(--blood)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="12"
          style={{
            animation: `seal-line-draw 400ms 700ms cubic-bezier(0.16,1,0.3,1) forwards`,
            strokeDashoffset: "12",
          }}
        />
        <line
          x1="74" y1="48" x2="86" y2="48"
          stroke="var(--blood)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="12"
          style={{
            animation: `seal-line-draw 400ms 750ms cubic-bezier(0.16,1,0.3,1) forwards`,
            strokeDashoffset: "12",
          }}
        />
        {/* Center dot */}
        <circle cx="48" cy="48" r="2" fill="var(--blood)" />
      </svg>

      {/* Wordmark */}
      <span
        style={{
          fontFamily: "Instrument Serif, serif",
          fontSize: "var(--text-28)",
          fontWeight: 400,
          color: "var(--bone)",
          letterSpacing: "0.02em",
          opacity: 0,
          animation: `wordmark-rise 400ms 800ms cubic-bezier(0.16,1,0.3,1) forwards`,
        }}
      >
        the ghost desk
      </span>

      {/* Tagline */}
      <span
        style={{
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: "var(--text-11)",
          color: "var(--bone-dim)",
          opacity: 0,
          animation: `tagline-fade 300ms 1400ms cubic-bezier(0.16,1,0.3,1) forwards`,
        }}
      >
        the desk was left on.
      </span>
    </div>
  );
}
