// Ghost aside chip: void-inset well with 4px left blood tick,
// Instrument Serif italic text. Only renders when message is non-empty.

interface GhostAsideProps {
  message: string;
  ghostId: string;
}

export default function GhostAside({ message, ghostId }: GhostAsideProps) {
  if (!message) return null;

  return (
    <aside
      aria-label={`${ghostId} aside`}
      style={{
        background: "var(--void-inset)",
        borderLeft: "4px solid var(--blood)",
        borderRadius: "0 4px 4px 0",
        padding: "10px 14px",
      }}
    >
      <p
        style={{
          fontFamily: "Instrument Serif, serif",
          fontStyle: "italic",
          fontSize: "var(--text-16)",
          color: "var(--bone)",
          margin: 0,
          lineHeight: 1.5,
        }}
      >
        {message}
      </p>
    </aside>
  );
}
