// Shared plumbing for the streaming route handlers. Server-side only.
//
// Fail closed: when the BRANE client throws, the stream ends with an "error" event
// and "done" (status "stopped"). Nothing is retried elsewhere. Error texts are fixed:
// an error from the client can name the address it tried, and that comes from .env.

import { BraneError, getPolicy, policyDifferences } from "./brane";
import { findLoanFile, loadRulebook, parseLoanFile, readLoanFile, runAgent, type LoanFile, type LogRow, type RunResult } from "./agent";
import { getRun, saveRun } from "./run-store";
import type { AuditRow, ErrorKind, Outcome, RanOn, RunEvent } from "./run-events";

export const RAN_ON: Record<"cloud" | "local" | "none", RanOn> = { cloud: "cloud", local: "in-house", none: "none" };

const STOPPED: Record<string, { kind: ErrorKind; message: string }> = {
  network: { kind: "brane_unreachable", message: "BRANE could not be reached. The run was stopped and nothing was sent anywhere else." },
  timeout: { kind: "brane_timeout", message: "BRANE did not answer in time. The run was stopped and nothing was sent anywhere else." },
  missing_routing_header: { kind: "brane_unverified", message: "An answer arrived that cannot be shown to come from BRANE. It was discarded and the run was stopped." },
  aborted: { kind: "cancelled", message: "The run was cancelled." },
  config: { kind: "brane_error", message: "BRANE is not set up. Copy .env.example to .env in the repo root, fill in BRANE_API_KEY and restart the app. Nothing was sent." },
  policy_mismatch: { kind: "brane_error", message: "The BRANE policy on this key is not this repo's rulebook, so its rules would not hold. Put it on BRANE with `pnpm --dir web exec tsx scripts/policy.ts push` and read again. Nothing was sent." },
};
const KEY_REJECTED = { kind: "brane_error" as const, message: "BRANE rejected the API key. Check BRANE_API_KEY in .env and restart the app. Nothing was sent." };
const OTHER_STOP = { kind: "brane_error" as const, message: "The run was stopped because of an unexpected answer or an internal error. Nothing was sent anywhere else." };

export const bad = (status: number, kind: ErrorKind, error: string) => Response.json({ error, kind }, { status });

export const auditRow = (row: LogRow): AuditRow => ({ ...row });

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** The application's file, or a ready 400/404 answer. */
export function loadApplication(applicationId: unknown): { fileText: string; file: LoanFile } | Response {
  if (typeof applicationId !== "string" || !/^[A-Za-z0-9-]{1,40}$/.test(applicationId)) {
    return bad(400, "bad_request", "applicationId is missing or malformed.");
  }
  const fileName = findLoanFile(applicationId);
  if (!fileName) return bad(404, "not_found", `There is no application ${applicationId}.`);
  const fileText = readLoanFile(fileName);
  return { fileText, file: parseLoanFile(fileText) };
}

export interface StreamTools {
  send: (event: RunEvent) => void;
  /** Milliseconds since the stream started. */
  at: () => number;
  signal: AbortSignal;
  counts: Record<Outcome, number>;
}

/** An NDJSON response. `work` sends events; "done" is added here if `work` throws. */
export function ndjson(request: Request, work: (tools: StreamTools) => Promise<void>): Response {
  const started = Date.now();
  const at = () => Date.now() - started;
  const counts: Record<Outcome, number> = { shared: 0, hidden: 0, kept: 0, withheld: 0 };
  const abort = new AbortController();
  request.signal.addEventListener("abort", () => abort.abort(), { once: true });
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const send = (event: RunEvent) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        } catch {
          open = false; // the browser went away
          abort.abort();
        }
      };
      try {
        await work({ send, at, signal: abort.signal, counts });
      } catch (err) {
        const keyRejected = err instanceof BraneError && (err.status === 401 || err.status === 403);
        const stop = keyRejected ? KEY_REJECTED : err instanceof BraneError ? (STOPPED[err.kind] ?? OTHER_STOP) : OTHER_STOP;
        if (!(err instanceof BraneError)) console.error("[api] stream failed:", err instanceof Error ? err.name : "error");
        send({ type: "error", at: at(), kind: stop.kind, message: stop.message });
        send({ type: "done", at: at(), status: "stopped", totalMs: at(), counts, log: [] });
      } finally {
        if (open) {
          try {
            controller.close();
          } catch {
            // already closed by the browser
          }
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}

/**
 * Stops before any passage is sent unless the policy live on BRANE is the one in policy/policy.json.
 * The key may belong to another team, or the policy may have been opened for a "before" run.
 */
export async function assertLivePolicy(signal: AbortSignal): Promise<void> {
  const differences = policyDifferences(loadRulebook().brane, await getPolicy({ signal }));
  if (differences.length > 0) {
    throw new BraneError("policy_mismatch", `The live BRANE policy differs from policy/policy.json in ${differences.length} place(s).`);
  }
}

const STANDARD_REQUEST = "Summarise this file and list what is missing for the decision.";

/**
 * The run a question or draft works from. Normally the one /api/run stored. After a
 * server restart there is none, so the file is read again first (through BRANE, as always).
 */
export async function storedRun(applicationId: string, fileText: string, tools: StreamTools): Promise<RunResult | null> {
  // A question or a draft sends file text too, so the policy is checked here as well.
  await assertLivePolicy(tools.signal);
  const existing = getRun(applicationId);
  if (existing) return existing;
  tools.send({ type: "preparing", at: tools.at(), message: "Reading the file first. This takes about 45 seconds." });
  const result = await runAgent(fileText, STANDARD_REQUEST, { brane: { signal: tools.signal } });
  if (result.status !== "ready_for_review") return null;
  saveRun(result);
  return result;
}
