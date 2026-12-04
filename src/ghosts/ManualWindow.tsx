// The Manual — in-app readme window (Task 12).
// Plain text, no haunted lore, just how-to.

export default function ManualWindow() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        height: "100%",
        overflowY: "auto",
        fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
        fontSize: "var(--text-14)",
        color: "var(--bone)",
        lineHeight: 1.7,
      }}
    >
      <h1
        style={{
          fontFamily: "Instrument Serif, serif",
          fontWeight: 400,
          fontSize: "var(--text-28)",
          color: "var(--bone)",
          margin: 0,
        }}
      >
        The Manual
      </h1>

      <Section heading="what the desk does">
        <p>
          The Ghost Desk is a haunted desktop for freelance admin. Four original ghosts take specific jobs off your plate.
        </p>
        <ul>
          <li><strong>The Rite</strong> — paste a messy client brief and get a step-by-step project plan.</li>
          <li><strong>Drafty</strong> — turn that plan into a proposal or client email.</li>
          <li><strong>Smudge</strong> — get a palette, type pairing, and four composition frames for the job.</li>
          <li><strong>Screech</strong> — log unpaid invoices and draft a follow-up for each one.</li>
        </ul>
      </Section>

      <Section heading="what never gets sent">
        <p>
          Nothing leaves the desk automatically. Screech drafts follow-up emails — you copy the text and send it yourself from your own mail client. The desk does not have access to your inbox.
        </p>
        <p>
          Drafty drafts proposals and emails in the same way. Copy or export, then send.
        </p>
      </Section>

      <Section heading="jobs">
        <p>
          Open the Jobs window to create a new job, switch between jobs, or delete an old one. All ghosts share the active job. If you switch jobs, the ghosts update to match.
        </p>
        <p>
          Jobs are saved in your browser. If you clear your browser storage, your jobs will be gone. There is no account or server backup.
        </p>
      </Section>

      <Section heading="the demo job">
        <p>
          If you chose "load the demo job" during setup, there is a seeded job called "Brand Launch Film" with a sample brief and an unpaid invoice. It is safe to edit or delete.
        </p>
      </Section>

      <Section heading="how to mute">
        <p>
          Sound is off by default. If you turned it on, use the tray toggle in the taskbar to mute it.
        </p>
      </Section>

      <Section heading="keyboard shortcuts">
        <table
          style={{
            borderCollapse: "collapse",
            width: "100%",
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: "var(--text-11)",
          }}
        >
          <thead>
            <tr>
              <th style={thStyle}>key</th>
              <th style={thStyle}>action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={tdStyle}>Tab / Shift+Tab</td>
              <td style={tdStyle}>move between controls</td>
            </tr>
            <tr>
              <td style={tdStyle}>Enter / Space</td>
              <td style={tdStyle}>open a desktop icon</td>
            </tr>
            <tr>
              <td style={tdStyle}>Esc</td>
              <td style={tdStyle}>close the focused window</td>
            </tr>
            <tr>
              <td style={tdStyle}>Double-click title bar</td>
              <td style={tdStyle}>maximize / restore window</td>
            </tr>
          </tbody>
        </table>
      </Section>

      <Section heading="accessibility">
        <p>
          All primary actions are available without a mouse. If you have set your system to prefer reduced motion, animations and flicker are disabled.
        </p>
        <p>
          Invoice status is always shown as a word (late, due, paid) — not colour alone.
        </p>
      </Section>

      <Section heading="open source">
        <p>
          The Ghost Desk is MIT-licensed. Source code is on GitHub. The {"`"}/.kiro{"`"} directory is committed — you can read the full spec, steering, and hooks.
        </p>
      </Section>
    </div>
  );
}

function Section({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h2
        style={{
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: "var(--text-11)",
          color: "var(--bone-dim)",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          margin: 0,
          paddingBottom: 6,
          borderBottom: "1px solid var(--void-inset)",
        }}
      >
        {heading}
      </h2>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          color: "var(--bone)",
          fontSize: "var(--text-14)",
          lineHeight: 1.7,
        }}
      >
        {children}
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: "left",
  padding: "4px 8px",
  color: "var(--bone-dim)",
  borderBottom: "1px solid var(--ash)",
  fontWeight: 400,
};

const tdStyle: React.CSSProperties = {
  padding: "4px 8px",
  color: "var(--bone)",
  borderBottom: "1px solid var(--void-inset)",
};
