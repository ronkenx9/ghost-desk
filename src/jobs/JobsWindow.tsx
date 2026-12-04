// Jobs window: list, create, delete, set active.

import { useState, useRef, useEffect } from "react";
import { useJobStore, selectActiveJob } from "@/jobs/jobStore";
import type { Job } from "@shared/types";

function relativeDate(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = now - then;
  const mins = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);

  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
}

const inputStyle: React.CSSProperties = {
  background: "var(--void-inset)",
  border: "1px solid var(--ash)",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-14)",
  padding: "6px 10px",
  outline: "none",
  boxSizing: "border-box",
};

const primaryBtnStyle: React.CSSProperties = {
  background: "var(--blood)",
  border: "none",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-13)",
  padding: "6px 12px",
  cursor: "pointer",
  flexShrink: 0,
  transition: "background 120ms",
  height: 32,
};

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M2 3.5h10M5.5 3.5V2.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v1M3 3.5l.6 7.4A.5.5 0 0 0 4.1 11.5h5.8a.5.5 0 0 0 .5-.6L11 3.5"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M7 1.5l1.5 3 3.3.5-2.4 2.3.6 3.2L7 9l-3 1.5.6-3.2L2.2 5l3.3-.5z"
        stroke={filled ? "var(--blood)" : "var(--ash)"}
        strokeWidth="1"
        fill={filled ? "var(--blood)" : "none"}
      />
    </svg>
  );
}

interface ConfirmDeleteProps {
  jobTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmDelete({ jobTitle, onConfirm, onCancel }: ConfirmDeleteProps) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmRef.current?.focus();
  }, []);

  return (
    <div
      style={{
        background: "var(--void-inset)",
        border: "1px solid var(--blood-dry)",
        borderLeft: "4px solid var(--blood)",
        borderRadius: "0 4px 4px 0",
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <p
        style={{
          fontFamily: "Instrument Serif, serif",
          fontStyle: "italic",
          fontSize: "var(--text-14)",
          color: "var(--bone)",
          margin: 0,
          lineHeight: 1.4,
        }}
      >
        this will remove "{jobTitle}" and all its ghosts' work. proceed?
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          ref={confirmRef}
          type="button"
          onClick={onConfirm}
          style={{
            ...primaryBtnStyle,
            background: "var(--blood)",
            fontSize: "var(--text-13)",
            padding: "4px 10px",
            height: 28,
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood)"; }}
        >
          remove
        </button>
        <button
          type="button"
          onClick={onCancel}
          style={{
            background: "transparent",
            border: "1px solid var(--ash)",
            borderRadius: 2,
            color: "var(--bone-dim)",
            fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
            fontSize: "var(--text-13)",
            padding: "4px 10px",
            cursor: "pointer",
            height: 28,
          }}
        >
          cancel
        </button>
      </div>
    </div>
  );
}

interface JobRowProps {
  job: Job;
  isActive: boolean;
  onSetActive: () => void;
  onDelete: () => void;
}

function JobRow({ job, isActive, onSetActive, onDelete }: JobRowProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleDeleteClick() {
    setConfirmOpen(true);
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 12px",
          background: isActive ? "rgba(196, 30, 58, 0.06)" : "transparent",
          borderLeft: isActive ? "3px solid var(--blood-dry)" : "3px solid transparent",
          borderRadius: "0 2px 2px 0",
        }}
      >
        {/* Star / active button */}
        <button
          type="button"
          aria-label={isActive ? `${job.title} is the active job` : `Set ${job.title} as active job`}
          aria-pressed={isActive}
          onClick={onSetActive}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: 4,
            color: isActive ? "var(--blood)" : "var(--ash)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 24,
            width: 24,
            flexShrink: 0,
            outline: "none",
            borderRadius: 2,
          }}
          onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.outline = "2px solid var(--focus)"; }}
          onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.outline = "none"; }}
        >
          <StarIcon filled={isActive} />
        </button>

        {/* Job info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
              fontSize: "var(--text-14)",
              color: "var(--bone)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {job.title}
          </div>
          <div
            style={{
              fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
              fontSize: "var(--text-11)",
              color: "var(--bone-dim)",
              display: "flex",
              gap: 8,
              marginTop: 2,
            }}
          >
            {job.clientName && (
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: "60%",
                }}
              >
                {job.clientName}
              </span>
            )}
            <span
              style={{ fontFamily: "IBM Plex Mono, monospace", flexShrink: 0 }}
            >
              {relativeDate(job.updatedAt)}
            </span>
          </div>
        </div>

        {/* Delete button */}
        <button
          type="button"
          aria-label={`Delete job: ${job.title}`}
          onClick={handleDeleteClick}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: 4,
            color: "var(--ash)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 24,
            width: 24,
            flexShrink: 0,
            outline: "none",
            borderRadius: 2,
            transition: "color 120ms",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--blood)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--ash)"; }}
          onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.outline = "2px solid var(--focus)"; }}
          onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.outline = "none"; }}
        >
          <TrashIcon />
        </button>
      </div>

      {/* Confirm delete */}
      {confirmOpen && (
        <div style={{ marginLeft: 16, marginRight: 8 }}>
          <ConfirmDelete
            jobTitle={job.title}
            onConfirm={() => {
              setConfirmOpen(false);
              onDelete();
            }}
            onCancel={() => setConfirmOpen(false)}
          />
        </div>
      )}
    </div>
  );
}

export default function JobsWindow() {
  const jobs = useJobStore((s) => s.jobs);
  const storageAvailable = useJobStore((s) => s.storageAvailable);
  const activeJob = useJobStore(selectActiveJob);
  const createJob = useJobStore((s) => s.createJob);
  const deleteJob = useJobStore((s) => s.deleteJob);
  const setActiveJob = useJobStore((s) => s.setActiveJob);

  const [newTitle, setNewTitle] = useState("");
  const [newClient, setNewClient] = useState("");
  const [createError, setCreateError] = useState("");

  function handleCreate() {
    const t = newTitle.trim();
    if (!t) {
      setCreateError("job needs a title.");
      return;
    }
    createJob(t, newClient.trim());
    setNewTitle("");
    setNewClient("");
    setCreateError("");
  }

  function handleCreateKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleCreate();
  }

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 0,
        overflow: "hidden",
      }}
    >
      {/* Storage unavailable banner */}
      {!storageAvailable && (
        <div
          role="alert"
          style={{
            padding: "8px 12px",
            background: "rgba(240, 168, 75, 0.1)",
            borderBottom: "1px solid var(--amber)",
            color: "var(--amber)",
            fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
            fontSize: "var(--text-11)",
            flexShrink: 0,
          }}
        >
          the desk cannot save right now. refresh may lose your work.
        </div>
      )}

      {/* Create form */}
      <div
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid var(--ash)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          flexShrink: 0,
        }}
      >
        <fieldset
          style={{
            border: "none",
            padding: 0,
            margin: 0,
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <legend
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "var(--text-11)",
              color: "var(--bone-dim)",
              marginBottom: 6,
            }}
          >
            new job
          </legend>
          <div style={{ display: "flex", gap: 8, flex: 1, flexWrap: "wrap" }}>
            <label htmlFor="new-job-title" style={{ display: "none" }}>
              job title
            </label>
            <input
              id="new-job-title"
              type="text"
              style={{ ...inputStyle, flex: "2 1 120px", minWidth: 0 }}
              value={newTitle}
              onChange={(e) => { setNewTitle(e.target.value); setCreateError(""); }}
              onKeyDown={handleCreateKeyDown}
              placeholder="job title"
              onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = "var(--focus)"; }}
              onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = "var(--ash)"; }}
            />
            <label htmlFor="new-job-client" style={{ display: "none" }}>
              client name
            </label>
            <input
              id="new-job-client"
              type="text"
              style={{ ...inputStyle, flex: "1 1 100px", minWidth: 0 }}
              value={newClient}
              onChange={(e) => setNewClient(e.target.value)}
              onKeyDown={handleCreateKeyDown}
              placeholder="client name"
              onFocus={(e) => { (e.target as HTMLInputElement).style.borderColor = "var(--focus)"; }}
              onBlur={(e) => { (e.target as HTMLInputElement).style.borderColor = "var(--ash)"; }}
            />
            <button
              type="button"
              style={primaryBtnStyle}
              onClick={handleCreate}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--blood)"; }}
              onMouseDown={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(1px)"; }}
              onMouseUp={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = ""; }}
            >
              create job
            </button>
          </div>
        </fieldset>
        {createError && (
          <p
            role="alert"
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "var(--text-11)",
              color: "var(--blood)",
              margin: 0,
            }}
          >
            {createError}
          </p>
        )}
      </div>

      {/* Job list */}
      <div
        role="list"
        aria-label="Jobs"
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "8px 0",
        }}
      >
        {jobs.length === 0 ? (
          <div
            style={{
              padding: "24px 16px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              alignItems: "flex-start",
            }}
          >
            <p
              style={{
                fontFamily: "Instrument Serif, serif",
                fontStyle: "italic",
                fontSize: "var(--text-16)",
                color: "var(--bone-dim)",
                margin: 0,
              }}
            >
              nothing is outstanding, or nothing has been logged yet.
            </p>
            <button
              type="button"
              style={{
                background: "transparent",
                border: "none",
                color: "var(--blood)",
                fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                fontSize: "var(--text-14)",
                cursor: "pointer",
                padding: 0,
                outline: "none",
              }}
              onClick={() => document.getElementById("new-job-title")?.focus()}
              onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.outline = "2px solid var(--focus)"; }}
              onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.outline = "none"; }}
            >
              create a job
            </button>
          </div>
        ) : (
          jobs.map((job) => (
            <div key={job.id} role="listitem">
              <JobRow
                job={job}
                isActive={activeJob?.id === job.id}
                onSetActive={() => setActiveJob(job.id)}
                onDelete={() => deleteJob(job.id)}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
