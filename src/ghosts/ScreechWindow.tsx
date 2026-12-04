// ScreechWindow — invoice follow-up drafts (Requirement 7, Task 9).
// Screech never sends mail. The draft never leaves the desk.

import { useState } from "react";
import { useJobStore, selectActiveJob } from "@/jobs/jobStore";
import { possess } from "@/api/possessClient";
import { formatMoney } from "@/lib/money";
import {
  deriveInvoiceStatus,
  daysOverdue,
  followupTone,
  sortInvoices,
} from "@/lib/invoiceAge";
import SeanceState from "@/ghosts/SeanceState";
import GhostAside from "@/ghosts/GhostAside";
import type { Invoice, Currency, Draft } from "@shared/types";

// ─── Add Invoice Form ────────────────────────────────────────────────────────

interface AddInvoiceFormProps {
  jobId: string;
  onAdded: (invoice: Invoice) => void;
}

const CURRENCIES: Currency[] = ["USD", "GBP", "EUR", "NGN"];

function AddInvoiceForm({ jobId, onAdded }: AddInvoiceFormProps) {
  const [clientName, setClientName] = useState("");
  const [amountMajor, setAmountMajor] = useState("");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [issuedOn, setIssuedOn] = useState("");
  const [dueOn, setDueOn] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsedMajor = parseFloat(amountMajor);
    if (!clientName.trim()) { setFormError("client name is required."); return; }
    if (isNaN(parsedMajor) || parsedMajor < 0) { setFormError("amount must be a positive number."); return; }
    if (!issuedOn) { setFormError("issued date is required."); return; }
    if (!dueOn) { setFormError("due date is required."); return; }

    const amountMinor = Math.round(parsedMajor * 100);
    const invoice = useJobStore.getState().addInvoice(jobId, {
      clientName: clientName.trim(),
      amount: amountMinor,
      currency,
      issuedOn,
      dueOn,
      status: "due",
    });

    onAdded(invoice);
    setClientName("");
    setAmountMajor("");
    setIssuedOn("");
    setDueOn("");
  }

  const inputStyle: React.CSSProperties = {
    background: "var(--void-inset)",
    border: "1px solid var(--ash)",
    borderRadius: 2,
    color: "var(--bone)",
    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
    fontSize: "var(--text-13)",
    padding: "5px 8px",
    height: "var(--control-height)",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
    fontSize: "var(--text-11)",
    color: "var(--bone-dim)",
    display: "block",
    marginBottom: 3,
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 100px 80px 120px 120px auto",
        gap: 8,
        alignItems: "end",
        padding: "12px 0",
        borderBottom: "1px solid var(--ash)",
        marginBottom: 12,
      }}
      aria-label="Add invoice"
    >
      <div>
        <label htmlFor="screech-client" style={labelStyle}>client</label>
        <input
          id="screech-client"
          type="text"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="client name"
          style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--focus)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "var(--ash)"; }}
        />
      </div>
      <div>
        <label htmlFor="screech-amount" style={labelStyle}>amount</label>
        <input
          id="screech-amount"
          type="number"
          min="0"
          step="0.01"
          value={amountMajor}
          onChange={(e) => setAmountMajor(e.target.value)}
          placeholder="0.00"
          style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--focus)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "var(--ash)"; }}
        />
      </div>
      <div>
        <label htmlFor="screech-currency" style={labelStyle}>currency</label>
        <select
          id="screech-currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value as Currency)}
          style={{ ...inputStyle }}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--focus)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "var(--ash)"; }}
        >
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="screech-issued" style={labelStyle}>issued</label>
        <input
          id="screech-issued"
          type="date"
          value={issuedOn}
          onChange={(e) => setIssuedOn(e.target.value)}
          style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--focus)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "var(--ash)"; }}
        />
      </div>
      <div>
        <label htmlFor="screech-due" style={labelStyle}>due</label>
        <input
          id="screech-due"
          type="date"
          value={dueOn}
          onChange={(e) => setDueOn(e.target.value)}
          style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--focus)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "var(--ash)"; }}
        />
      </div>
      <button
        type="submit"
        style={{
          height: "var(--control-height)",
          padding: "0 14px",
          background: "var(--blood)",
          border: "none",
          borderRadius: 2,
          color: "var(--bone)",
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
          fontSize: "var(--text-13)",
          cursor: "pointer",
          whiteSpace: "nowrap",
          outline: "none",
          alignSelf: "end",
        }}
        onFocus={(e) => { e.currentTarget.style.outline = "2px solid var(--focus)"; }}
        onBlur={(e) => { e.currentTarget.style.outline = "none"; }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--blood-hot)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "var(--blood)"; }}
      >
        log invoice
      </button>

      {formError && (
        <p
          role="alert"
          style={{
            gridColumn: "1 / -1",
            fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
            fontSize: "var(--text-11)",
            color: "var(--blood-hot)",
            margin: 0,
          }}
        >
          {formError}
        </p>
      )}
    </form>
  );
}

// ─── Status pill ─────────────────────────────────────────────────────────────

function StatusPill({ status }: { status: string }) {
  const colors: Record<string, { text: string; bg: string }> = {
    paid:  { text: "var(--bone-dim)", bg: "transparent" },
    due:   { text: "var(--amber)",    bg: "rgba(240,168,75,0.12)" },
    late:  { text: "var(--bone)",     bg: "rgba(196,30,58,0.18)" },
    draft: { text: "var(--ash)",      bg: "transparent" },
  };
  const c = colors[status] ?? colors["due"];

  return (
    <span
      style={{
        display: "inline-block",
        padding: "1px 7px",
        borderRadius: 2,
        fontFamily: "IBM Plex Mono, monospace",
        fontSize: "var(--text-11)",
        color: c.text,
        background: c.bg,
        border: status === "late" ? "1px solid var(--blood-dry)" : "1px solid transparent",
      }}
    >
      {status}
    </span>
  );
}

// ─── Draft pane ──────────────────────────────────────────────────────────────

interface DraftPaneProps {
  invoice: Invoice;
  jobId: string;
  draft: Draft | null;
  seanceActive: boolean;
  seanceError: { code: string; message: string } | null;
  onDraftFollowup: () => void;
}

function DraftPane({
  invoice,
  jobId,
  draft,
  seanceActive,
  seanceError,
  onDraftFollowup,
}: DraftPaneProps) {
  const derived = deriveInvoiceStatus(invoice);
  const days = daysOverdue(invoice);
  const tone = followupTone(days);
  const isPaid = derived === "paid";

  const [subject, setSubject] = useState(draft?.subject ?? "");
  const [body, setBody] = useState(draft?.body ?? "");
  const [copied, setCopied] = useState(false);

  // Sync local edits when a new draft arrives
  const prevDraftRef = { subject: draft?.subject, body: draft?.body };
  if (draft && (draft.subject !== prevDraftRef.subject || draft.body !== prevDraftRef.body)) {
    // Only sync when draft changes (server response)
  }

  // Update local state when incoming draft changes
  // We track the draft id to detect changes
  const [lastDraftSubject, setLastDraftSubject] = useState(draft?.subject ?? "");
  const [lastDraftBody, setLastDraftBody] = useState(draft?.body ?? "");

  if (draft && (draft.subject !== lastDraftSubject || draft.body !== lastDraftBody)) {
    setSubject(draft.subject);
    setBody(draft.body);
    setLastDraftSubject(draft.subject);
    setLastDraftBody(draft.body);
  }

  const updateStore = (s: string, b: string) => {
    if (!draft) return;
    useJobStore.getState().setInvoiceFollowup(jobId, invoice.id, {
      ...draft,
      subject: s,
      body: b,
    });
  };

  async function handleCopy() {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const inputStyle: React.CSSProperties = {
    background: "var(--void-inset)",
    border: "1px solid var(--ash)",
    borderRadius: 2,
    color: "var(--bone)",
    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
    fontSize: "var(--text-13)",
    padding: "5px 8px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };

  const toneLabels: Record<string, string> = {
    "polite-reminder": "polite reminder",
    "firm-second-note": "firm second note",
    "final-notice": "final notice",
  };

  return (
    <section
      aria-label="Follow-up draft"
      style={{
        marginTop: 16,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        borderTop: "1px solid var(--ash)",
        paddingTop: 14,
      }}
    >
      {/* Age + tone */}
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span
          style={{
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: "var(--text-11)",
            color: days > 0 ? "var(--blood-hot)" : "var(--bone-dim)",
          }}
        >
          {days > 0 ? `${days} day${days === 1 ? "" : "s"} overdue` : `due ${invoice.dueOn}`}
        </span>
        {!isPaid && (
          <span
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "var(--text-11)",
              color: "var(--bone-dim)",
              background: "var(--void-inset)",
              padding: "1px 6px",
              borderRadius: 2,
            }}
          >
            {toneLabels[tone] ?? tone}
          </span>
        )}
      </div>

      {/* Persistent notice — always visible (Requirement 7.5) */}
      <div
        role="note"
        style={{
          padding: "7px 12px",
          background: "var(--void-inset)",
          borderLeft: "3px solid var(--amber)",
          borderRadius: "0 2px 2px 0",
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
          fontSize: "var(--text-11)",
          color: "var(--bone-dim)",
        }}
      >
        this is a draft. it does not leave the desk.
      </div>

      {isPaid ? (
        <GhostAside
          ghostId="screech"
          message="nothing is outstanding for this invoice."
        />
      ) : (
        <>
          {/* Séance state */}
          <SeanceState
            ghostId="screech"
            isActive={seanceActive}
            error={seanceError}
            onRetry={onDraftFollowup}
          />

          {/* Draft fields — only show once we have something or after attempt */}
          {draft && !seanceActive && (
            <>
              <div>
                <label
                  htmlFor="screech-subject"
                  style={{
                    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                    fontSize: "var(--text-11)",
                    color: "var(--bone-dim)",
                    display: "block",
                    marginBottom: 3,
                  }}
                >
                  subject
                </label>
                <input
                  id="screech-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    updateStore(e.target.value, body);
                  }}
                  style={{ ...inputStyle, height: "var(--control-height)" }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "var(--focus)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "var(--ash)"; }}
                />
              </div>

              <div>
                <label
                  htmlFor="screech-body"
                  style={{
                    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                    fontSize: "var(--text-11)",
                    color: "var(--bone-dim)",
                    display: "block",
                    marginBottom: 3,
                  }}
                >
                  body
                </label>
                <textarea
                  id="screech-body"
                  value={body}
                  rows={8}
                  onChange={(e) => {
                    setBody(e.target.value);
                    updateStore(subject, e.target.value);
                  }}
                  style={{
                    ...inputStyle,
                    height: "auto",
                    resize: "vertical",
                    lineHeight: 1.6,
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "var(--focus)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "var(--ash)"; }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={handleCopy}
                  style={{
                    padding: "5px 14px",
                    background: "var(--blood)",
                    border: "none",
                    borderRadius: 2,
                    color: "var(--bone)",
                    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                    fontSize: "var(--text-13)",
                    cursor: "pointer",
                    outline: "none",
                  }}
                  onFocus={(e) => { e.currentTarget.style.outline = "2px solid var(--focus)"; }}
                  onBlur={(e) => { e.currentTarget.style.outline = "none"; }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--blood-hot)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "var(--blood)"; }}
                >
                  {copied ? "copied" : "copy"}
                </button>

                <button
                  type="button"
                  onClick={onDraftFollowup}
                  disabled={seanceActive}
                  style={{
                    padding: "5px 14px",
                    background: "transparent",
                    border: "1px solid var(--ash)",
                    borderRadius: 2,
                    color: "var(--bone)",
                    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                    fontSize: "var(--text-13)",
                    cursor: seanceActive ? "not-allowed" : "pointer",
                    opacity: seanceActive ? 0.5 : 1,
                    outline: "none",
                  }}
                  onFocus={(e) => { e.currentTarget.style.outline = "2px solid var(--focus)"; }}
                  onBlur={(e) => { e.currentTarget.style.outline = "none"; }}
                >
                  regenerate
                </button>
              </div>
            </>
          )}

          {/* Initial draft button (no draft yet) */}
          {!draft && !seanceActive && !seanceError && (
            <button
              type="button"
              onClick={onDraftFollowup}
              style={{
                alignSelf: "flex-start",
                padding: "5px 14px",
                background: "var(--blood)",
                border: "none",
                borderRadius: 2,
                color: "var(--bone)",
                fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                fontSize: "var(--text-13)",
                cursor: "pointer",
                outline: "none",
              }}
              onFocus={(e) => { e.currentTarget.style.outline = "2px solid var(--focus)"; }}
              onBlur={(e) => { e.currentTarget.style.outline = "none"; }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "var(--blood-hot)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--blood)"; }}
            >
              draft follow-up
            </button>
          )}

          <GhostAside
            ghostId="screech"
            message={
              draft
                ? "the line is open. this is a draft. it does not leave the desk."
                : "no handshake from the client. shall i draft the call?"
            }
          />
        </>
      )}
    </section>
  );
}

// ─── Main ScreechWindow ───────────────────────────────────────────────────────

export default function ScreechWindow() {
  const activeJob = useJobStore(selectActiveJob);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [seanceActive, setSeanceActive] = useState(false);
  const [seanceError, setSeanceError] = useState<{ code: string; message: string } | null>(null);

  if (!activeJob) {
    return (
      <div
        style={{
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
          fontSize: "var(--text-14)",
          color: "var(--bone-dim)",
          padding: 8,
        }}
      >
        no job is open. open a job to begin.
      </div>
    );
  }

  const { id: jobId, invoices } = activeJob;
  const sorted = [...invoices].sort(sortInvoices);
  const selectedInvoice = sorted.find((inv) => inv.id === selectedInvoiceId) ?? null;

  async function handleDraftFollowup() {
    if (!activeJob || !selectedInvoice) return;
    setSeanceActive(true);
    setSeanceError(null);

    const response = await possess({
      ghostId: "screech",
      intent: "screech.followup",
      job: {
        id: activeJob.id,
        title: activeJob.title,
        clientName: activeJob.clientName,
        brief: activeJob.brief,
        plan: activeJob.plan,
      },
      invoice: selectedInvoice,
    });

    setSeanceActive(false);

    if (response.ok) {
      const draft = response.payload as Draft;
      useJobStore.getState().setInvoiceFollowup(jobId, selectedInvoice.id, draft);
    } else {
      setSeanceError({ code: response.code, message: response.message });
    }
  }

  function handleSelectInvoice(id: string) {
    setSelectedInvoiceId(id);
    setSeanceError(null);
    // Don't clear error if re-selecting same invoice
  }

  const selectedDraft = selectedInvoice?.followup ?? null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 0,
        height: "100%",
        fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
      }}
    >
      {/* Add invoice form */}
      <AddInvoiceForm
        jobId={jobId}
        onAdded={(inv) => setSelectedInvoiceId(inv.id)}
      />

      {/* Invoice table */}
      {invoices.length === 0 ? (
        <p
          style={{
            fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
            fontSize: "var(--text-13)",
            color: "var(--bone-dim)",
            margin: "8px 0",
          }}
        >
          no invoices logged yet.
        </p>
      ) : (
        <div
          role="table"
          aria-label="Invoices"
          style={{ width: "100%", overflowX: "auto" }}
        >
          {/* Header */}
          <div
            role="row"
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(110px, 1fr) 92px 44px 86px 86px 52px 46px 104px",
              gap: 6,
              padding: "4px 6px",
              borderBottom: "1px solid var(--ash)",
            }}
          >
            {["client", "amount", "curr.", "issued", "due", "status", "overdue", ""].map((h) => (
              <span
                key={h}
                role="columnheader"
                style={{
                  fontFamily: "IBM Plex Mono, monospace",
                  fontSize: "var(--text-11)",
                  color: "var(--bone-dim)",
                  whiteSpace: "nowrap",
                }}
              >
                {h}
              </span>
            ))}
          </div>

          {/* Rows */}
          {sorted.map((inv) => {
            const derived = deriveInvoiceStatus(inv);
            const days = daysOverdue(inv);
            const isLate = derived === "late";
            const isPaid = derived === "paid";
            const isSelected = inv.id === selectedInvoiceId;

            return (
              <div
                key={inv.id}
                role="row"
                aria-selected={isSelected}
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(110px, 1fr) 92px 44px 86px 86px 52px 46px 104px",
                  gap: 6,
                  padding: "5px 6px",
                  borderBottom: "1px solid rgba(90,74,76,0.3)",
                  borderLeft: isLate ? "2px solid var(--blood)" : "2px solid transparent",
                  background: isSelected ? "rgba(196,30,58,0.07)" : "transparent",
                  cursor: "pointer",
                }}
                onClick={() => handleSelectInvoice(inv.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectInvoice(inv.id);
                  }
                }}
                tabIndex={0}
              >
                <span
                  role="cell"
                  style={{
                    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                    fontSize: "var(--text-13)",
                    color: isPaid ? "var(--ash)" : "var(--bone)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {inv.clientName}
                </span>
                <span
                  role="cell"
                  style={{
                    fontFamily: "IBM Plex Mono, monospace",
                    fontSize: "var(--text-13)",
                    color: isPaid ? "var(--ash)" : "var(--bone)",
                    textAlign: "right",
                  }}
                >
                  {formatMoney(inv.amount, inv.currency)}
                </span>
                <span
                  role="cell"
                  style={{
                    fontFamily: "IBM Plex Mono, monospace",
                    fontSize: "var(--text-11)",
                    color: "var(--bone-dim)",
                  }}
                >
                  {inv.currency}
                </span>
                <span
                  role="cell"
                  style={{
                    fontFamily: "IBM Plex Mono, monospace",
                    fontSize: "var(--text-11)",
                    color: "var(--bone-dim)",
                  }}
                >
                  {inv.issuedOn}
                </span>
                <span
                  role="cell"
                  style={{
                    fontFamily: "IBM Plex Mono, monospace",
                    fontSize: "var(--text-11)",
                    color: isPaid ? "var(--ash)" : isLate ? "var(--blood-hot)" : "var(--bone-dim)",
                  }}
                >
                  {inv.dueOn}
                </span>
                <span role="cell">
                  <StatusPill status={derived} />
                </span>
                <span
                  role="cell"
                  style={{
                    fontFamily: "IBM Plex Mono, monospace",
                    fontSize: "var(--text-11)",
                    color: "var(--blood-hot)",
                  }}
                >
                  {days > 0 ? `${days}d` : ""}
                </span>
                <span role="cell">
                  <button
                    type="button"
                    disabled={isPaid || seanceActive}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectInvoice(inv.id);
                      // Trigger draft after selecting
                      setSelectedInvoiceId(inv.id);
                    }}
                    title={isPaid ? "nothing is outstanding for this invoice" : "draft follow-up"}
                    style={{
                      padding: "2px 8px",
                      background: "transparent",
                      border: "1px solid var(--ash)",
                      borderRadius: 2,
                      color: isPaid || seanceActive ? "var(--ash)" : "var(--bone)",
                      fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
                      fontSize: "var(--text-11)",
                      cursor: isPaid || seanceActive ? "not-allowed" : "pointer",
                      opacity: isPaid || seanceActive ? 0.5 : 1,
                      outline: "none",
                      whiteSpace: "nowrap",
                    }}
                    onFocus={(e) => { e.currentTarget.style.outline = "2px solid var(--focus)"; }}
                    onBlur={(e) => { e.currentTarget.style.outline = "none"; }}
                  >
                    draft follow-up
                  </button>
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Draft pane */}
      {selectedInvoice && (
        <DraftPane
          invoice={selectedInvoice}
          jobId={jobId}
          draft={selectedDraft}
          seanceActive={seanceActive}
          seanceError={seanceError}
          onDraftFollowup={handleDraftFollowup}
        />
      )}
    </div>
  );
}
