// Client-side wrapper for POST /api/possess.
// Never sends API keys — those stay on the server.

import type { PossessRequest, PossessResponse } from "@shared/types";

const POSSESS_URL = "/api/possess";
const TIMEOUT_MS = 28_000;

export class PossessError extends Error {
  constructor(
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "PossessError";
  }
}

export async function possess(request: PossessRequest): Promise<PossessResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(POSSESS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    const data: PossessResponse = await response.json();
    return data;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return {
        ok: false,
        code: "provider",
        message: "the line is noisy. try again in a moment.",
      };
    }
    return {
      ok: false,
      code: "provider",
      message: "the séance failed. the line is noisy. try again in a moment.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
