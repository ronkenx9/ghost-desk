// Property-based tests (Requirement 15).
// All tests are off-network and test pure functions only.

import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { assertBriefReady, validatePlan, validateDraft, serializeJob, deserializeJob } from "../../../shared/validators";
import { sanitizeVisibleText, BLOCKED_TERMS } from "../blocklist";
import { formatMoney } from "../money";
import type { Job, Plan, PlanStep, Draft, Invoice } from "../../../shared/types";

// ── P15.1  Empty / whitespace brief is always rejected ──────────────────────

describe("P15.1 assertBriefReady", () => {
  it("rejects any empty or whitespace-only string", () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^\s*$/), // only whitespace
        (s) => {
          expect(() => assertBriefReady(s)).toThrow("empty_brief");
        }
      )
    );
  });

  it("accepts any string with at least one non-whitespace character", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        (s) => {
          expect(() => assertBriefReady(s)).not.toThrow();
        }
      )
    );
  });
});

// ── P15.2  Valid plans have non-empty unique steps in strictly increasing order ─

describe("P15.2 validatePlan", () => {
  const validPlanArb = fc.record({
    goal: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    deliverables: fc.array(fc.string({ minLength: 1 }), { minLength: 1 }),
    steps: fc
      .array(fc.nat({ max: 1000 }), { minLength: 1, maxLength: 10 })
      .map((orders) => {
        const unique = [...new Set(orders)].sort((a, b) => a - b);
        return unique.map<PlanStep>((order, i) => ({
          id: `s${i}`,
          order,
          title: `Step ${order}`,
          detail: "Some detail",
        }));
      })
      .filter((steps) => steps.length > 0),
    risks: fc.array(fc.string()),
    questions: fc.array(fc.string()),
    timeline: fc.string(),
  });

  it("accepts any well-formed plan", () => {
    fc.assert(
      fc.property(validPlanArb, (plan: Plan) => {
        const result = validatePlan(plan);
        expect(result.valid).toBe(true);
      })
    );
  });

  it("rejects a plan with duplicate step titles", () => {
    const plan: Plan = {
      goal: "do the thing",
      deliverables: ["thing"],
      steps: [
        { id: "s1", order: 1, title: "Same title", detail: "a" },
        { id: "s2", order: 2, title: "Same title", detail: "b" },
      ],
      risks: [],
      questions: [],
      timeline: "asap",
    };
    expect(validatePlan(plan).valid).toBe(false);
  });

  it("rejects a plan with out-of-order steps", () => {
    const plan: Plan = {
      goal: "goal",
      deliverables: ["d"],
      steps: [
        { id: "s1", order: 2, title: "First step", detail: "" },
        { id: "s2", order: 1, title: "Second step", detail: "" },
      ],
      risks: [],
      questions: [],
      timeline: "whenever",
    };
    expect(validatePlan(plan).valid).toBe(false);
  });
});

// ── P15.3  Valid drafts always have non-empty subject and body ───────────────

describe("P15.3 validateDraft", () => {
  const validDraftArb = fc.record({
    kind: fc.constantFrom<Draft["kind"]>("proposal", "email", "invoice-followup"),
    subject: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    body: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
    status: fc.constant("draft" as const),
  });

  it("accepts any well-formed draft", () => {
    fc.assert(
      fc.property(validDraftArb, (draft) => {
        const result = validateDraft(draft);
        expect(result.valid).toBe(true);
        expect(result.value?.status).toBe("draft");
      })
    );
  });

  it("rejects a draft with empty subject", () => {
    const draft = { kind: "proposal", subject: "   ", body: "hi", status: "draft" };
    expect(validateDraft(draft).valid).toBe(false);
  });

  it("rejects a draft with empty body", () => {
    const draft = { kind: "email", subject: "Re: project", body: "", status: "draft" };
    expect(validateDraft(draft).valid).toBe(false);
  });
});

// ── P15.4  Invoice followup status is never "sent" ──────────────────────────

describe("P15.4 invoice followup draft status", () => {
  it("any draft produced by validateDraft has status === draft", () => {
    fc.assert(
      fc.property(
        fc.record({
          kind: fc.constant("invoice-followup" as const),
          subject: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          body: fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
          status: fc.constant("draft" as const),
        }),
        (draft) => {
          const result = validateDraft(draft);
          if (result.valid && result.value) {
            expect(result.value.status).toBe("draft");
            // TypeScript type does not allow "sent", but verify the runtime value
            expect((result.value as { status: string }).status).not.toBe("sent");
          }
        }
      )
    );
  });
});

// ── P15.5  sanitizeVisibleText contains no blocked terms after sanitization ──

describe("P15.5 sanitizeVisibleText", () => {
  it("produces output free of blocked terms for any string input", () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const output = sanitizeVisibleText(input).toLowerCase();
        for (const term of BLOCKED_TERMS) {
          expect(output).not.toContain(term.toLowerCase());
        }
      })
    );
  });

  it("strips a known blocked term", () => {
    const result = sanitizeVisibleText("I was using clippy to write this");
    expect(result.toLowerCase()).not.toContain("clippy");
  });
});

// ── P15.6  Job serialize/deserialize round-trip ──────────────────────────────

describe("P15.6 serializeJob / deserializeJob round-trip", () => {
  const invoiceArb: fc.Arbitrary<Invoice> = fc.record({
    id: fc.string({ minLength: 1 }),
    clientName: fc.string({ minLength: 1 }),
    amount: fc.nat(),
    currency: fc.constantFrom<Invoice["currency"]>("USD", "GBP", "EUR", "NGN"),
    issuedOn: fc.constant("2026-01-01"),
    dueOn: fc.constant("2026-02-01"),
    status: fc.constantFrom<Invoice["status"]>("draft", "due", "late", "paid"),
  });

  const jobArb: fc.Arbitrary<Job> = fc.record({
    id: fc.string({ minLength: 1 }),
    title: fc.string({ minLength: 1 }),
    clientName: fc.string(),
    brief: fc.string(),
    invoices: fc.array(invoiceArb),
    updatedAt: fc.constant("2026-01-01T00:00:00.000Z"),
  });

  it("restores canonical fields after a round-trip", () => {
    fc.assert(
      fc.property(jobArb, (job: Job) => {
        const restored = deserializeJob(serializeJob(job));
        expect(restored.id).toBe(job.id);
        expect(restored.title).toBe(job.title);
        expect(restored.clientName).toBe(job.clientName);
        expect(restored.brief).toBe(job.brief);
        expect(restored.invoices.length).toBe(job.invoices.length);
        expect(restored.updatedAt).toBe(job.updatedAt);
      })
    );
  });
});

// ── P15.7  formatMoney is consistent for same input ─────────────────────────

describe("P15.7 formatMoney consistency", () => {
  const amountArb = fc.nat({ max: 10_000_000 }); // up to 100,000 in major
  const currencyArb = fc.constantFrom<"USD" | "GBP" | "EUR" | "NGN">(
    "USD", "GBP", "EUR", "NGN"
  );

  it("returns the same string for the same inputs called twice", () => {
    fc.assert(
      fc.property(amountArb, currencyArb, (amount, currency) => {
        expect(formatMoney(amount, currency)).toBe(formatMoney(amount, currency));
      })
    );
  });

  it("throws for negative amounts", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1_000_000, max: -1 }),
        (amount) => {
          expect(() => formatMoney(amount, "USD")).toThrow(RangeError);
        }
      )
    );
  });

  it("throws for non-integer amounts", () => {
    expect(() => formatMoney(1.5, "USD")).toThrow(RangeError);
  });
});
