// The single BRANE client. This is the only file in the codebase that may talk
// to a model, and it only ever talks to BRANE_BASE_URL. There is no second
// address and no fallback.
//
// Fail closed: a network error, a timeout, an unexpected status, or an answer
// without BRANE's routing header throws BraneError. HTTP 422 policy_violation
// is a normal outcome (BRANE refused the request) and is returned, not thrown.
//
// Server-side only: it reads BRANE_API_KEY from the environment. The key is
// never logged, never put in an error message and never returned.

import path from "node:path";

export type BraneAction = "allow" | "placeholder" | "local" | "refuse";

/**
 * BRANE's in-house model. Naming it in a request makes BRANE keep that request inside the bank
 * whatever its detectors find (X-Brane-Local-Cause: explicit_local_model); refusals still apply.
 * Used for requests that carry material BRANE earlier kept in-house.
 */
export const IN_HOUSE_MODEL = "vllm:deepseek-v4.1-flash";
export type BraneRoute = "cloud" | "local" | "refused";

export type BraneFailure =
  | "config"
  | "network"
  | "timeout"
  | "missing_routing_header"
  | "unexpected_status"
  | "bad_body"
  | "policy_mismatch"
  | "aborted";

export class BraneError extends Error {
  readonly kind: BraneFailure;
  readonly status: number | null;
  constructor(kind: BraneFailure, message: string, status: number | null = null) {
    super(message);
    this.name = "BraneError";
    this.kind = kind;
    this.status = status;
  }
}

/** The X-Brane-* response headers, parsed. `raw` holds every x-brane-* header as sent. */
export interface BraneEvidence {
  httpStatus: number;
  routedTo: BraneRoute;
  action: BraneAction | "";
  redacted: boolean;
  piiDetected: boolean;
  piiTypes: string[];
  placeholderTypes: string[];
  allowedTypes: string[];
  semanticMatches: string[];
  localCause: string;
  refusedBy: string;
  modelResolved: string;
  raw: Record<string, string>;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatResult {
  /** False when BRANE refused the request (HTTP 422). `answer` is then empty. */
  ok: boolean;
  answer: string;
  /** BRANE's own explanation when it refused. Never model output. */
  refusal: string;
  evidence: BraneEvidence;
  ms: number;
}

export interface Detection {
  label: string;
  sampleText: string;
  detector: string;
  confidence: number;
  action: BraneAction;
}

export interface SemanticMatch {
  code: string;
  name?: string;
  action: BraneAction;
  legalBasis?: string;
  /** e.g. `keyword ("treatment ended")` or `semantic_gpu_judge`. */
  matchedVia?: string;
}

/** POST /policy/test: what BRANE would do with a prompt, without calling a model. */
export interface DryRun {
  decision: { winningAction: BraneAction; route: BraneRoute; httpStatus: number; triggers: string[] };
  detectedCategories: Detection[];
  matchedSemanticCategories: SemanticMatch[];
  promptInjection: { detected: boolean; score: number; source: string } | null;
  /** The exact text a cloud model would receive. Null when nothing would leave (local or refused). */
  outgoingCloudPayloadPreview: string | null;
  simulatedHeaders: Record<string, string>;
  ms: number;
  raw: unknown;
}

export interface BraneOptions {
  /** Override the address. Used only by the tests that prove we stop when BRANE is unreachable. */
  baseUrl?: string;
  timeoutMs?: number;
  /** Cancels the call, e.g. when the browser that asked for the run has gone away. */
  signal?: AbortSignal;
}

let envLoaded = false;

/** Scripts and the Next server both run with cwd = web/, while .env sits in the repo root. */
function loadEnvOnce(): void {
  if (envLoaded) return;
  envLoaded = true;
  if (process.env.BRANE_BASE_URL && process.env.BRANE_API_KEY) return;
  for (const candidate of [".env", "../.env"]) {
    try {
      process.loadEnvFile(path.resolve(/* turbopackIgnore: true */ process.cwd(), candidate));
    } catch {
      // No file there. The check in config() reports what is missing.
    }
  }
}

function config(opts: BraneOptions): { baseUrl: string; key: string } {
  loadEnvOnce();
  const baseUrl = (opts.baseUrl ?? process.env.BRANE_BASE_URL ?? "").replace(/\/+$/, "");
  const key = process.env.BRANE_API_KEY ?? "";
  const hint = "Copy .env.example to .env in the repo root and fill it in.";
  if (!baseUrl) throw new BraneError("config", `BRANE_BASE_URL is not set. ${hint}`);
  if (!key) throw new BraneError("config", `BRANE_API_KEY is not set. ${hint}`);
  return { baseUrl, key };
}

export function teamBuild(): string {
  loadEnvOnce();
  return process.env.TEAM_BUILD ?? "Team-12";
}

const list = (value: string | undefined): string[] =>
  value ? value.split(",").map((x) => x.trim()).filter(Boolean) : [];

function parseEvidence(res: Response): BraneEvidence {
  const raw: Record<string, string> = {};
  res.headers.forEach((value, name) => {
    if (name.toLowerCase().startsWith("x-brane-")) raw[name.toLowerCase()] = value;
  });
  const routedTo = raw["x-brane-routed-to"];
  if (routedTo !== "cloud" && routedTo !== "local" && routedTo !== "refused") {
    throw new BraneError(
      "missing_routing_header",
      `Answer (HTTP ${res.status}) has no valid X-Brane-Routed-To header, so it cannot be shown to come from BRANE. Stopping.`,
      res.status,
    );
  }
  return {
    httpStatus: res.status,
    routedTo,
    action: (raw["x-brane-action"] ?? "") as BraneAction | "",
    redacted: raw["x-brane-redacted"] === "true",
    piiDetected: raw["x-brane-pii-detected"] === "true",
    piiTypes: list(raw["x-brane-pii-types"]),
    placeholderTypes: list(raw["x-brane-placeholder-types"]),
    allowedTypes: list(raw["x-brane-allowed-types"]),
    semanticMatches: list(raw["x-brane-semantic-matches"]),
    localCause: raw["x-brane-local-cause"] ?? "",
    refusedBy: raw["x-brane-refused-by"] ?? "",
    modelResolved: raw["x-brane-model-resolved"] ?? "",
    raw,
  };
}

async function send(
  method: "GET" | "POST" | "PUT",
  endpoint: string,
  body: unknown,
  opts: BraneOptions,
  defaultTimeoutMs: number,
): Promise<{ res: Response; text: string; ms: number }> {
  const { baseUrl, key } = config(opts);
  const started = Date.now();
  // A connection that drops before BRANE answers is tried once more, against the
  // same address. This is not a fallback: there is no other address, a timeout is
  // not retried, and a refusal (HTTP 422) is an answer, never retried.
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${baseUrl}${endpoint}`, {
        method,
        headers: {
          Authorization: `Bearer ${key}`,
          "User-Agent": "team-12-loan-file-agent/1.0",
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: opts.signal
          ? AbortSignal.any([AbortSignal.timeout(opts.timeoutMs ?? defaultTimeoutMs), opts.signal])
          : AbortSignal.timeout(opts.timeoutMs ?? defaultTimeoutMs),
        cache: "no-store",
        redirect: "error",
      });
      const text = await res.text();
      return { res, text, ms: Date.now() - started };
    } catch (err) {
      if (opts.signal?.aborted) throw new BraneError("aborted", "The run was cancelled.");
      const name = err instanceof Error ? err.name : "";
      if (name === "TimeoutError" || name === "AbortError") {
        throw new BraneError("timeout", `BRANE did not answer ${method} ${endpoint} in time. Stopping.`);
      }
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      const cause = err instanceof Error && err.cause instanceof Error ? `: ${err.cause.message}` : "";
      throw new BraneError("network", `BRANE is unreachable (${method} ${endpoint}${cause}). Stopping.`);
    }
  }
}

function json<T>(text: string, what: string, status: number): T {
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new BraneError("bad_body", `${what} is not JSON (HTTP ${status})`, status);
  }
}

/**
 * One chat completion through BRANE. Returns the answer and BRANE's evidence.
 * A refusal (HTTP 422) comes back as { ok: false }. Anything that cannot be
 * shown to have passed BRANE's check throws.
 */
export async function chat(
  messages: ChatMessage[],
  opts: BraneOptions & { model?: string } = {},
): Promise<ChatResult> {
  const { res, text, ms } = await send(
    "POST",
    "/chat/completions",
    { model: opts.model ?? "auto", messages },
    opts,
    90_000,
  );

  if (res.status !== 200 && res.status !== 422) {
    throw new BraneError(
      "unexpected_status",
      `BRANE answered HTTP ${res.status} to a chat request. Stopping.`,
      res.status,
    );
  }

  const evidence = parseEvidence(res);

  if (res.status === 422) {
    if (evidence.routedTo !== "refused") {
      throw new BraneError("unexpected_status", "HTTP 422 without a refused route. Stopping.", 422);
    }
    let refusal = "";
    try {
      const body = JSON.parse(text) as { error?: { message?: string } | string; message?: string };
      refusal =
        (typeof body.error === "string" ? body.error : body.error?.message) ?? body.message ?? "";
    } catch {
      refusal = "";
    }
    return { ok: false, answer: "", refusal, evidence, ms };
  }

  if (evidence.routedTo === "refused") {
    throw new BraneError("unexpected_status", "HTTP 200 with a refused route. Stopping.", 200);
  }
  const body = json<{ choices?: { message?: { content?: string } }[] }>(text, "Chat answer", 200);
  const answer = body.choices?.[0]?.message?.content;
  if (typeof answer !== "string") {
    throw new BraneError("bad_body", "Chat answer has no message content", 200);
  }
  return { ok: true, answer, refusal: "", evidence, ms };
}

/** Dry run: detections, decision and the exact cloud payload. No model is called. */
export async function policyTest(prompt: string, opts: BraneOptions = {}): Promise<DryRun> {
  const { res, text, ms } = await send(
    "POST",
    "/policy/test",
    { prompt, executeCompletion: false },
    opts,
    45_000,
  );
  if (res.status !== 200) {
    throw new BraneError("unexpected_status", `Dry run answered HTTP ${res.status}`, res.status);
  }
  const body = json<Omit<DryRun, "ms" | "raw">>(text, "Dry run", 200);
  if (!body.decision || typeof body.decision.route !== "string") {
    throw new BraneError("bad_body", "Dry run answer has no decision", 200);
  }
  return {
    decision: body.decision,
    detectedCategories: body.detectedCategories ?? [],
    matchedSemanticCategories: body.matchedSemanticCategories ?? [],
    promptInjection: body.promptInjection ?? null,
    outgoingCloudPayloadPreview: body.outgoingCloudPayloadPreview ?? null,
    simulatedHeaders: body.simulatedHeaders ?? {},
    ms,
    raw: body,
  };
}

// Policy administration. Not model calls, but kept here so one file knows the address.

export interface SemanticCategory {
  code: string;
  name: string;
  description: string;
  keywords: string[];
  legalBasis: string;
  action: "local" | "refuse";
}

export interface BranePolicy {
  routingMode: string;
  piiSensitivity: string;
  categories: Record<string, BraneAction>;
  semanticCategories: SemanticCategory[];
}

export interface BranePolicyState extends BranePolicy {
  team?: string;
  summary?: Record<string, unknown>;
  updatedAt?: string | null;
}

/** What differs between the policy we sent and the one BRANE reports. Empty means it took. */
export function policyDifferences(want: BranePolicy, live: BranePolicyState): string[] {
  const diff: string[] = [];
  if (live.routingMode !== want.routingMode) diff.push(`routingMode: live ${live.routingMode}, wanted ${want.routingMode}`);
  if (live.piiSensitivity !== want.piiSensitivity) diff.push(`piiSensitivity: live ${live.piiSensitivity}, wanted ${want.piiSensitivity}`);
  for (const label of new Set([...Object.keys(want.categories), ...Object.keys(live.categories)])) {
    if (live.categories[label] !== want.categories[label]) {
      diff.push(`${label}: live ${live.categories[label] ?? "missing"}, wanted ${want.categories[label] ?? "missing"}`);
    }
  }
  const liveSemantic = new Map(live.semanticCategories.map((s) => [s.code, s]));
  for (const rule of want.semanticCategories) {
    const got = liveSemantic.get(rule.code);
    if (!got) diff.push(`semantic ${rule.code}: missing on BRANE`);
    else {
      if (got.action !== rule.action) diff.push(`semantic ${rule.code}: live ${got.action}, wanted ${rule.action}`);
      if (got.description !== rule.description) diff.push(`semantic ${rule.code}: description differs`);
      if (JSON.stringify(got.keywords ?? []) !== JSON.stringify(rule.keywords)) diff.push(`semantic ${rule.code}: keywords differ`);
    }
    liveSemantic.delete(rule.code);
  }
  for (const code of liveSemantic.keys()) diff.push(`semantic ${code}: on BRANE but not in the file`);
  return diff;
}

export async function getPolicy(opts: BraneOptions = {}): Promise<BranePolicyState> {
  const { res, text } = await send("GET", "/policy", undefined, opts, 20_000);
  if (res.status !== 200) {
    throw new BraneError("unexpected_status", `GET /policy answered HTTP ${res.status}`, res.status);
  }
  return json<BranePolicyState>(text, "Policy", 200);
}

export async function putPolicy(policy: BranePolicy, opts: BraneOptions = {}): Promise<BranePolicyState> {
  const { res, text } = await send("PUT", "/policy", policy, opts, 30_000);
  if (res.status !== 200) {
    throw new BraneError(
      "unexpected_status",
      `PUT /policy answered HTTP ${res.status}: ${text.slice(0, 300)}`,
      res.status,
    );
  }
  return json<BranePolicyState>(text, "Policy", 200);
}
