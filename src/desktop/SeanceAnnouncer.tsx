interface SeanceAnnouncerProps {
  message: string;
}

const srOnlyStyle: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0,0,0,0)",
  whiteSpace: "nowrap",
  border: 0,
};

export default function SeanceAnnouncer({ message }: SeanceAnnouncerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      style={srOnlyStyle}
    >
      {message}
    </div>
  );
}
