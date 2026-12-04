import { useState, useCallback } from "react";
import { useWindowSize } from "@/lib/useWindowSize";
import type { useWindowManager } from "./WindowManager";
import Wallpaper from "./Wallpaper";
import Taskbar, { type DeskMenuEntry } from "./Taskbar";
import DesktopIcon from "./DesktopIcon";
import { GhostIcon } from "./GhostIcons";

interface DesktopProps {
  children?: React.ReactNode;
  windowManager: ReturnType<typeof useWindowManager>;
  practiceName?: string;
}

interface DesktopIconData {
  id: string;
  label: string;
  subtitle: string;
  windowId: string;
  windowTitle: string;
  width?: number;
  height?: number;
}

const DESKTOP_ICONS: DesktopIconData[] = [
  {
    id: "icon-rite",
    label: "The Rite",
    subtitle: "brief → production plan",
    windowId: "rite",
    windowTitle: "The Rite — Brief Analysis",
    width: 720,
    height: 560,
  },
  {
    id: "icon-drafty",
    label: "Drafty",
    subtitle: "proposals & client email",
    windowId: "drafty",
    windowTitle: "Drafty — Proposals & Email",
    width: 800,
    height: 600,
  },
  {
    id: "icon-smudge",
    label: "Smudge",
    subtitle: "palette & four frames",
    windowId: "smudge",
    windowTitle: "Smudge — Moodboard",
    width: 640,
    height: 560,
  },
  {
    id: "icon-screech",
    label: "Screech",
    subtitle: "invoice follow-up drafts",
    windowId: "screech",
    windowTitle: "Screech — Invoice Follow-up",
    width: 640,
    height: 480,
  },
  {
    id: "icon-jobs",
    label: "Jobs",
    subtitle: "active & saved briefs",
    windowId: "jobs",
    windowTitle: "Jobs",
    width: 480,
    height: 400,
  },
  {
    id: "icon-manual",
    label: "The Manual",
    subtitle: "desk guide & shortcuts",
    windowId: "manual",
    windowTitle: "The Manual",
    width: 560,
    height: 500,
  },
];

const MENU_ENTRIES: DeskMenuEntry[] = DESKTOP_ICONS.map((item) => ({
  windowId: item.windowId,
  label: item.label,
  subtitle: item.subtitle,
}));

export default function Desktop({ children, windowManager, practiceName }: DesktopProps) {
  const { width } = useWindowSize();
  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);

  const handleIconOpen = useCallback(
    (iconData: DesktopIconData) => {
      const isOpen = windowManager.windows.some((w) => w.id === iconData.windowId);
      if (isOpen) {
        windowManager.focusWindow(iconData.windowId);
      } else {
        windowManager.openWindow(iconData.windowId, iconData.windowTitle, {
          width: iconData.width,
          height: iconData.height,
        });
      }
      setSelectedIconId(null);
    },
    [windowManager]
  );

  const handleLaunchById = useCallback(
    (windowId: string) => {
      const found = DESKTOP_ICONS.find((i) => i.windowId === windowId);
      if (found) handleIconOpen(found);
    },
    [handleIconOpen]
  );

  const handleCloseAll = useCallback(() => {
    windowManager.windows.forEach((w) => windowManager.closeWindow(w.id));
  }, [windowManager]);

  const handleTaskbarClick = useCallback(
    (windowId: string) => {
      const win = windowManager.windows.find((w) => w.id === windowId);
      if (!win) return;
      if (win.minimized) {
        windowManager.focusWindow(windowId);
      } else if (win.isActive) {
        windowManager.minimizeWindow(windowId);
      } else {
        windowManager.focusWindow(windowId);
      }
    },
    [windowManager]
  );

  const emptyDeskWelcome =
    windowManager.windows.length === 0 ? (
      <div
        className="desk-bevel-out"
        style={{
          position: "fixed",
          right: 20,
          bottom: "calc(var(--taskbar-height) + 18px)",
          width: 310,
          background: "#c0c0c0",
          padding: 3,
          zIndex: 2,
          pointerEvents: "auto",
          boxShadow: "3px 3px 0 rgba(0,0,0,0.35)",
        }}
      >
        <div
          style={{
            background: "linear-gradient(90deg, #000080 0%, #1084d0 100%)",
            color: "#ffffff",
            fontSize: "12px",
            fontWeight: 700,
            padding: "3px 8px",
            marginBottom: 8,
          }}
        >
          System Message
        </div>
        <div style={{ padding: "4px 10px 10px" }}>
          <p
            style={{
              fontFamily: "Instrument Serif, serif",
              fontStyle: "italic",
              fontSize: "17px",
              color: "#000000",
              marginBottom: 6,
            }}
          >
            “when you are ready, bring me a brief.”
          </p>
          <span
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "11px",
              color: "#404040",
            }}
          >
            Double-click The Rite or click Desk to begin.
          </span>
        </div>
      </div>
    ) : null;

  // ══════ Full Desktop layout (≥ 1280px) ══════
  if (width >= 1280) {
    return (
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) setSelectedIconId(null);
        }}
        style={{
          position: "fixed",
          inset: 0,
          overflow: "hidden",
        }}
      >
        <Wallpaper />

        {/* Desktop icons — left column */}
        <div
          style={{
            position: "absolute",
            left: 16,
            top: 16,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            zIndex: 1,
          }}
        >
          {DESKTOP_ICONS.map((iconData) => (
            <DesktopIcon
              key={iconData.id}
              id={iconData.id}
              iconId={iconData.windowId}
              label={iconData.label}
              selected={selectedIconId === iconData.id}
              onSelect={() => setSelectedIconId(iconData.id)}
              onOpen={() => handleIconOpen(iconData)}
            />
          ))}
        </div>

        {emptyDeskWelcome}

        {/* Windows */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          <div style={{ pointerEvents: "auto" }}>{children}</div>
        </div>

        {/* Taskbar */}
        <Taskbar
          windows={windowManager.windows}
          activeWindowId={windowManager.activeWindowId}
          onWindowClick={handleTaskbarClick}
          onLaunchWindow={handleLaunchById}
          onCloseAll={handleCloseAll}
          menuEntries={MENU_ENTRIES}
          practiceName={practiceName}
        />
      </div>
    );
  }

  // ══════ Mid layout (768–1279px) ══════
  if (width >= 768) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          overflow: "hidden",
        }}
      >
        <Wallpaper />

        {/* Icons in a classic vertical left column */}
        <div
          style={{
            position: "absolute",
            left: 16,
            top: 16,
            display: "flex",
            flexDirection: "column",
            flexWrap: "wrap",
            maxHeight: "calc(100vh - var(--taskbar-height) - 32px)",
            gap: 8,
            zIndex: 1,
          }}
        >
          {DESKTOP_ICONS.map((iconData) => (
            <DesktopIcon
              key={iconData.id}
              id={iconData.id}
              iconId={iconData.windowId}
              label={iconData.label}
              selected={selectedIconId === iconData.id}
              onSelect={() => setSelectedIconId(iconData.id)}
              onOpen={() => handleIconOpen(iconData)}
            />
          ))}
        </div>

        {emptyDeskWelcome}

        {/* Single active window fills above taskbar */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            right: 0,
            bottom: "var(--taskbar-height)",
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          <div style={{ pointerEvents: "auto" }}>{children}</div>
        </div>

        <Taskbar
          windows={windowManager.windows}
          activeWindowId={windowManager.activeWindowId}
          onWindowClick={handleTaskbarClick}
          onLaunchWindow={handleLaunchById}
          onCloseAll={handleCloseAll}
          menuEntries={MENU_ENTRIES}
          practiceName={practiceName}
        />
      </div>
    );
  }

  // ══════ Small fallback (< 768px) ══════
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        background: "var(--void)",
      }}
    >
      {/* Top bar */}
      <div
        role="banner"
        style={{
          height: 48,
          background: "var(--void-raised)",
          borderBottom: "1px solid var(--ash)",
          display: "flex",
          alignItems: "center",
          paddingLeft: 12,
          paddingRight: 12,
          gap: 12,
          flexShrink: 0,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="var(--blood-dry)" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="1.5" fill="var(--blood)" />
        </svg>

        <div
          style={{
            flex: 1,
            display: "flex",
            gap: 4,
            overflow: "auto",
          }}
        >
          {DESKTOP_ICONS.map((iconData) => (
            <button
              key={iconData.id}
              type="button"
              onClick={() => handleIconOpen(iconData)}
              className={
                windowManager.activeWindowId === iconData.windowId
                  ? "desk-bevel-in"
                  : "desk-bevel-out"
              }
              style={{
                height: 32,
                paddingLeft: 10,
                paddingRight: 10,
                background:
                  windowManager.activeWindowId === iconData.windowId
                    ? "rgba(196, 30, 58, 0.25)"
                    : "#1A1012",
                borderRadius: 2,
                color: "var(--bone)",
                fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                fontSize: "var(--text-13)",
                display: "flex",
                alignItems: "center",
                gap: 6,
                whiteSpace: "nowrap",
              }}
            >
              <GhostIcon id={iconData.windowId} size={14} />
              <span>{iconData.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Banner notice */}
      <div
        role="status"
        style={{
          padding: 8,
          background: "rgba(240, 168, 75, 0.1)",
          borderBottom: "1px solid var(--amber)",
          color: "var(--bone-dim)",
          fontSize: "var(--text-11)",
          textAlign: "center",
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
        }}
      >
        the desk is built for a larger screen.
      </div>

      {/* One pane at a time */}
      <div
        style={{
          flex: 1,
          overflow: "auto",
          position: "relative",
        }}
      >
        {children}
      </div>
    </div>
  );
}
