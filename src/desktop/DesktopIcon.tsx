import { useCallback } from "react";
import { GhostIcon } from "./GhostIcons";

interface DesktopIconProps {
  id: string;
  iconId: string;
  label: string;
  onOpen: () => void;
  selected: boolean;
  onSelect: () => void;
}

export default function DesktopIcon({
  id,
  iconId,
  label,
  onOpen,
  selected,
  onSelect,
}: DesktopIconProps) {
  const handleClick = useCallback(() => {
    onSelect();
  }, [onSelect]);

  const handleDoubleClick = useCallback(() => {
    onOpen();
  }, [onOpen]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onOpen();
      }
    },
    [onOpen]
  );

  return (
    <div
      id={id}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onKeyDown={handleKeyDown}
      style={{
        width: 86,
        height: 82,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        padding: 4,
        userSelect: "none",
        background: selected ? "rgba(0, 0, 128, 0.32)" : "transparent",
        outline: selected ? "1px dotted #ffffff" : "none",
        outlineOffset: selected ? "-2px" : "0",
      }}
      onFocus={(e) => {
        if (!selected) {
          e.currentTarget.style.outline = "1px dotted #ffffff";
          e.currentTarget.style.outlineOffset = "-2px";
        }
      }}
      onBlur={(e) => {
        if (!selected) {
          e.currentTarget.style.outline = "none";
        }
      }}
    >
      <div
        aria-hidden="true"
        style={{
          width: 40,
          height: 40,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <GhostIcon id={iconId} size={38} />
      </div>

      <span
        style={{
          fontFamily: "IBM Plex Sans, Tahoma, sans-serif",
          fontSize: "12px",
          fontWeight: 600,
          color: "#ffffff",
          background: selected ? "#000080" : "transparent",
          padding: "1px 4px",
          textShadow: selected
            ? "none"
            : "0 1px 2px rgba(0, 0, 0, 0.95), 1px 1px 0 rgba(0, 0, 0, 0.85)",
          textAlign: "center",
          lineHeight: 1.25,
          maxWidth: 82,
          overflow: "hidden",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
        }}
      >
        {label}
      </span>
    </div>
  );
}
