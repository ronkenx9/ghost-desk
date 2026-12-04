// Canonical data models shared between client and server.
// Import from here in both src/ and api/ / server/.

export type GhostId = "rite" | "drafty" | "smudge" | "screech" | "folio";

export type Tone = "direct" | "warm" | "firm";

export type Currency = "USD" | "NGN" | "GBP" | "EUR";

export type InvoiceStatus = "draft" | "due" | "late" | "paid";

export interface PlanStep {
  id: string;
  order: number;
  title: string;
  detail: string;
}

export interface Plan {
  goal: string;
  deliverables: string[];
  steps: PlanStep[];
  risks: string[];
  questions: string[];
  timeline: string;
}

export interface Draft {
  kind: "proposal" | "email" | "invoice-followup";
  subject: string;
  body: string;
  tone?: Tone;
  aside?: string; // lowercase ghost aside — not part of the sent email
  status: "draft"; // never "sent"
  invoiceId?: string;
}

export interface Moodboard {
  palette: { hex: string; name: string }[]; // min 5
  typography: { heading: string; body: string; notes: string };
  frames: { title: string; notes: string }[]; // min 4
  direction: string[];
}

export interface FolioFinding {
  title: string;
  summary: string;
  url: string;
}

export interface FolioBriefing {
  query: string;
  findings: FolioFinding[];
}

export interface Invoice {
  id: string;
  clientName: string;
  amount: number; // integer minor units (cents) — never float
  currency: Currency;
  issuedOn: string; // ISO date string YYYY-MM-DD
  dueOn: string;
  status: InvoiceStatus;
  lastContactOn?: string;
  followup?: Draft;
}

export interface Job {
  id: string;
  title: string;
  clientName: string;
  brief: string;
  plan?: Plan;
  proposal?: Draft;
  email?: Draft;
  moodboard?: Moodboard;
  invoices: Invoice[];
  updatedAt: string; // ISO
}

export type PossessIntent =
  | "rite.plan"
  | "drafty.proposal"
  | "drafty.email"
  | "smudge.board"
  | "screech.followup"
  | "folio.search";

export interface PossessRequest {
  ghostId: GhostId;
  intent: PossessIntent;
  job: Pick<Job, "id" | "title" | "clientName" | "brief" | "plan">;
  tone?: Tone;
  invoice?: Invoice;
  query?: string;
}

export interface PossessSuccess {
  ok: true;
  ghostId: GhostId;
  payload: Plan | Draft | Moodboard | FolioBriefing;
}

export type PossessErrorCode =
  | "empty_brief"
  | "validation"
  | "provider"
  | "offline_catalog"
  | "config"
  | "blocked";

export interface PossessFailure {
  ok: false;
  code: PossessErrorCode;
  message: string; // safe to show in the UI
}

export type PossessResponse = PossessSuccess | PossessFailure;
