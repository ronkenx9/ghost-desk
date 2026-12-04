// App shell: boot → onboarding → desk.
// All four MVP ghost windows are wired here.

import { useCallback, useEffect, useState } from "react";
import { useWindowManager } from "@/desktop/WindowManager";
import { useReducedMotion } from "@/lib/motion";
import Desktop from "@/desktop/Desktop";
import Window from "@/desktop/Window";
import SeanceAnnouncer from "@/desktop/SeanceAnnouncer";
import BootSequence from "@/onboarding/BootSequence";
import Onboarding from "@/onboarding/Onboarding";
import { useOnboarding } from "@/onboarding/useOnboarding";
import JobsWindow from "@/jobs/JobsWindow";
import RiteWindow from "@/ghosts/RiteWindow";
import DraftyWindow from "@/ghosts/DraftyWindow";
import SmudgeWindow from "@/ghosts/SmudgeWindow";
import ScreechWindow from "@/ghosts/ScreechWindow";
import ManualWindow from "@/ghosts/ManualWindow";

// Séance announcer message state — lifted here so any ghost can update it.
export default function App() {
  const windowManager = useWindowManager();
  const reducedMotion = useReducedMotion();
  const { showBoot, showOnboarding, practiceName, skipBoot, completeOnboarding } =
    useOnboarding();
  const [announceMsg, setAnnounceMsg] = useState("");

  // Esc closes the topmost active window (if not destructive)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        const active = windowManager.windows.find((w) => w.isActive && !w.minimized);
        if (active) windowManager.closeWindow(active.id);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [windowManager]);

  // Helper: open or focus a named window
  const openGhostWindow = useCallback(
    (id: string) => {
      const existing = windowManager.windows.find((w) => w.id === id);
      if (existing) {
        windowManager.focusWindow(id);
      } else {
        windowManager.openWindow(id, WINDOW_DEFS[id]?.title ?? id, WINDOW_DEFS[id]?.opts);
      }
    },
    [windowManager]
  );

  // Helper: announce séance start/end for screen readers
  const announce = useCallback((msg: string) => {
    setAnnounceMsg(msg);
    setTimeout(() => setAnnounceMsg(""), 100);
  }, []);

  if (showBoot) return <BootSequence onSkip={skipBoot} />;
  if (showOnboarding) return <Onboarding onComplete={completeOnboarding} />;

  return (
    <>
      <SeanceAnnouncer message={announceMsg} />
      <Desktop windowManager={windowManager} practiceName={practiceName}>
        {windowManager.windows.map((win) => (
          <Window
            key={win.id}
            state={win}
            reducedMotion={reducedMotion}
            onFocus={() => windowManager.focusWindow(win.id)}
            onClose={() => windowManager.closeWindow(win.id)}
            onMinimize={() => windowManager.minimizeWindow(win.id)}
            onMaximize={() => {
              if (win.maximized) windowManager.restoreWindow(win.id);
              else windowManager.maximizeWindow(win.id);
            }}
            onMove={(x, y) => windowManager.moveWindow(win.id, x, y)}
          >
            <WindowContent
              id={win.id}
              openGhostWindow={openGhostWindow}
              announce={announce}
            />
          </Window>
        ))}
      </Desktop>
    </>
  );
}

// ── Window content router ─────────────────────────────────────────────────────

interface WindowContentProps {
  id: string;
  openGhostWindow: (id: string) => void;
  announce: (msg: string) => void;
}

function WindowContent({ id, openGhostWindow, announce: _announce }: WindowContentProps) {
  switch (id) {
    case "rite":
      return (
        <RiteWindow
          onSendToDrafty={() => openGhostWindow("drafty")}
          onOpenJobs={() => openGhostWindow("jobs")}
        />
      );
    case "drafty":
      return (
        <DraftyWindow
          onOpenJobs={() => openGhostWindow("jobs")}
        />
      );
    case "smudge":
      return <SmudgeWindow />;
    case "screech":
      return <ScreechWindow />;
    case "jobs":
      return <JobsWindow />;
    case "manual":
      return <ManualWindow />;
    default:
      return (
        <div
          style={{
            fontFamily: "Instrument Serif, serif",
            fontSize: "var(--text-18)",
            color: "var(--bone-dim)",
          }}
        >
          {id}
        </div>
      );
  }
}

// ── Window definitions ────────────────────────────────────────────────────────

const WINDOW_DEFS: Record<
  string,
  { title: string; opts?: { ghostMark?: string; width?: number; height?: number } }
> = {
  rite: {
    title: "The Rite — Brief Analysis",
    opts: { ghostMark: "🕯️", width: 720, height: 560 },
  },
  drafty: {
    title: "Drafty — Proposals & Email",
    opts: { ghostMark: "📎", width: 800, height: 600 },
  },
  smudge: {
    title: "Smudge — Moodboard",
    opts: { ghostMark: "🎨", width: 640, height: 560 },
  },
  screech: {
    title: "Screech — Invoice Follow-up",
    opts: { ghostMark: "📡", width: 640, height: 480 },
  },
  jobs: {
    title: "Jobs",
    opts: { width: 480, height: 400 },
  },
  manual: {
    title: "The Manual",
    opts: { width: 560, height: 500 },
  },
};
