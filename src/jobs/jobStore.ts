// Job store backed by localStorage via Zustand.
// All ghost windows read and write through this store.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Job, Plan, Draft, Moodboard, Invoice } from "@shared/types";
import { deserializeJob } from "@shared/validators";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function now(): string {
  return new Date().toISOString();
}

interface JobStore {
  jobs: Job[];
  activeJobId: string | null;
  storageAvailable: boolean;

  // Job management
  createJob: (title: string, clientName?: string, brief?: string) => Job;
  updateJob: (id: string, partial: Partial<Omit<Job, "id">>) => void;
  deleteJob: (id: string) => void;
  setActiveJob: (id: string) => void;

  // Ghost output writes
  setPlan: (jobId: string, plan: Plan) => void;
  setProposal: (jobId: string, draft: Draft) => void;
  setEmail: (jobId: string, draft: Draft) => void;
  setMoodboard: (jobId: string, moodboard: Moodboard) => void;
  addInvoice: (jobId: string, invoice: Omit<Invoice, "id">) => Invoice;
  updateInvoice: (jobId: string, invoiceId: string, partial: Partial<Invoice>) => void;
  setInvoiceFollowup: (jobId: string, invoiceId: string, followup: Draft) => void;

  // Load seed
  loadSeedJob: (job: Job) => void;
}

export const useJobStore = create<JobStore>()(
  persist(
    (set, get) => ({
      jobs: [],
      activeJobId: null,
      storageAvailable: true,

      createJob(title, clientName = "", brief = "") {
        const job: Job = {
          id: generateId(),
          title: title.trim(),
          clientName,
          brief,
          invoices: [],
          updatedAt: now(),
        };
        set((s) => ({ jobs: [...s.jobs, job], activeJobId: job.id }));
        return job;
      },

      updateJob(id, partial) {
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === id ? { ...j, ...partial, updatedAt: now() } : j
          ),
        }));
      },

      deleteJob(id) {
        set((s) => ({
          jobs: s.jobs.filter((j) => j.id !== id),
          activeJobId: s.activeJobId === id
            ? (s.jobs.find((j) => j.id !== id)?.id ?? null)
            : s.activeJobId,
        }));
      },

      setActiveJob(id) {
        set({ activeJobId: id });
      },

      setPlan(jobId, plan) {
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId ? { ...j, plan, updatedAt: now() } : j
          ),
        }));
      },

      setProposal(jobId, draft) {
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId ? { ...j, proposal: draft, updatedAt: now() } : j
          ),
        }));
      },

      setEmail(jobId, draft) {
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId ? { ...j, email: draft, updatedAt: now() } : j
          ),
        }));
      },

      setMoodboard(jobId, moodboard) {
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId ? { ...j, moodboard, updatedAt: now() } : j
          ),
        }));
      },

      addInvoice(jobId, invoiceData) {
        const invoice: Invoice = { ...invoiceData, id: generateId() };
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId
              ? { ...j, invoices: [...j.invoices, invoice], updatedAt: now() }
              : j
          ),
        }));
        return invoice;
      },

      updateInvoice(jobId, invoiceId, partial) {
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  invoices: j.invoices.map((inv) =>
                    inv.id === invoiceId ? { ...inv, ...partial } : inv
                  ),
                  updatedAt: now(),
                }
              : j
          ),
        }));
      },

      setInvoiceFollowup(jobId, invoiceId, followup) {
        set((s) => ({
          jobs: s.jobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  invoices: j.invoices.map((inv) =>
                    inv.id === invoiceId ? { ...inv, followup } : inv
                  ),
                  updatedAt: now(),
                }
              : j
          ),
        }));
      },

      loadSeedJob(job) {
        const existing = get().jobs.find((j) => j.id === job.id);
        if (!existing) {
          set((s) => ({ jobs: [...s.jobs, job], activeJobId: job.id }));
        } else {
          set({ activeJobId: job.id });
        }
      },
    }),
    {
      name: "ghost-desk-jobs",
      // Validate data coming back from localStorage
      merge(persisted, current) {
        const p = persisted as Partial<JobStore>;
        const rawJobs: Job[] = [];
        let storageAvailable = true;
        try {
          for (const raw of p.jobs ?? []) {
            try {
              rawJobs.push(deserializeJob(JSON.stringify(raw)));
            } catch {
              // Skip corrupted job entries
            }
          }
        } catch {
          storageAvailable = false;
        }
        return {
          ...current,
          jobs: rawJobs,
          activeJobId: p.activeJobId ?? null,
          storageAvailable,
        };
      },
    }
  )
);

/** Selector: returns the active Job or null */
export function selectActiveJob(state: JobStore): Job | null {
  if (!state.activeJobId) return null;
  return state.jobs.find((j) => j.id === state.activeJobId) ?? null;
}
