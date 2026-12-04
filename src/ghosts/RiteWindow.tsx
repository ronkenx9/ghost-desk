// The Rite — turns a messy brief into a step-by-step plan.
// Step rail: Brief → Goal → Steps → Risks → Questions → Review

import { useState, useCallback } from "react";
import { useJobStore, selectActiveJob } from "@/jobs/jobStore";
import { possess } from "@/api/possessClient";
import type { Plan, PlanStep } from "@shared/types";
import SeanceState from "@/ghosts/SeanceState";
import GhostAside from "@/ghosts/GhostAside";
import { copyToClipboard, downloadText, planToMarkdown } from "@/lib/copyExport";

const STEP_LABELS = ["Brief", "Goal", "Steps", "Risks", "Questions", "Review"] as const;
type StepIndex = 0 | 1 | 2 | 3 | 4 | 5;

interface RiteWindowProps {
  onSendToDrafty?: () => void;
  onOpenJobs?: () => void;
}

interface SeanceError {
  code: string;
  message: string;
}

export default function RiteWindow({ onSendToDrafty, onOpenJobs }: RiteWindowProps) {
  const activeJob = useJobStore(selectActiveJob);
  const setPlan = useJobStore((s) => s.setPlan);
  const updateJob = useJobStore((s) => s.updateJob);

  const [step, setStep] = useState<StepIndex>(0);
  const [localBrief, setLocalBrief] = useState(activeJob?.brief ?? "");
  const [seanceActive, setSeanceActive] = useState(false);
  const [seanceError, setSeanceError] = useState<SeanceError | null>(null);
  const [aside, setAside] = useState("");
  const [copyFeedback, setCopyFeedback] = useState("");

  // Keep localBrief in sync when active job changes
  const jobId = activeJob?.id ?? null;
  const jobBrief = activeJob?.brief ?? "";

  // No active job guard
  if (!activeJob) {
    return (
      <div style={containerStyle}>
        <p style={emptyTextStyle}>
          no job is open. create or open a job to begin.
        </p>
        {onOpenJobs && (
          <button
            type="button"
            onClick={onOpenJobs}
            style={secondaryButtonStyle}
            onFocus={focusRing}
            onBlur={blurRing}
          >
            open jobs
          </button>
        )}
      </div>
    );
  }

  const plan = activeJob.plan ?? null;

  const briefReady = localBrief.trim().length > 0;

  const beginRite = useCallback(async () => {
    if (!jobId || !briefReady) return;

    // Persist brief edits before calling the API
    updateJob(jobId, { brief: localBrief.trim() });

    setSeanceActive(true);
    setSeanceError(null);
    setAside("");

    const response = await possess({
      ghostId: "rite",
      intent: "rite.plan",
      job: {
        id: jobId,
        title: activeJob.title,
        clientName: activeJob.clientName,
        brief: localBrief.trim(),
        plan: undefined,
      },
    });

    setSeanceActive(false);

    if (response.ok) {
      const receivedPlan = response.payload as Plan;
      setPlan(jobId, receivedPlan);
      setStep(1);
      setAside("the brief is noisy. i have pulled a goal, the deliverables, and the questions you should ask.");
    } else {
      setSeanceError({ code: response.code, message: response.message });
    }
  }, [jobId, briefReady, localBrief, activeJob, updateJob, setPlan]);

  const handlePlanFieldChange = useCallback(
    (updated: Plan) => {
      if (jobId) setPlan(jobId, updated);
    },
    [jobId, setPlan]
  );

  const handleCopyPlan = useCallback(async () => {
    if (!plan) return;
    const md = planToMarkdown(plan, activeJob.title);
    const ok = await copyToClipboard(md);
    setCopyFeedback(ok ? "copied." : "copy failed.");
    setTimeout(() => setCopyFeedback(""), 2000);
  }, [plan, activeJob.title]);

  const handleExportPlan = useCallback(() => {
    if (!plan) return;
    const md = planToMarkdown(plan, activeJob.title);
    const slug = activeJob.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    downloadText(md, `${slug}-plan.md`);
  }, [plan, activeJob.title]);

  return (
    <div style={containerStyle}>
      {/* Step rail */}
      <StepRail currentStep={step} />

      {/* Main pane */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {step === 0 && (
          <BriefStep
            brief={localBrief}
            onChange={setLocalBrief}
            briefReady={briefReady}
            seanceActive={seanceActive}
            seanceError={seanceError}
            onBegin={beginRite}
            onRetry={beginRite}
            jobBrief={jobBrief}
          />
        )}
        {step === 1 && plan && (
          <GoalStep plan={plan} onChange={handlePlanFieldChange} />
        )}
        {step === 2 && plan && (
          <StepsStep plan={plan} onChange={handlePlanFieldChange} />
        )}
        {step === 3 && plan && (
          <RisksStep plan={plan} onChange={handlePlanFieldChange} />
        )}
        {step === 4 && plan && (
          <QuestionsStep plan={plan} onChange={handlePlanFieldChange} />
        )}
        {step === 5 && plan && (
          <ReviewStep
            plan={plan}
            jobTitle={activeJob.title}
            copyFeedback={copyFeedback}
            onCopy={handleCopyPlan}
            onExport={handleExportPlan}
            onSendToDrafty={onSendToDrafty}
          />
        )}
      </div>

      {/* Footer */}
      <Footer
        step={step}
        hasplan={plan !== null}
        seanceActive={seanceActive}
        onBack={() => {
          if (step > 0) setStep((s) => (s - 1) as StepIndex);
        }}
        onContinue={() => {
          if (step < 5) setStep((s) => (s + 1) as StepIndex);
          else {
            // "finish" on the last step resets to Step 0
            setStep(0);
            setAside("");
            setSeanceError(null);
          }
        }}
        onSendToDrafty={onSendToDrafty}
      />

      {/* Ghost aside */}
      {aside && <GhostAside message={aside} ghostId="rite" />}
    </div>
  );
}

// ── Step Rail ─────────────────────────────────────────────────────────────────

function StepRail({ currentStep }: { currentStep: StepIndex }) {
  return (
    <nav
      aria-label="Rite steps"
      style={{
        display: "flex",
        gap: 0,
        marginBottom: 16,
        borderBottom: "1px solid var(--void-inset)",
        paddingBottom: 0,
        overflowX: "auto",
      }}
    >
      {STEP_LABELS.map((label, i) => {
        const isCurrent = i === currentStep;
        return (
          <div
            key={label}
            aria-current={isCurrent ? "step" : undefined}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "6px 12px 8px",
              fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
              fontSize: "var(--text-13)",
              fontWeight: isCurrent ? 500 : 400,
              color: isCurrent ? "var(--bone)" : "var(--bone-dim)",
              borderBottom: isCurrent ? "2px solid var(--blood)" : "2px solid transparent",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {isCurrent && (
              <span aria-hidden="true" style={{ fontSize: "var(--text-11)" }}>
                🕯️
              </span>
            )}
            {label}
          </div>
        );
      })}
    </nav>
  );
}

// ── Step 0: Brief ─────────────────────────────────────────────────────────────

interface BriefStepProps {
  brief: string;
  onChange: (v: string) => void;
  briefReady: boolean;
  seanceActive: boolean;
  seanceError: SeanceError | null;
  onBegin: () => void;
  onRetry: () => void;
  jobBrief: string;
}

function BriefStep({
  brief,
  onChange,
  briefReady,
  seanceActive,
  seanceError,
  onBegin,
  onRetry,
}: BriefStepProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label
        htmlFor="rite-brief"
        style={labelStyle}
      >
        the brief
      </label>
      <textarea
        id="rite-brief"
        value={brief}
        onChange={(e) => onChange(e.target.value)}
        placeholder="paste the client brief here…"
        disabled={seanceActive}
        rows={8}
        style={{
          ...inputStyle,
          resize: "vertical",
          minHeight: 160,
        }}
        onFocus={focusRing}
        onBlur={blurRing}
      />

      {!briefReady && brief.length === 0 && (
        <p style={{ fontFamily: "Instrument Serif, serif", fontStyle: "italic", fontSize: "var(--text-16)", color: "var(--bone-dim)", margin: 0 }}>
          the brief is silent. paste something in and we will begin.
        </p>
      )}

      <button
        type="button"
        onClick={onBegin}
        disabled={!briefReady || seanceActive}
        style={primaryButtonStyle(!briefReady || seanceActive)}
        onFocus={focusRing}
        onBlur={blurRing}
        onMouseEnter={(e) => {
          if (briefReady && !seanceActive) {
            (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)";
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background =
            briefReady && !seanceActive ? "var(--blood)" : "var(--ash)";
        }}
      >
        begin the rite →
      </button>

      {seanceActive && (
        <SeanceState ghostId="rite" isActive={true} />
      )}
      {!seanceActive && seanceError && (
        <SeanceState
          ghostId="rite"
          isActive={false}
          error={seanceError}
          onRetry={onRetry}
        />
      )}
    </div>
  );
}

// ── Step 1: Goal ──────────────────────────────────────────────────────────────

function GoalStep({ plan, onChange }: { plan: Plan; onChange: (p: Plan) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <SectionHeading>goal</SectionHeading>
      <textarea
        id="rite-goal"
        value={plan.goal}
        rows={4}
        onChange={(e) => onChange({ ...plan, goal: e.target.value })}
        style={{ ...inputStyle, resize: "vertical" }}
        onFocus={focusRing}
        onBlur={blurRing}
      />
      <SectionHeading>deliverables</SectionHeading>
      {plan.deliverables.map((d, i) => (
        <input
          key={i}
          type="text"
          value={d}
          onChange={(e) => {
            const updated = [...plan.deliverables];
            updated[i] = e.target.value;
            onChange({ ...plan, deliverables: updated });
          }}
          style={inputStyle}
          onFocus={focusRing}
          onBlur={blurRing}
          aria-label={`deliverable ${i + 1}`}
        />
      ))}
      <button
        type="button"
        style={addButtonStyle}
        onFocus={focusRing}
        onBlur={blurRing}
        onClick={() => onChange({ ...plan, deliverables: [...plan.deliverables, ""] })}
      >
        + add deliverable
      </button>
    </div>
  );
}

// ── Step 2: Steps ─────────────────────────────────────────────────────────────

function StepsStep({ plan, onChange }: { plan: Plan; onChange: (p: Plan) => void }) {
  const sortedSteps = [...plan.steps].sort((a, b) => a.order - b.order);

  const updateStep = (i: number, partial: Partial<PlanStep>) => {
    const updated = sortedSteps.map((s, idx) =>
      idx === i ? { ...s, ...partial } : s
    );
    onChange({ ...plan, steps: updated });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionHeading>steps</SectionHeading>
      {sortedSteps.map((s, i) => (
        <div
          key={s.id}
          style={{
            display: "flex",
            gap: 10,
            alignItems: "flex-start",
            padding: "10px 12px",
            background: "var(--void-inset)",
            borderRadius: 2,
          }}
        >
          <span
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: "var(--text-11)",
              color: "var(--bone-dim)",
              minWidth: 20,
              paddingTop: 7,
              textAlign: "right",
            }}
          >
            {i + 1}
          </span>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <input
              type="text"
              value={s.title}
              onChange={(e) => updateStep(i, { title: e.target.value })}
              placeholder="step title"
              style={inputStyle}
              onFocus={focusRing}
              onBlur={blurRing}
              aria-label={`step ${i + 1} title`}
            />
            <textarea
              value={s.detail}
              onChange={(e) => updateStep(i, { detail: e.target.value })}
              placeholder="detail…"
              rows={2}
              style={{ ...inputStyle, resize: "vertical" }}
              onFocus={focusRing}
              onBlur={blurRing}
              aria-label={`step ${i + 1} detail`}
            />
          </div>
        </div>
      ))}
      <SectionHint>the brief is noisy. i have pulled the steps. adjust anything that feels off.</SectionHint>
    </div>
  );
}

// ── Step 3: Risks ─────────────────────────────────────────────────────────────

function RisksStep({ plan, onChange }: { plan: Plan; onChange: (p: Plan) => void }) {
  const updateItem = (index: number, value: string) => {
    const updated = [...plan.risks];
    updated[index] = value;
    onChange({ ...plan, risks: updated });
  };
  const removeItem = (index: number) => {
    onChange({ ...plan, risks: plan.risks.filter((_, i) => i !== index) });
  };
  const addItem = () => {
    onChange({ ...plan, risks: [...plan.risks, ""] });
  };

  return (
    <EditableList
      heading="risks"
      items={plan.risks}
      onUpdate={updateItem}
      onRemove={removeItem}
      onAdd={addItem}
      addLabel="+ add risk"
      placeholder="describe the risk…"
      emptyHint="no risks identified — add one if something could go sideways."
    />
  );
}

// ── Step 4: Questions ─────────────────────────────────────────────────────────

function QuestionsStep({ plan, onChange }: { plan: Plan; onChange: (p: Plan) => void }) {
  const updateItem = (index: number, value: string) => {
    const updated = [...plan.questions];
    updated[index] = value;
    onChange({ ...plan, questions: updated });
  };
  const removeItem = (index: number) => {
    onChange({ ...plan, questions: plan.questions.filter((_, i) => i !== index) });
  };
  const addItem = () => {
    onChange({ ...plan, questions: [...plan.questions, ""] });
  };

  return (
    <EditableList
      heading="questions for the client"
      items={plan.questions}
      onUpdate={updateItem}
      onRemove={removeItem}
      onAdd={addItem}
      addLabel="+ add question"
      placeholder="what do you need to know?"
      emptyHint="no questions yet — add anything that is still unclear."
    />
  );
}

// ── Step 5: Review ────────────────────────────────────────────────────────────

interface ReviewStepProps {
  plan: Plan;
  jobTitle: string;
  copyFeedback: string;
  onCopy: () => void;
  onExport: () => void;
  onSendToDrafty?: () => void;
}

function ReviewStep({
  plan,
  jobTitle,
  copyFeedback,
  onCopy,
  onExport,
  onSendToDrafty,
}: ReviewStepProps) {
  const sortedSteps = [...plan.steps].sort((a, b) => a.order - b.order);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionHeading>review — {jobTitle}</SectionHeading>

      <ReadOnlySection heading="goal">{plan.goal}</ReadOnlySection>

      <ReadOnlySection heading="deliverables">
        <ul style={listStyle}>
          {plan.deliverables.map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      </ReadOnlySection>

      <ReadOnlySection heading="steps">
        <ol style={listStyle}>
          {sortedSteps.map((s) => (
            <li key={s.id}>
              <strong style={{ color: "var(--bone)" }}>{s.title}</strong>
              {s.detail ? ` — ${s.detail}` : ""}
            </li>
          ))}
        </ol>
      </ReadOnlySection>

      {plan.risks.length > 0 && (
        <ReadOnlySection heading="risks">
          <ul style={listStyle}>
            {plan.risks.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </ReadOnlySection>
      )}

      {plan.questions.length > 0 && (
        <ReadOnlySection heading="questions for the client">
          <ul style={listStyle}>
            {plan.questions.map((q, i) => <li key={i}>{q}</li>)}
          </ul>
        </ReadOnlySection>
      )}

      <ReadOnlySection heading="timeline">{plan.timeline}</ReadOnlySection>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
        {onSendToDrafty && (
          <button
            type="button"
            onClick={onSendToDrafty}
            style={primaryButtonStyle(false)}
            onFocus={focusRing}
            onBlur={blurRing}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "var(--blood)";
            }}
          >
            send plan to drafty
          </button>
        )}
        <button
          type="button"
          onClick={onCopy}
          style={secondaryButtonStyle}
          onFocus={focusRing}
          onBlur={blurRing}
        >
          {copyFeedback || "copy plan"}
        </button>
        <button
          type="button"
          onClick={onExport}
          style={secondaryButtonStyle}
          onFocus={focusRing}
          onBlur={blurRing}
        >
          export .md
        </button>
      </div>
    </div>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────

interface FooterProps {
  step: StepIndex;
  hasplan: boolean;
  seanceActive: boolean;
  onBack: () => void;
  onContinue: () => void;
  onSendToDrafty?: () => void;
}

function Footer({ step, hasplan, seanceActive, onBack, onContinue }: FooterProps) {
  const isFirst = step === 0;
  const isLast = step === 5;
  const canContinue = step === 0 ? false : hasplan; // step 0 continues via "begin the rite"

  if (step === 0) return null; // step 0 has its own button inside BriefStep

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        paddingTop: 12,
        marginTop: 4,
        borderTop: "1px solid var(--void-inset)",
      }}
    >
      {!isFirst && (
        <button
          type="button"
          onClick={onBack}
          disabled={seanceActive}
          style={secondaryButtonStyle}
          onFocus={focusRing}
          onBlur={blurRing}
        >
          ← back
        </button>
      )}
      <button
        type="button"
        onClick={onContinue}
        disabled={seanceActive || !canContinue}
        style={primaryButtonStyle(seanceActive || !canContinue)}
        onFocus={focusRing}
        onBlur={blurRing}
        onMouseEnter={(e) => {
          if (!seanceActive && canContinue)
            (e.currentTarget as HTMLButtonElement).style.background = "var(--blood-hot)";
        }}
        onMouseLeave={(e) => {
          if (!seanceActive && canContinue)
            (e.currentTarget as HTMLButtonElement).style.background = "var(--blood)";
        }}
      >
        {isLast ? "finish the rite" : "continue →"}
      </button>
    </div>
  );
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3
      style={{
        fontFamily: "Instrument Serif, serif",
        fontSize: "var(--text-18)",
        fontWeight: 400,
        color: "var(--bone)",
        margin: 0,
      }}
    >
      {children}
    </h3>
  );
}

function SectionHint({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        fontFamily: "Instrument Serif, serif",
        fontStyle: "italic",
        fontSize: "var(--text-14)",
        color: "var(--bone-dim)",
        margin: 0,
      }}
    >
      {children}
    </p>
  );
}

function ReadOnlySection({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <h4
        style={{
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: "var(--text-11)",
          color: "var(--bone-dim)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          margin: 0,
        }}
      >
        {heading}
      </h4>
      <div
        style={{
          fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
          fontSize: "var(--text-14)",
          color: "var(--bone)",
          lineHeight: 1.6,
        }}
      >
        {children}
      </div>
    </div>
  );
}

interface EditableListProps {
  heading: string;
  items: string[];
  onUpdate: (index: number, value: string) => void;
  onRemove: (index: number) => void;
  onAdd: () => void;
  addLabel: string;
  placeholder: string;
  emptyHint: string;
}

function EditableList({
  heading,
  items,
  onUpdate,
  onRemove,
  onAdd,
  addLabel,
  placeholder,
  emptyHint,
}: EditableListProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <SectionHeading>{heading}</SectionHeading>
      {items.length === 0 && <SectionHint>{emptyHint}</SectionHint>}
      {items.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input
            type="text"
            value={item}
            onChange={(e) => onUpdate(i, e.target.value)}
            placeholder={placeholder}
            style={{ ...inputStyle, flex: 1 }}
            onFocus={focusRing}
            onBlur={blurRing}
            aria-label={`${heading} item ${i + 1}`}
          />
          <button
            type="button"
            onClick={() => onRemove(i)}
            aria-label={`remove ${heading} item ${i + 1}`}
            style={{
              width: 28,
              height: 28,
              background: "transparent",
              border: "1px solid var(--ash)",
              borderRadius: 2,
              color: "var(--bone-dim)",
              fontSize: "var(--text-14)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
            onFocus={focusRing}
            onBlur={blurRing}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--blood)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--blood)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--ash)";
              (e.currentTarget as HTMLButtonElement).style.color = "var(--bone-dim)";
            }}
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={onAdd}
        style={addButtonStyle}
        onFocus={focusRing}
        onBlur={blurRing}
      >
        {addLabel}
      </button>
    </div>
  );
}

// ── Style helpers ─────────────────────────────────────────────────────────────

const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 0,
  height: "100%",
};

const emptyTextStyle: React.CSSProperties = {
  fontFamily: "Instrument Serif, serif",
  fontStyle: "italic",
  fontSize: "var(--text-16)",
  color: "var(--bone-dim)",
  margin: 0,
  marginBottom: 12,
};

const labelStyle: React.CSSProperties = {
  fontFamily: "IBM Plex Mono, monospace",
  fontSize: "var(--text-11)",
  color: "var(--bone-dim)",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

const inputStyle: React.CSSProperties = {
  background: "var(--void-inset)",
  border: "1px solid var(--ash)",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-14)",
  padding: "7px 10px",
  width: "100%",
  boxSizing: "border-box",
  outline: "none",
};

function primaryButtonStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: "8px 14px",
    background: disabled ? "var(--ash)" : "var(--blood)",
    border: "none",
    borderRadius: 2,
    color: "var(--bone)",
    fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
    fontSize: "var(--text-13)",
    cursor: disabled ? "not-allowed" : "pointer",
    outline: "none",
    transition: "background 120ms ease",
  };
}

const secondaryButtonStyle: React.CSSProperties = {
  padding: "8px 14px",
  background: "transparent",
  border: "1px solid var(--ash)",
  borderRadius: 2,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-13)",
  cursor: "pointer",
  outline: "none",
};

const addButtonStyle: React.CSSProperties = {
  alignSelf: "flex-start",
  padding: "6px 12px",
  background: "transparent",
  border: "1px solid var(--ash)",
  borderRadius: 2,
  color: "var(--bone-dim)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-13)",
  cursor: "pointer",
  outline: "none",
};

const listStyle: React.CSSProperties = {
  margin: 0,
  paddingLeft: 20,
  display: "flex",
  flexDirection: "column",
  gap: 4,
  color: "var(--bone)",
  fontFamily: "IBM Plex Sans, Segoe UI, sans-serif",
  fontSize: "var(--text-14)",
  lineHeight: 1.6,
};

function focusRing(e: React.FocusEvent<HTMLElement>) {
  (e.currentTarget as HTMLElement).style.outline = "2px solid var(--focus)";
  (e.currentTarget as HTMLElement).style.outlineOffset = "1px";
}

function blurRing(e: React.FocusEvent<HTMLElement>) {
  (e.currentTarget as HTMLElement).style.outline = "none";
}
