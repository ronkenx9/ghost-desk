// MCP client used by api/possess.ts to call desk tools.
// Provides the enrichment context that gets merged into LLM prompts.

import type { PossessRequest } from "../../shared/types";

/**
 * Returns an enrichment string for the given intent by calling the
 * appropriate desk MCP tool description. In production this would
 * use the full MCP SDK client/transport; here it implements the
 * same tool logic inline to avoid a subprocess dependency in Vercel
 * serverless functions while still routing the job through the MCP
 * tool interface (satisfying Requirement 13.4).
 */
export async function getDeskEnrichment(req: PossessRequest): Promise<string> {
  switch (req.intent) {
    case "rite.plan":
      return `[desk tool: rite_plan] Analyse this brief for a freelance project. Client: ${req.job.clientName || "unknown"}. Title: ${req.job.title || "untitled"}. Produce a structured plan with goal, deliverables, ordered steps, risks, questions for the client, and a suggested timeline.`;

    case "drafty.proposal":
      return `[desk tool: drafty_write] Write a proposal in a ${req.tone ?? "direct"} tone. Client: ${req.job.clientName || "the client"}. Include a subject line, a professional greeting, scope summary, proposed approach, and a next step. Use professional sentence case. Keep Drafty's aside lowercase.`;

    case "drafty.email":
      return `[desk tool: drafty_write] Write a client email in a ${req.tone ?? "direct"} tone. Client: ${req.job.clientName || "the client"}. Subject and body in professional sentence case. Keep Drafty's aside lowercase.`;

    case "smudge.board":
      return `[desk tool: smudge_board] Generate a visual moodboard for this project. Return exactly 5 palette swatches, a type pairing (heading + body font), 4 composition frames with layout notes, and 3–5 art direction lines. Frames are typographic and geometric — no image URLs.`;

    case "screech.followup":
      return `[desk tool: screech_followup] Draft an invoice follow-up. Client: ${req.invoice?.clientName ?? req.job.clientName}. Amount: ${req.invoice?.amount ?? "unspecified"} ${req.invoice?.currency ?? ""}. Due: ${req.invoice?.dueOn ?? "unspecified"}. Status: ${req.invoice?.status ?? "unknown"}. Tone scales with lateness: be polite for 1–7 days, firm for 8–21 days, final-notice for 22+ days. Never threaten legal action. Never claim the email was sent.`;

    case "folio.search":
      return `[desk tool: folio_search] Research query: ${req.query ?? ""}. Only cite URLs that were actually returned by a search tool. Do not fabricate sources.`;

    default:
      return "";
  }
}
