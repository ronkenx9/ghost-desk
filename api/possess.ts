// Vercel Serverless Function: POST /api/possess
// This is the only file allowed to hold provider keys.
// The browser never receives or sends API keys.

import type { VercelRequest, VercelResponse } from "@vercel/node";
import type {
  PossessRequest,
  PossessResponse,
  Plan,
  Draft,
  Moodboard,
} from "../shared/types";
import { assertBriefReady, validatePlan, validateDraft } from "../shared/validators";
import { BLOCKED_TERMS, sanitizeText } from "../server/sanitize";
import { generateObject } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod";
import { RITE_SYSTEM } from "../server/prompts/rite";
import { DRAFTY_SYSTEM } from "../server/prompts/drafty";
import { SMUDGE_SYSTEM } from "../server/prompts/smudge";
import { SCREECH_SYSTEM } from "../server/prompts/screech";
import { getDeskEnrichment } from "../server/mcp/client";

const ALLOWED_ORIGINS = [
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:4173",
].filter(Boolean);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS
  const origin = req.headers.origin ?? "";
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, code: "validation", message: "method not allowed" });
  }

  const body = req.body as PossessRequest;

  // Validate ghostId and intent
  const validGhostIds = ["rite", "drafty", "smudge", "screech", "folio"];
  const validIntents = [
    "rite.plan",
    "drafty.proposal",
    "drafty.email",
    "smudge.board",
    "screech.followup",
    "folio.search",
  ];

  if (!validGhostIds.includes(body?.ghostId) || !validIntents.includes(body?.intent)) {
    return res.status(400).json({
      ok: false,
      code: "validation",
      message: "invalid ghostId or intent",
    } satisfies PossessResponse);
  }

  // Check provider key
  const hasAnthropicKey = !!process.env.ANTHROPIC_API_KEY;
  const hasOpenAIKey = !!process.env.OPENAI_API_KEY;

  if (!hasAnthropicKey && !hasOpenAIKey) {
    return res.status(500).json({
      ok: false,
      code: "config",
      message: "the desk cannot reach the other side (server key missing).",
    } satisfies PossessResponse);
  }

  // Brief validation for plan intent
  if (body.intent === "rite.plan") {
    try {
      assertBriefReady(body.job?.brief);
    } catch {
      return res.status(422).json({
        ok: false,
        code: "empty_brief",
        message: "the brief is silent. paste something in and we will begin.",
      } satisfies PossessResponse);
    }
  }

  // Folio search offline guard
  if (body.intent === "folio.search" && !process.env.BRAVE_API_KEY) {
    return res.status(503).json({
      ok: false,
      code: "offline_catalog",
      message: "the catalog is dark. i won't fabricate a shelf number.",
    } satisfies PossessResponse);
  }

  try {
    const payload = await callModel(body, hasAnthropicKey);

    // Sanitize all string fields in the payload
    const sanitized = sanitizePayload(payload);

    // Blocklist check on output strings
    const blockedFound = containsBlockedTermInPayload(sanitized);
    if (blockedFound) {
      return res.status(422).json({
        ok: false,
        code: "blocked",
        message: "i had to stop. let me try that again in different words.",
      } satisfies PossessResponse);
    }

    return res.status(200).json({
      ok: true,
      ghostId: body.ghostId,
      payload: sanitized,
    } satisfies PossessResponse);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "the séance failed. try again in a moment.";

    // Map known error types — never leak raw messages
    if (message.includes("401") || message.includes("403")) {
      return res.status(500).json({
        ok: false,
        code: "config",
        message: "the desk cannot reach the other side (server key missing).",
      } satisfies PossessResponse);
    }
    if (message.includes("429") || message.includes("5")) {
      return res.status(503).json({
        ok: false,
        code: "provider",
        message: "the line is noisy. try again in a moment.",
      } satisfies PossessResponse);
    }

    console.error("[possess] unhandled error:", err);
    return res.status(500).json({
      ok: false,
      code: "provider",
      message: "the séance failed. the line is noisy. try again in a moment.",
    } satisfies PossessResponse);
  }
}

// ── Zod schemas ───────────────────────────────────────────────────────────────

const PlanStepSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  detail: z.string(),
});

const PlanSchema = z.object({
  goal: z.string().min(1),
  deliverables: z.array(z.string()).min(1),
  steps: z.array(PlanStepSchema).min(1),
  risks: z.array(z.string()),
  questions: z.array(z.string()),
  timeline: z.string(),
  aside: z.string().optional(),
});

const DraftSchema = z.object({
  kind: z.enum(["proposal", "email", "invoice-followup"]),
  subject: z.string().min(1),
  body: z.string().min(1),
  tone: z.enum(["direct", "warm", "firm"]).optional(),
  aside: z.string().optional(),
  status: z.literal("draft"),
  invoiceId: z.string().optional(),
});

const MoodboardSchema = z.object({
  palette: z.array(z.object({ hex: z.string(), name: z.string() })).min(5),
  typography: z.object({
    heading: z.string(),
    body: z.string(),
    notes: z.string(),
  }),
  frames: z.array(z.object({ title: z.string(), notes: z.string() })).min(4),
  direction: z.array(z.string()),
});

// ── Model call ────────────────────────────────────────────────────────────────

function buildJobContext(req: PossessRequest): string {
  const lines: string[] = [
    `Job title: ${req.job.title || "untitled"}`,
    `Client: ${req.job.clientName || "unknown"}`,
    `Brief:\n${req.job.brief || "(no brief)"}`,
  ];
  if (req.job.plan) {
    lines.push(`Existing plan goal: ${req.job.plan.goal}`);
  }
  if (req.tone) {
    lines.push(`Requested tone: ${req.tone}`);
  }
  if (req.invoice) {
    lines.push(
      `Invoice: ${req.invoice.clientName}, amount ${req.invoice.amount} ${req.invoice.currency}, due ${req.invoice.dueOn}, status ${req.invoice.status}`
    );
    if (req.invoice.lastContactOn) {
      lines.push(`Last contact: ${req.invoice.lastContactOn}`);
    }
  }
  return lines.join("\n");
}

async function callModel(
  req: PossessRequest,
  useAnthropic: boolean
): Promise<Plan | Draft | Moodboard> {
  const anthropicModel = "claude-3-5-haiku-20241022";
  const openaiModel = "gpt-4o-mini";

  const provider = useAnthropic
    ? createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
    : createOpenAI({ apiKey: process.env.OPENAI_API_KEY! });

  const model = useAnthropic
    ? provider(anthropicModel)
    : (provider as ReturnType<typeof createOpenAI>)(openaiModel);

  const jobContext = buildJobContext(req);
  // MCP enrichment: call the desk tool to get routing context
  const mcpEnrichment = await getDeskEnrichment(req);
  const enrichedContext = mcpEnrichment
    ? `${mcpEnrichment}\n\n---\n\n${jobContext}`
    : jobContext;

  if (req.intent === "rite.plan") {
    const result = await generateObject({
      model,
      system: RITE_SYSTEM,
      prompt: `Analyse this brief and return a production plan.\n\n${enrichedContext}`,
      schema: PlanSchema,
    });

    const { aside: _aside, ...planFields } = result.object;
    const plan: Plan = {
      ...planFields,
    };

    // aside comes from the model response but is not in the Plan type;
    // we attach it loosely so ghost windows can display it.
    const finalPlan: Plan & { aside?: string } = { ...plan };
    if (_aside) {
      finalPlan.aside = _aside;
    }

    const v = validatePlan(finalPlan);
    if (!v.valid) throw new Error(`plan validation failed: ${v.error}`);
    return finalPlan;
  }

  if (req.intent === "drafty.proposal" || req.intent === "drafty.email") {
    const kind = req.intent === "drafty.proposal" ? "proposal" : "email";
    const result = await generateObject({
      model,
      system: DRAFTY_SYSTEM,
      prompt: `Write a ${kind} from the following job context.\n\n${enrichedContext}`,
      schema: DraftSchema,
    });
    const draft: Draft = {
      ...result.object,
      kind,
      status: "draft",
      tone: req.tone,
    };
    const v = validateDraft(draft);
    if (!v.valid) throw new Error(`draft validation failed: ${v.error}`);
    return draft;
  }

  if (req.intent === "smudge.board") {
    const result = await generateObject({
      model,
      system: SMUDGE_SYSTEM,
      prompt: `Create a moodboard from the following project brief.\n\n${enrichedContext}`,
      schema: MoodboardSchema,
    });
    const board: Moodboard = result.object;
    return board;
  }

  if (req.intent === "screech.followup") {
    const result = await generateObject({
      model,
      system: SCREECH_SYSTEM,
      prompt: `Draft an invoice follow-up email for the following invoice.\n\n${enrichedContext}`,
      schema: DraftSchema,
    });
    const draft: Draft = {
      ...result.object,
      kind: "invoice-followup",
      status: "draft",
      invoiceId: req.invoice?.id,
    };
    const v = validateDraft(draft);
    if (!v.valid) throw new Error(`draft validation failed: ${v.error}`);
    return draft;
  }

  throw new Error("unsupported intent");
}

// ── Sanitize all string fields in payload ─────────────────────────────────────

function sanitizePayload<T>(payload: T): T {
  if (typeof payload === "string") {
    return sanitizeText(payload) as unknown as T;
  }
  if (Array.isArray(payload)) {
    return payload.map((item) => sanitizePayload(item)) as unknown as T;
  }
  if (payload !== null && typeof payload === "object") {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(payload as Record<string, unknown>)) {
      result[k] = sanitizePayload(v);
    }
    return result as T;
  }
  return payload;
}

// ── Blocklist check on payload strings ───────────────────────────────────────

function containsBlockedTermInPayload(payload: unknown): boolean {
  const str = JSON.stringify(payload).toLowerCase();
  return BLOCKED_TERMS.some((term) => str.includes(term.toLowerCase()));
}
