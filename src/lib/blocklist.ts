// Trademark blocklist — case-insensitive word-boundary matching.
// Apply to any string that will be rendered in the UI.
// Keep the blocked terms here only. Do not display this list in the UI.

const BLOCKED_TERMS: string[] = [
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

function buildPattern(term: string): RegExp {
  return new RegExp(`\\b${escapeForRegex(term)}\\b`, "gi");
}

/**
 * Returns true if the string contains any blocked term.
 * Case-insensitive.
 */
export function containsBlockedTerm(input: string): boolean {
  return BLOCKED_TERMS.some((term) => buildPattern(term).test(input));
}

/**
 * Strips blocked terms from a string, replacing each match with an empty
 * string and trimming excess whitespace. Logs a warning in development.
 */
export function sanitizeVisibleText(input: string): string {
  let result = input;
  for (const term of BLOCKED_TERMS) {
    const pattern = buildPattern(term);
    if (pattern.test(result)) {
      if (import.meta.env.DEV) {
        console.warn(`[ghost-desk] blocked term stripped: "${term}"`);
      }
      result = result.replace(pattern, "");
    }
  }
  // Collapse multiple spaces left by removal
  return result.replace(/  +/g, " ").trim();
}

export { BLOCKED_TERMS };
