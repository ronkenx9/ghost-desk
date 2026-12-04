// Server-side sanitize — mirrors the client lib but runs on the server.
// Both sides import BLOCKED_TERMS from here (or the shared list must be kept in sync).

export const BLOCKED_TERMS: string[] = [
  "clippy",
  "microsoft paint",
  "ms paint",
  "mspaint",
  "windows xp",
  "windows 95",
  "windows 98",
  "windows me",
  "windows 2000",
  "windows vista",
  "outlook express",
  "microsoft outlook",
  "ask jeeves",
  "jeeves",
  "cortana",
  "bonzi buddy",
  "bonzi",
  "office assistant",
  "paperclip assistant",
  "flying windows",
];

function escapeForRegex(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function sanitizeText(input: string): string {
  let result = input;
  for (const term of BLOCKED_TERMS) {
    const pattern = new RegExp(`\\b${escapeForRegex(term)}\\b`, "gi");
    result = result.replace(pattern, "");
  }
  return result.replace(/  +/g, " ").trim();
}
