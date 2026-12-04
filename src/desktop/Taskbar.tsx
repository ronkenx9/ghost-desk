import { useState, useEffect, useRef } from "react";
import type { WindowState } from "./WindowManager";
import { GhostIcon } from "./GhostIcons";

export interface DeskMenuEntry {
  windowId: string;
  label: string;
  subtitle: string;
}

interface TaskbarProps {
  windows: WindowState[];
  activeWindowId: string | null;
  onWindowClick: (id: string) => void;
  onLaunchWindow?: (windowId: string) => void;
  onCloseAll?: () => void;
  menuEntries?: DeskMenuEntry[];
  practiceName?: string;
}

function SealMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {/* Original pixel desk-seal emblem */}
      <rect x="2" y="2" width="9" height="9" fill="#CC2222" stroke="#000000" strokeWidth="1.2" />
      <rect x="13" y="2" width="9" height="9" fill="#228833" stroke="#000000" strokeWidth="1.2" />
      <rect x="2" y="13" width="9" height="9" fill="#0055CC" stroke="#000000" strokeWidth="1.2" />
      <rect x="13" y="13" width="9" height="9" fill="#E6B800" stroke="#000000" strokeWidth="1.2" />
      <rect x="9" y="9" width="6" height="6" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
    </svg>
  );
}

function Clock() {
  const [time, setTime] = useState(() => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  });

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    function update() {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }));
    }
    const msUntilNextMinute = (60 - new Date().getSeconds()) * 1000;
    const initial = setTimeout(() => {
      update();
      interval = setInterval(update, 60_000);
    }, msUntilNextMinute);

    return () => {
      clearTimeout(initial);
      if (interval) clearInterval(interval);
    };
  }, []);

  return (
    <time
      dateTime={time}
      style={{
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: "12px",
        fontWeight: 500,
        color: "#000000",
        letterSpacing: "0.04em",
        userSelect: "none",
      }}
      aria-label={`Current time: ${time}`}
    >
      {time}
    </time>
  );
}

export default function Taskbar({
  windows,
  activeWindowId,
  onWindowClick,
  onLaunchWindow,
  onCloseAll,
  menuEntries = [],
  practiceName,
}: TaskbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handlePointerDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <div
      ref={menuRef}
      role="toolbar"
      aria-label="Taskbar"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        height: "var(--taskbar-height)",
        background: "#c0c0c0",
        borderTop: "2px solid #ffffff",
        boxShadow: "inset 0 1px 0 #dfdfdf",
        display: "flex",
        alignItems: "center",
        paddingLeft: 4,
        paddingRight: 6,
        gap: 6,
        zIndex: 9999,
      }}
    >
      {/* Classic 90s vertical Start/Desk popup menu */}
      {menuOpen && (
        <div
          role="menu"
          aria-label="The Ghost Desk launcher"
          className="desk-bevel-out"
          style={{
            position: "fixed",
            left: 4,
            bottom: "calc(var(--taskbar-height) + 2px)",
            width: 248,
            background: "#c0c0c0",
            boxShadow: "3px 3px 0 rgba(0, 0, 0, 0.35)",
            display: "flex",
            padding: 2,
            zIndex: 10001,
          }}
        >
          {/* Classic vertical navy spine */}
          <div
            aria-hidden="true"
            style={{
              width: 24,
              background: "linear-gradient(180deg, #000080 0%, #1084d0 100%)",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              paddingBottom: 10,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
                fontFamily: "IBM Plex Sans, Tahoma, sans-serif",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#ffffff",
                userSelect: "none",
              }}
            >
              Ghost Desk 98
            </span>
          </div>

          {/* Menu list */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "2px 0" }}>
            {practiceName && (
              <div
                style={{
                  padding: "6px 10px",
                  borderBottom: "1px solid #808080",
                  boxShadow: "0 1px 0 #ffffff",
                  fontFamily: "IBM Plex Mono, monospace",
                  fontSize: "11px",
                  color: "#404040",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  marginBottom: 2,
                }}
              >
                {practiceName}
              </div>
            )}

            {menuEntries.map((entry) => (
              <button
                key={entry.windowId}
                type="button"
                role="menuitem"
                onClick={() => {
                  onLaunchWindow?.(entry.windowId);
                  setMenuOpen(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "6px 10px",
                  background: "transparent",
                  border: "none",
                  color: "#000000",
                  textAlign: "left",
                  width: "100%",
                  outline: "none",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#000080";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "#000000";
                }}
                onFocus={(e) => {
                  e.currentTarget.style.background = "#000080";
                  e.currentTarget.style.color = "#ffffff";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "#000000";
                }}
              >
                <GhostIcon id={entry.windowId} size={18} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: 600,
                      lineHeight: 1.2,
                    }}
                  >
                    {entry.label}
                  </span>
                </span>
                <span aria-hidden="true" style={{ fontSize: "10px" }}>
                  ▸
                </span>
              </button>
            ))}

            {windows.length > 0 && onCloseAll && (
              <>
                <div
                  aria-hidden="true"
                  style={{
                    height: 1,
                    background: "#808080",
                    boxShadow: "0 1px 0 #ffffff",
                    margin: "4px 6px",
                  }}
                />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCloseAll();
                    setMenuOpen(false);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "6px 10px",
                    background: "transparent",
                    border: "none",
                    color: "#000000",
                    fontSize: "13px",
                    fontWeight: 500,
                    width: "100%",
                    outline: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#000080";
                    e.currentTarget.style.color = "#ffffff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#000000";
                  }}
                >
                  <span>Close All Windows</span>
                  <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: "11px" }}>
                    ({windows.length})
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Left: Classic beveled Start / Desk button */}
      <button
        type="button"
        aria-label={practiceName ? `${practiceName} — The Ghost Desk menu` : "The Ghost Desk menu"}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        title={practiceName || "The Ghost Desk"}
        onClick={() => setMenuOpen((prev) => !prev)}
        className={menuOpen ? "desk-bevel-in" : "desk-bevel-out"}
        style={{
          height: 28,
          paddingLeft: 8,
          paddingRight: 10,
          background: "#c0c0c0",
          color: "#000000",
          fontFamily: "IBM Plex Sans, Tahoma, sans-serif",
          fontSize: "13px",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          gap: 6,
          flexShrink: 0,
          outline: "none",
        }}
      >
        <SealMark />
        <span>Desk</span>
      </button>

      {/* Recessed vertical divider */}
      <div
        aria-hidden="true"
        style={{
          width: 2,
          height: 22,
          borderLeft: "1px solid #808080",
          borderRight: "1px solid #ffffff",
          flexShrink: 0,
        }}
      />

      {/* Center: open window tiles */}
      <div
        role="list"
        aria-label="Open windows"
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 4,
          overflow: "hidden",
        }}
      >
        {windows.map((w) => {
          const isActive = w.id === activeWindowId;
          return (
            <button
              key={w.id}
              type="button"
              role="listitem"
              aria-label={`${w.minimized ? "Minimized: " : ""}${w.title}`}
              aria-pressed={isActive}
              onClick={() => onWindowClick(w.id)}
              className={isActive ? "desk-bevel-in" : "desk-bevel-out"}
              style={{
                height: 28,
                paddingLeft: 8,
                paddingRight: 10,
                background: isActive ? "#dfdfdf" : "#c0c0c0",
                color: "#000000",
                fontFamily: "IBM Plex Sans, Tahoma, sans-serif",
                fontSize: "12px",
                fontWeight: isActive ? 700 : 500,
                display: "flex",
                alignItems: "center",
                gap: 6,
                whiteSpace: "nowrap",
                maxWidth: 180,
                overflow: "hidden",
                textOverflow: "ellipsis",
                outline: "none",
                opacity: w.minimized ? 0.72 : 1,
              }}
            >
              <GhostIcon id={w.id} size={14} />
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {w.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right sunken classic system tray */}
      <div
        className="desk-bevel-in"
        style={{
          height: 28,
          paddingLeft: 10,
          paddingRight: 10,
          background: "#c0c0c0",
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexShrink: 0,
        }}
      >
        <span
          title="desk line ready"
          aria-label="desk line ready"
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "#00aa00",
            border: "1px solid #004400",
            display: "inline-block",
          }}
        />
        <Clock />
      </div>
    </div>
  );
}
