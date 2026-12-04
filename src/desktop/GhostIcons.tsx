// Classic 90s pixel-art colorful desktop icons with crisp black outlines & drop shadows.

import React from "react";

export type DeskIconId = "rite" | "drafty" | "smudge" | "screech" | "jobs" | "manual";

interface GhostIconProps {
  id: DeskIconId | string;
  size?: number;
  className?: string;
}

export function GhostIcon({ id, size = 32, className }: GhostIconProps) {
  const common: React.SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    shapeRendering: "crispEdges",
    "aria-hidden": true,
    focusable: false,
    className,
    style: {
      filter: "drop-shadow(1px 2px 0px rgba(0, 0, 0, 0.45))",
      flexShrink: 0,
    },
  };

  switch (id) {
    // The Rite: classic golden lantern & glowing flame above a crisp white card
    case "rite":
      return (
        <svg {...common}>
          <rect x="4" y="18" width="16" height="4" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
          <rect x="6" y="19" width="12" height="1" fill="#000080" />
          <path d="M9 5V3H15V5" stroke="#000000" strokeWidth="1.6" />
          <rect x="7" y="5" width="10" height="2" fill="#808080" stroke="#000000" strokeWidth="1" />
          <rect x="7" y="7" width="10" height="10" fill="#DFDFDF" stroke="#000000" strokeWidth="1.2" />
          <rect x="9" y="9" width="6" height="6" fill="#000080" />
          <rect x="11" y="10" width="2" height="2" fill="#FFDD44" />
          <rect x="10" y="12" width="4" height="3" fill="#FF6600" />
        </svg>
      );

    // Drafty: classic white notepad page + metallic blue/silver paperclip
    case "drafty":
      return (
        <svg {...common}>
          <rect x="4" y="3" width="14" height="18" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
          <rect x="4" y="3" width="14" height="3" fill="#000080" />
          <rect x="6" y="8" width="8" height="1.2" fill="#808080" />
          <rect x="6" y="11" width="9" height="1.2" fill="#808080" />
          <rect x="6" y="14" width="6" height="1.2" fill="#808080" />
          {/* Paperclip */}
          <path d="M13 6H19V18H12V9H17V16" stroke="#000000" strokeWidth="2.4" />
          <path d="M13 6H19V18H12V9H17V16" stroke="#C0C0C0" strokeWidth="1.2" />
          <rect x="14" y="11" width="1.5" height="1.5" fill="#000080" />
          <rect x="16.5" y="11" width="1.5" height="1.5" fill="#000080" />
        </svg>
      );

    // Smudge: classic pixel paint tin with bright primary splashes
    case "smudge":
      return (
        <svg {...common}>
          <rect x="5" y="8" width="14" height="13" fill="#C0C0C0" stroke="#000000" strokeWidth="1.2" />
          <rect x="6" y="9" width="3" height="11" fill="#FFFFFF" />
          <rect x="4" y="5" width="16" height="3" fill="#DFDFDF" stroke="#000000" strokeWidth="1.2" />
          {/* Paint drip */}
          <rect x="7" y="8" width="11" height="2" fill="#0055CC" />
          <rect x="14" y="10" width="3" height="4" fill="#CC2222" />
          <rect x="15" y="14" width="2" height="3" fill="#FFCC00" />
          <rect x="9" y="13" width="3" height="3" fill="#008080" />
        </svg>
      );

    // Screech: classic stamped mail envelope + green status LEDs
    case "screech":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="13" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
          <path d="M3 6L12 12.5L21 6" stroke="#000000" strokeWidth="1.2" fill="#DFDFDF" />
          <rect x="15" y="7" width="4" height="4" fill="#CC2222" />
          {/* Classic modem indicator lights */}
          <rect x="5" y="19" width="14" height="3" fill="#808080" stroke="#000000" strokeWidth="1" />
          <rect x="7" y="20" width="2" height="1" fill="#00DD00" />
          <rect x="10" y="20" width="2" height="1" fill="#00DD00" />
          <rect x="13" y="20" width="2" height="1" fill="#FFCC00" />
        </svg>
      );

    // Jobs: iconic classic yellow folder (just like Image 1)
    case "jobs":
      return (
        <svg {...common}>
          <path d="M2 5H9L11 7H21V19H2V5Z" fill="#E6C85C" stroke="#000000" strokeWidth="1.2" />
          <rect x="2" y="8" width="19" height="11" fill="#F5DE7A" stroke="#000000" strokeWidth="1.2" />
          <rect x="3" y="9" width="17" height="1" fill="#FFF4B8" />
          <rect x="3" y="17" width="17" height="1" fill="#C4A63B" />
        </svg>
      );

    // The Manual: classic white Text Document with folded corner (just like Image 1)
    case "manual":
      return (
        <svg {...common}>
          <path d="M4 2H15L20 7V21H4V2Z" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
          <path d="M15 2V7H20" stroke="#000000" strokeWidth="1.2" fill="#C0C0C0" />
          <rect x="7" y="9" width="10" height="1.5" fill="#808080" />
          <rect x="7" y="12" width="10" height="1.5" fill="#808080" />
          <rect x="7" y="15" width="7" height="1.5" fill="#808080" />
          <rect x="7" y="18" width="9" height="1.5" fill="#000080" />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" fill="#C0C0C0" stroke="#000000" strokeWidth="1.2" />
          <rect x="9" y="9" width="6" height="6" fill="#000080" />
        </svg>
      );
  }
}
