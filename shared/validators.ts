// Pure validators for shared types. No network, no side effects.
// Used by client, server, and property-based tests.

import type { Plan, Draft, Invoice, Job } from "./types";

// ── Brief ────────────────────────────────────────────────────────────────────

/**
 * Throws if the brief is empty or only whitespace.
 * Returns the trimmed brief on success.
 */
export function assertBriefReady(brief: unknown): string {
  if (typeof brief !== "string" || brief.trim().length === 0) {
    throw new Error("empty_brief");
  }
  return brief.trim();
}

// ── Plan ─────────────────────────────────────────────────────────────────────

export interface ValidationResult<T> {
  valid: boolean;
  value?: T;
  error?: string;
}

export function validatePlan(raw: unknown): ValidationResult<Plan> {
  if (!raw || typeof raw !== "object") {
    return { valid: false, error: "plan is not an object" };
  }
  const p = raw as Record<string, unknown>;

  if (typeof p.goal !== "string" || p.goal.trim().length === 0) {
    return { valid: false, error: "plan.goal is missing or empty" };
  }
  if (!Array.isArray(p.deliverables) || p.deliverables.length === 0) {
    return { valid: false, error: "plan.deliverables must be a non-empty array" };
  }
  if (!Array.isArray(p.steps) || p.steps.length === 0) {
    return { valid: false, error: "plan.steps must be a non-empty array" };
  }

  // Validate each step
  const seenOrders = new Set<number>();
  const seenTitles = new Set<string>();
  for (let i = 0; i < p.steps.length; i++) {
    const s = p.steps[i] as Record<string, unknown>;
    if (typeof s.id !== "string" || s.id.trim().length === 0) {
      return { valid: false, error: `step[${i}].id is missing` };
    }
    if (typeof s.order !== "number") {
      return { valid: false, error: `step[${i}].order is not a number` };
    }
    if (typeof s.title !== "string" || s.title.trim().length === 0) {
      return { valid: false, error: `step[${i}].title is missing or empty` };
    }
    if (typeof s.detail !== "string") {
      return { valid: false, error: `step[${i}].detail is not a string` };
    }
    if (seenOrders.has(s.order)) {
      return { valid: false, error: `step[${i}].order ${s.order} is not unique` };
    }
    if (seenTitles.has(s.title.trim())) {
      return { valid: false, error: `step[${i}].title "${s.title}" is not unique` };
    }
    seenOrders.add(s.order);
    seenTitles.add(s.title.trim());
  }

  // Orders must be strictly increasing when sorted
  const orders = p.steps.map((s) => (s as Record<string, unknown>).order as number);
  const sorted = [...orders].sort((a, b) => a - b);
  if (!orders.every((o, i) => o === sorted[i])) {
    return { valid: false, error: "plan.steps are not in strictly increasing order" };
  }

  if (!Array.isArray(p.risks)) {
    return { valid: false, error: "plan.risks must be an array" };
  }
  if (!Array.isArray(p.questions)) {
    return { valid: false, error: "plan.questions must be an array" };
  }
  if (typeof p.timeline !== "string") {
    return { valid: false, error: "plan.timeline must be a string" };
  }

  return { valid: true, value: raw as Plan };
}

// ── Draft ────────────────────────────────────────────────────────────────────

export function validateDraft(raw: unknown): ValidationResult<Draft> {
  if (!raw || typeof raw !== "object") {
    return { valid: false, error: "draft is not an object" };
  }
  const d = raw as Record<string, unknown>;

  const validKinds = ["proposal", "email", "invoice-followup"];
  if (!validKinds.includes(d.kind as string)) {
    return { valid: false, error: `draft.kind must be one of ${validKinds.join(", ")}` };
  }
  if (typeof d.subject !== "string" || d.subject.trim().length === 0) {
    return { valid: false, error: "draft.subject is missing or empty" };
  }
  if (typeof d.body !== "string" || d.body.trim().length === 0) {
    return { valid: false, error: "draft.body is missing or empty" };
  }
  if (d.status !== "draft") {
    return { valid: false, error: 'draft.status must be "draft"' };
  }

  return { valid: true, value: raw as Draft };
}

// ── Invoice ──────────────────────────────────────────────────────────────────

export function validateInvoice(raw: unknown): ValidationResult<Invoice> {
  if (!raw || typeof raw !== "object") {
    return { valid: false, error: "invoice is not an object" };
  }
  const inv = raw as Record<string, unknown>;

  if (typeof inv.id !== "string" || inv.id.trim().length === 0) {
    return { valid: false, error: "invoice.id is missing" };
  }
  if (typeof inv.clientName !== "string" || inv.clientName.trim().length === 0) {
    return { valid: false, error: "invoice.clientName is missing" };
  }
  if (!Number.isInteger(inv.amount) || (inv.amount as number) < 0) {
    return { valid: false, error: "invoice.amount must be a non-negative integer (minor units)" };
  }

  const validCurrencies = ["USD", "NGN", "GBP", "EUR"];
  if (!validCurrencies.includes(inv.currency as string)) {
    return { valid: false, error: `invoice.currency must be one of ${validCurrencies.join(", ")}` };
  }

  if (typeof inv.issuedOn !== "string" || !isISODate(inv.issuedOn)) {
    return { valid: false, error: "invoice.issuedOn must be YYYY-MM-DD" };
  }
  if (typeof inv.dueOn !== "string" || !isISODate(inv.dueOn)) {
    return { valid: false, error: "invoice.dueOn must be YYYY-MM-DD" };
  }

  const validStatuses = ["draft", "due", "late", "paid"];
  if (!validStatuses.includes(inv.status as string)) {
    return { valid: false, error: `invoice.status must be one of ${validStatuses.join(", ")}` };
  }

  return { valid: true, value: raw as Invoice };
}

function isISODate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
}

// ── Job persistence ──────────────────────────────────────────────────────────

/** Canonical fields we serialize and restore. */
export interface CanonicalJob {
  id: string;
  title: string;
  clientName: string;
  brief: string;
  plan?: Plan;
  proposal?: Draft;
  email?: Draft;
  moodboard?: unknown;
  invoices: Invoice[];
  updatedAt: string;
}

export function serializeJob(job: Job): string {
  return JSON.stringify(job);
}

export function deserializeJob(raw: string): Job {
  const parsed = JSON.parse(raw) as Job;
  // Ensure required fields exist
  if (typeof parsed.id !== "string") throw new Error("invalid job: missing id");
  if (typeof parsed.title !== "string") throw new Error("invalid job: missing title");
  if (!Array.isArray(parsed.invoices)) parsed.invoices = [];
  return parsed;
}
