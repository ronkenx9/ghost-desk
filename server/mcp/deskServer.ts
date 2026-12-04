// Local desk MCP server — exposes ghost jobs as MCP tools.
// Routes ghost jobs through this interface so the
// "desktop as MCP host" story is demonstrable (Requirement 13.2, 13.4).
//
// Run as a standalone stdio server: `node server/mcp/deskServer.ts`
// Called from api/possess.ts via server/mcp/client.ts (inline adapter).

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

export const deskServer = new Server(
  { name: "ghost-desk", version: "0.1.0" },
  { capabilities: { tools: {} } }
);

deskServer.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "rite_plan",
      description:
        "Turn a messy freelance brief into a structured project plan with goal, deliverables, steps, risks, questions, and timeline.",
      inputSchema: {
        type: "object" as const,
        properties: {
          brief: { type: "string", description: "The raw client brief text." },
          jobTitle: { type: "string", description: "The job title." },
          clientName: { type: "string", description: "The client name." },
        },
        required: ["brief"],
      },
    },
    {
      name: "drafty_write",
      description: "Write a client proposal or email from a job context.",
      inputSchema: {
        type: "object" as const,
        properties: {
          kind: { type: "string", enum: ["proposal", "email"] },
          jobTitle: { type: "string" },
          clientName: { type: "string" },
          brief: { type: "string" },
          planGoal: { type: "string" },
          tone: { type: "string", enum: ["direct", "warm", "firm"] },
        },
        required: ["kind", "brief"],
      },
    },
    {
      name: "smudge_board",
      description:
        "Generate a visual moodboard direction from a job brief: palette, type pairing, composition frames, art direction.",
      inputSchema: {
        type: "object" as const,
        properties: {
          brief: { type: "string" },
          jobTitle: { type: "string" },
          notes: { type: "string", description: "Optional extra direction notes." },
        },
        required: ["brief"],
      },
    },
    {
      name: "screech_followup",
      description:
        "Draft a polite but firm invoice follow-up email. Tone scales with days overdue. Never sends mail.",
      inputSchema: {
        type: "object" as const,
        properties: {
          clientName: { type: "string" },
          amountFormatted: { type: "string" },
          daysOverdue: { type: "number" },
          invoiceId: { type: "string" },
        },
        required: ["clientName", "daysOverdue"],
      },
    },
  ],
}));

deskServer.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const a = (args ?? {}) as Record<string, unknown>;

  switch (name) {
    case "rite_plan":
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              tool: "rite_plan",
              enrichment: `Analyse this brief for a freelance project. Client: ${String(a.clientName ?? "unknown")}. Title: ${String(a.jobTitle ?? "untitled")}.`,
              brief: String(a.brief ?? ""),
            }),
          },
        ],
      };
    case "drafty_write":
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              tool: "drafty_write",
              enrichment: `Write a ${String(a.kind)} in a ${String(a.tone ?? "direct")} tone for ${String(a.clientName ?? "the client")}.`,
            }),
          },
        ],
      };
    case "smudge_board":
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              tool: "smudge_board",
              enrichment: "Generate a moodboard with palette, type, frames, and art direction.",
              notes: String(a.notes ?? ""),
            }),
          },
        ],
      };
    case "screech_followup":
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              tool: "screech_followup",
              enrichment: `Draft a follow-up for ${String(a.clientName)}. ${String(a.daysOverdue)} days overdue. Amount: ${String(a.amountFormatted ?? "unspecified")}.`,
            }),
          },
        ],
      };
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// Start the server when run directly
async function main() {
  const transport = new StdioServerTransport();
  await deskServer.connect(transport);
  console.error("[desk-mcp] server running on stdio");
}

main().catch(console.error);
