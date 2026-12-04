// Invoice age and status derivation.
// Status displayed in the UI is always derived (never stored as truth for late/due).

import type { Invoice, InvoiceStatus } from "@shared/types";

/**
 * Returns the display status for an invoice.
 * If status is "paid" that is authoritative.
 * Otherwise derive from dueOn vs today.
 */
export function deriveInvoiceStatus(invoice: Invoice, today: Date = new Date()): InvoiceStatus {
  if (invoice.status === "paid") return "paid";
  const due = new Date(invoice.dueOn);
  // Compare calendar dates only
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dueDate = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  if (dueDate < todayDate) return "late";
  return "due";
}

/**
 * Returns the number of days an invoice is overdue (positive = late).
 * Returns 0 if not overdue.
 */
export function daysOverdue(invoice: Invoice, today: Date = new Date()): number {
  if (invoice.status === "paid") return 0;
  const due = new Date(invoice.dueOn);
  const todayMs = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const dueMs = Date.UTC(due.getFullYear(), due.getMonth(), due.getDate());
  const diff = Math.floor((todayMs - dueMs) / 86_400_000);
  return Math.max(0, diff);
}

/**
 * Returns the follow-up tone based on days overdue.
 * 1–7 days → polite reminder
 * 8–21 days → firm second note
 * 22+ days → final notice
 */
export function followupTone(days: number): "polite-reminder" | "firm-second-note" | "final-notice" {
  if (days <= 7) return "polite-reminder";
  if (days <= 21) return "firm-second-note";
  return "final-notice";
}

/**
 * Sort comparator: late invoices first, then by due date ascending.
 */
export function sortInvoices(a: Invoice, b: Invoice, today: Date = new Date()): number {
  const statusOrder: Record<InvoiceStatus, number> = { late: 0, due: 1, draft: 2, paid: 3 };
  const sa = statusOrder[deriveInvoiceStatus(a, today)];
  const sb = statusOrder[deriveInvoiceStatus(b, today)];
  if (sa !== sb) return sa - sb;
  return new Date(a.dueOn).getTime() - new Date(b.dueOn).getTime();
}
