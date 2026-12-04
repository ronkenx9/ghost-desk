// Copy and export helpers for plans and drafts.
// No network, no side effects beyond clipboard and file download.

import type { Plan, Draft } from "@shared/types";

/**
 * Copy text to the clipboard. Returns true on success, false if the
 * Clipboard API is unavailable or permission is denied.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback: execCommand (older browsers, some iframe sandboxes)
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

/**
 * Trigger a browser download of text as a file.
 * The filename should include the extension (.md or .txt).
 */
export function downloadText(text: string, filename: string): void {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Revoke shortly after to free memory
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Format a Plan as a markdown document suitable for sharing with a client.
 */
export function planToMarkdown(plan: Plan, jobTitle: string): string {
  const lines: string[] = [];

  lines.push(`# ${jobTitle} — Project Plan`);
  lines.push("");

  lines.push("## Goal");
  lines.push(plan.goal);
  lines.push("");

  lines.push("## Deliverables");
  for (const d of plan.deliverables) {
    lines.push(`- ${d}`);
  }
  lines.push("");

  lines.push("## Steps");
  const sortedSteps = [...plan.steps].sort((a, b) => a.order - b.order);
  for (let i = 0; i < sortedSteps.length; i++) {
    const step = sortedSteps[i];
    lines.push(`${i + 1}. **${step.title}** — ${step.detail}`);
  }
  lines.push("");

  if (plan.risks.length > 0) {
    lines.push("## Risks");
    for (const r of plan.risks) {
      lines.push(`- ${r}`);
    }
    lines.push("");
  }

  if (plan.questions.length > 0) {
    lines.push("## Questions for the client");
    for (const q of plan.questions) {
      lines.push(`- ${q}`);
    }
    lines.push("");
  }

  lines.push("## Timeline");
  lines.push(plan.timeline);

  return lines.join("\n");
}

/**
 * Format a Draft as a plain-text document suitable for pasting into an email
 * client or document.
 */
export function draftToMarkdown(draft: Draft): string {
  return `Subject: ${draft.subject}\n\n${draft.body}`;
}
