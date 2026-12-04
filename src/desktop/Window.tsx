import { useRef, useEffect, useCallback, useState } from "react";
import type { WindowState } from "./WindowManager";
import { GhostIcon } from "./GhostIcons";

interface WindowProps {
  state: WindowState;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onMove: (x: number, y: number) => void;
  children: React.ReactNode;
  reducedMotion: boolean;
}

export default function Window({
  state,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  onMove,
  children,
  reducedMotion,
}: WindowProps) {
  const { id, title, x, y, width, height, z, minimized, maximized, isActive } = state;

  const [mounted, setMounted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const prevMinimized = useRef(minimized);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const dragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  const handleTitleBarPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("[data-window-control]")) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragging.current = true;
      setIsDragging(true);
      dragOffset.current = {
        x: e.clientX - x,
        y: e.clientY - y,
      };
      onFocus();
    },
    [x, y, onFocus]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging.current) return;
      const newX = e.clientX - dragOffset.current.x;
      const newY = e.clientY - dragOffset.current.y;

      const minX = -(width - 40);
      const maxX = window.innerWidth - 40;
      const clampedX = Math.min(maxX, Math.max(minX, newX));
      const clampedY = Math.max(0, newY);

      onMove(clampedX, clampedY);
    },
    [onMove, width]
  );

  const handlePointerUp = useCallback(() => {
    dragging.current = false;
    setIsDragging(false);
  }, []);

  const handleTitleBarDoubleClick = useCallback(() => {
    onMaximize();
  }, [onMaximize]);

  const handleWindowMouseDown = useCallback(() => {
    if (!isActive) onFocus();
  }, [isActive, onFocus]);

  useEffect(() => {
    prevMinimized.current = minimized;
  }, [minimized]);

  if (minimized) return null;

  const positionStyle: React.CSSProperties = maximized
    ? {
        position: "fixed",
        left: 0,
        top: 0,
        width: "100vw",
        height: `calc(100vh - var(--taskbar-height))`,
        zIndex: z,
      }
    : {
        position: "fixed",
        left: x,
        top: y,
        width,
        height,
        zIndex: z,
      };

  const openTransition = reducedMotion
    ? "opacity 120ms ease"
    : "opacity 180ms cubic-bezier(0.16, 1, 0.3, 1), transform 180ms cubic-bezier(0.16, 1, 0.3, 1)";

  const animStyle: React.CSSProperties = {
    opacity: mounted ? 1 : 0,
    transform: mounted || reducedMotion ? "scale(1)" : "scale(0.96)",
    transition: openTransition,
  };

  const shadowStyle: React.CSSProperties = {
    boxShadow: isDragging
      ? "4px 6px 0 rgba(0, 0, 0, 0.35), 0 12px 24px rgba(0, 0, 0, 0.3)"
      : isActive
        ? "3px 3px 0 rgba(0, 0, 0, 0.35), 0 8px 20px rgba(0, 0, 0, 0.25)"
        : "2px 2px 0 rgba(0, 0, 0, 0.25)",
  };

  return (
    <div
      role="region"
      aria-label={title}
      data-window-id={id}
      className="desk-bevel-out"
      style={{
        ...positionStyle,
        ...animStyle,
        ...shadowStyle,
        background: "#c0c0c0",
        borderRadius: 0,
        padding: 3,
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
      onMouseDown={handleWindowMouseDown}
    >
      {/* Classic 90s royal-navy / slate-gray title bar */}
      <div
        style={{
          height: "var(--title-bar-height)",
          background: isActive
            ? "linear-gradient(90deg, #000080 0%, #1084d0 100%)"
            : "linear-gradient(90deg, #808080 0%, #a6a6a6 100%)",
          display: "flex",
          alignItems: "center",
          paddingLeft: 6,
          paddingRight: 4,
          gap: 6,
          cursor: isDragging ? "grabbing" : "grab",
          userSelect: "none",
          flexShrink: 0,
        }}
        onPointerDown={handleTitleBarPointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={handleTitleBarDoubleClick}
      >
        <GhostIcon id={id} size={16} />

        {/* Title */}
        <span
          style={{
            flex: 1,
            fontSize: "var(--text-13)",
            fontFamily: "IBM Plex Sans, Tahoma, sans-serif",
            fontWeight: 700,
            color: isActive ? "#ffffff" : "#dfdfdf",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </span>

        {/* Classic beveled square caption buttons */}
        <div data-window-control style={{ display: "flex", gap: 2 }}>
          <button
            type="button"
            aria-label={`Minimize ${title}`}
            title="Minimize"
            onClick={onMinimize}
            className="desk-caption-btn"
            style={{ fontSize: "12px", lineHeight: 1 }}
          >
            _
          </button>

          <button
            type="button"
            aria-label={`Maximize ${title}`}
            title="Maximize"
            onClick={onMaximize}
            className="desk-caption-btn"
            style={{ fontSize: "11px", lineHeight: 1 }}
          >
            □
          </button>

          <button
            type="button"
            aria-label={`Close ${title}`}
            title="Close"
            onClick={onClose}
            className="desk-caption-btn"
            style={{ fontSize: "11px", lineHeight: 1 }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Classic recessed window content area */}
      <div
        className="desk-bevel-in"
        style={{
          flex: 1,
          background: "#d4d0c8",
          color: "#000000",
          padding: "var(--window-padding)",
          overflow: "auto",
          position: "relative",
        }}
      >
        {children}
      </div>
    </div>
  );
}
