// The contract between the screen and the agent. No imports, safe in client
// components. The server side (/api/run, /api/applications) builds exactly these
// shapes; the key and everything else from .env stay on the server.
//
//   POST /api/run           { applicationId, request }      ->  NDJSON, one RunEvent per line
//   POST /api/ask           { applicationId, question }     ->  NDJSON: [preparing] answer done
//   POST /api/draft         { applicationId, reviewer }     ->  NDJSON: [preparing] draft done
//   POST /api/outbox        { applicationId, message, reviewer }  ->  JSON OutboxEvent (a person sent the message)
//   GET  /api/outbox?applicationId=...                      ->  { outbox: OutboxEvent[] }
//   GET  /api/applications                                  ->  { applications, rules }
//
// Order of a run's events:
//   started -> request | refused -> piece (one per piece, in the order BRANE answers,
//   not in id order) -> check -> affordability -> findings -> basis -> done
// "error" can come at any point and is followed by "done" with status "stopped".
// "done" is always the last event of a stream, also when the helper has to make it up
// itself (network failure, HTTP error, cancelled).
//
// The agent may calculate and point things out. It never rates, scores, ranks or
// recommends, and it never sends anything: a message is drafted, a person sends it.
//
// Contract change, 20 Nov 2026 (the agent judges what a typed text asks for):
//   AnswerEvent  + intent: "question" | "customer_message" | "other_action"   always set
//                + status "offer"   the officer asked for a message to the customer about missing
//                                   documents. Nothing was drafted. `offer.documents` lists what a
//                                   draft would ask for; call /api/draft only after "Draft it".
//                + status "cannot"  the officer asked for another action; `text` says so.
//                + offer?: { action: "customer_message"; documents: string[] }   set with "offer"
//                A BRANE refusal wins over everything and comes with intent "question",
//                because no model ran and nobody judged the text.
//                If a message is asked for and no document is missing: status "answered".
//   DraftEvent   + why, law   so a refused draft can show its reason like a refused answer
//   Send any typed text to /api/ask. Do not route by keywords in the browser.

/** What happened to one piece of the file, in the loan officer's words. */
export type Outcome = "shared" | "hidden" | "kept" | "withheld";
export type Country = "DE" | "NL";
/** "in-house" is BRANE's local model, inside the bank. "none": no model saw it. */
export type RanOn = "cloud" | "in-house" | "none";

export interface ApplicationSummary {
  id: string;
  applicant: string;
  initials: string;
  loan: string;
  purpose: string;
  country: Country;
  received: string;
  /** Set for files a loan officer already closed. */
  decided?: { status: "approved" | "rejected"; at: string; reason?: string };
}

/** One application as the bank holds it, for showing the file before the agent has read it. */
export interface LoanFileView extends ApplicationSummary {
  /** The file cut into the passages the agent sends one by one. */
  pieces: PlannedPiece[];
  /** From "Documents on file". Read by plain code, never sent to a model. */
  documents: { name: string; provided: boolean }[];
}

/** One rule of the rulebook (policy/policy.json): R1 to R11, plus PG for BRANE's own injection guard. */
export interface RuleInfo {
  id: string;
  /** Short name of the data the rule covers. */
  data: string;
  /** What happens, in the officer's words, e.g. "Hidden behind a placeholder". */
  action: string;
  why: string;
  law: Record<Country, string>;
}

/** A run of text, or a value together with the placeholder BRANE sent instead. */
export type Part = string | { value: string; token: string };

export interface PlannedPiece {
  id: number;
  /** e.g. "Advisor note, line 2". */
  label: string;
  section: string;
  /** The text as held in the file. */
  text: string;
}

export interface StartedEvent {
  type: "started";
  /** Milliseconds since the run started. On every event. */
  at: number;
  runId: string;
  application: ApplicationSummary;
  request: string;
  policyVersion: string;
  rules: RuleInfo[];
  /** Every piece the file was split into, before any of them is sent. */
  pieces: PlannedPiece[];
}

/** BRANE accepted the officer's request. The pieces follow. */
export interface RequestEvent {
  type: "request";
  at: number;
  ms: number;
  ranOn: RanOn;
}

/** BRANE refused the officer's request itself. No part of the file was sent. "done" follows. */
export interface RefusedEvent {
  type: "refused";
  at: number;
  ms: number;
  rule: string;
  why: string;
  law: string;
  message: string;
}

export interface PieceEvent extends PlannedPiece {
  type: "piece";
  at: number;
  outcome: Outcome;
  /** Rule that explains the outcome. */
  rule: string;
  /** All rules BRANE's reasons map to; `rule` is the first. */
  rules: string[];
  why: string;
  /** Legal source for this file's country. */
  law: string;
  /** The text cut into plain runs and hidden values, for showing value and placeholder side by side. */
  parts: Part[];
  /** The placeholders BRANE used in this piece, e.g. { token: "PERSON_REF_1", value: "Lisa Becker" }. */
  placeholders: { token: string; value: string }[];
  ranOn: RanOn;
  /** e.g. "claude-haiku-5.5" or "deepseek-v4.1-flash". Empty when withheld. */
  model: string;
  /** How long BRANE took to answer for this piece. */
  ms: number;
  /** Exactly what the cloud model received for this piece. Null when nothing left the bank. */
  sentToCloud: string | null;
  /** Facts the model extracted from the piece. Empty when withheld. */
  facts: { field: string; value: string }[];
  /** BRANE's reasons as codes, e.g. "category:HEALTH_DATA->refuse". Never a protected value. */
  reasons: string[];
  /** The X-Brane-* response headers of the real call for this piece, as BRANE sent them. Codes only, no values. */
  headers: Record<string, string>;
}

export interface CheckEvent {
  type: "check";
  at: number;
  ms: number;
  /** Checklist items and documents that are missing. Plain code, no model. */
  missing: string[];
  /** Only the documents; this is what a message to the customer asks for. */
  missingDocuments: string[];
}

export interface MoneyLine {
  label: string;
  /** Whole euros a month. */
  amount: number;
  /** Label of the piece the figure was read from. */
  source: string;
  pieceId: number | null;
}

/**
 * Affordability arithmetic, done by plain code on the pieces BRANE did not refuse.
 * No model, and figures only: there is no rating in it and the screen must not add one.
 */
export interface AffordabilityEvent {
  type: "affordability";
  at: number;
  ms: number;
  income: MoneyLine[];
  incomeTotal: number | null;
  outgoings: MoneyLine[];
  outgoingsTotal: number;
  /** Estimate: loan amount divided by months, without interest. Null when amount or term is unknown. */
  instalment: { amount: number; loanAmount: number; months: number; source: string } | null;
  /** Income minus outgoings minus the estimated instalment. Null when a figure is missing. */
  left: number | null;
  /** How the figures were arrived at. Show them with the figures. */
  assumptions: string[];
  /** The same arithmetic as ready sentences. */
  lines: string[];
}

export interface Finding {
  kind: "contradiction" | "question";
  text: string;
  /** The pieces of the file it comes from. */
  sources: { pieceId: number; label: string }[];
}

/** Contradictions and open questions the model found between pieces of the file. */
export interface FindingsEvent {
  type: "findings";
  at: number;
  ms: number;
  findings: Finding[];
  /** "in-house" whenever one of the facts may not leave the bank. */
  ranOn: RanOn;
  model: string;
  rule: string;
}

/** The finished analysis: the same blocks on every run. */
export interface BasisEvent {
  type: "basis";
  at: number;
  ms: number;
  /** The facts, grouped by plain code. The last row is always "Missing". Each row names the pieces it comes from. */
  rows: { label: string; value: string; sources: string[] }[];
  /** The texts of the open questions among the findings. */
  openQuestions: string[];
  /** One sentence on what was withheld, or "". */
  leftOut: string;
  withheld: { pieceId: number; label: string; rule: string }[];
  /** Where the basis was drafted. "in-house" whenever one of the facts may not leave the bank. */
  ranOn: RanOn;
  model: string;
  rule: string;
}

/** The stored run is missing (server restarted), so the file is being read again first. Takes about 20 s. */
export interface PreparingEvent {
  type: "preparing";
  at: number;
  message: string;
}

/** The answer to a question about one application. */
export interface AnswerEvent {
  type: "answer";
  at: number;
  ms: number;
  applicationId: string;
  question: string;
  /**
   * What the agent took the typed text to be. Judged by the model in the same BRANE call that answers.
   * On a BRANE refusal no model ran, so this is "question".
   */
  intent: "question" | "customer_message" | "other_action";
  /**
   * answered: text and sources are set. not_found: the passages the assistant may use do not hold the answer.
   * refused: BRANE refused the text (rule says why, e.g. R10 for a request to decide, R5 for a tax ID).
   * no_view: the model's answer was a verdict and plain code dropped it.
   * offer: intent customer_message. Nothing was drafted or sent; `offer` says what a draft would ask for.
   * cannot: intent other_action. The agent does not do that here; `text` says what it can do.
   */
  status: "answered" | "not_found" | "refused" | "no_view" | "offer" | "cannot";
  /** Set with status "offer". The screen shows "Draft it" and only then calls /api/draft. */
  offer?: { action: "customer_message"; documents: string[] };
  /** Always set: the answer, or a sentence saying why there is none, what is offered, or what cannot be done. */
  text: string;
  /** What the answer rests on. pieceId is null for "Affordability arithmetic" and "Missing documents". */
  sources: { pieceId: number | null; label: string }[];
  rule: string;
  why: string;
  law: string;
  ranOn: RanOn;
  model: string;
  audit: AuditRow;
}

/** A message to the customer asking for the missing documents. A draft only: nothing was sent. */
export interface DraftEvent {
  type: "draft";
  at: number;
  ms: number;
  applicationId: string;
  /** drafted: text is ready to edit. nothing_missing: no document to ask for. refused: BRANE refused the request. */
  status: "drafted" | "nothing_missing" | "refused";
  to: string;
  subject: string;
  /** The whole message, subject line included. */
  text: string;
  /** "template": the model's draft failed a check and plain code wrote the message instead. */
  source: "model" | "template";
  documents: string[];
  /** What the cloud model saw instead of the real values, e.g. PERSON_REF_1 for the customer's name. */
  placeholders: { token: string; value: string }[];
  sentToCloud: string | null;
  ranOn: RanOn;
  model: string;
  rule: string;
  /** Why the rule applies and its legal source, as on an answer. Empty for "nothing_missing". */
  why: string;
  law: string;
  audit: AuditRow;
}

/** A person sent a message. Recorded in the server's memory and the audit trail; no e-mail, no network call. */
export interface OutboxEvent {
  type: "outbox";
  id: string;
  applicationId: string;
  to: string;
  message: string;
  sentBy: string;
  /** ISO time. */
  sentAt: string;
  audit: AuditRow;
}

export type ErrorKind =
  | "brane_unreachable"
  | "brane_timeout"
  | "brane_unverified"
  | "brane_error"
  | "cancelled"
  | "bad_request"
  | "not_found"
  | "http"
  | "network";

/** The run stopped. Nothing was retried elsewhere. "done" with status "stopped" follows. */
export interface ErrorEvent {
  type: "error";
  at: number;
  kind: ErrorKind;
  message: string;
}

export interface AuditRow {
  time: string;
  step: string;
  pieceId: number | null;
  rule: string;
  braneAction: string;
  routedTo: string;
  outcome: string;
  detail: string;
  ms: number | null;
}

export interface DoneEvent {
  type: "done";
  at: number;
  /** "ready_for_review": the officer decides now. The agent never does. "answered" / "drafted" end the two small streams. */
  status: "ready_for_review" | "request_refused" | "stopped" | "answered" | "drafted";
  totalMs: number;
  counts: Record<Outcome, number>;
  /** Audit rows of the run: codes and rule ids only, no protected values. */
  log: AuditRow[];
}

export type RunEvent =
  | StartedEvent
  | RequestEvent
  | RefusedEvent
  | PieceEvent
  | CheckEvent
  | AffordabilityEvent
  | FindingsEvent
  | BasisEvent
  | PreparingEvent
  | AnswerEvent
  | DraftEvent
  | ErrorEvent
  | DoneEvent;

const EMPTY_COUNTS: Record<Outcome, number> = { shared: 0, hidden: 0, kept: 0, withheld: 0 };

async function stream(path: string, body: unknown, onEvent: (event: RunEvent) => void, signal?: AbortSignal): Promise<void> {
  const started = Date.now();
  let finished = false;
  const deliver = (event: RunEvent) => {
    if (finished) return;
    if (event.type === "done") finished = true;
    onEvent(event);
  };
  const stop = (kind: ErrorKind, message: string) => {
    const at = Date.now() - started;
    deliver({ type: "error", at, kind, message });
    deliver({ type: "done", at, status: "stopped", totalMs: at, counts: { ...EMPTY_COUNTS }, log: [] });
  };

  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    if (!response.ok || !response.body) {
      let message = `The server answered ${response.status}.`;
      let kind: ErrorKind = "http";
      try {
        const answer = (await response.json()) as { error?: string; kind?: ErrorKind };
        if (answer.error) message = answer.error;
        if (answer.kind) kind = answer.kind;
      } catch {
        // Not JSON; keep the status line.
      }
      stop(kind, message);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newline = buffer.indexOf("\n");
      while (newline >= 0) {
        const line = buffer.slice(0, newline).trim();
        buffer = buffer.slice(newline + 1);
        if (line) deliver(JSON.parse(line) as RunEvent);
        newline = buffer.indexOf("\n");
      }
    }
    const rest = buffer.trim();
    if (rest) deliver(JSON.parse(rest) as RunEvent);
    if (!finished) stop("network", "The connection closed before the run finished.");
  } catch (err) {
    if (signal?.aborted) stop("cancelled", "The run was cancelled.");
    else stop("network", err instanceof Error ? err.message : "The request could not be started.");
  }
}

/**
 * Start a run and hand every event to `onEvent` as it arrives. Resolves after
 * "done", which is always delivered exactly once. Never rejects: failures and a
 * cancelled run arrive as an "error" event followed by "done".
 */
export function streamRun(
  applicationId: string,
  request: string,
  onEvent: (event: RunEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  return stream("/api/run", { applicationId, request }, onEvent, signal);
}

/**
 * Ask a question about one application. Events: ["preparing"] -> "answer" -> "done".
 * The answer comes only from pieces BRANE let through on that application. A request
 * for a decision comes back as an "answer" with status "refused". Same guarantees as streamRun.
 */
export function streamAsk(
  applicationId: string,
  question: string,
  onEvent: (event: RunEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  return stream("/api/ask", { applicationId, question }, onEvent, signal);
}

/**
 * Draft a message asking the customer for the missing documents. Events:
 * ["preparing"] -> "draft" -> "done". Nothing is sent; see sendMessage.
 */
export function streamDraft(
  applicationId: string,
  reviewer: string,
  onEvent: (event: RunEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  return stream("/api/draft", { applicationId, reviewer }, onEvent, signal);
}

/**
 * The Send button: record that `reviewer` sent `message` (as edited). The server keeps
 * it in memory and writes an audit row; there is no e-mail and no network call.
 * Rejects with an Error when the server refuses the input.
 */
export async function sendMessage(applicationId: string, message: string, reviewer: string, signal?: AbortSignal): Promise<OutboxEvent> {
  const response = await fetch("/api/outbox", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ applicationId, message, reviewer }),
    signal,
  });
  const body = (await response.json().catch(() => ({}))) as OutboxEvent & { error?: string };
  if (!response.ok) throw new Error(body.error ?? `The server answered ${response.status}.`);
  return body;
}

export async function fetchOutbox(applicationId?: string, signal?: AbortSignal): Promise<OutboxEvent[]> {
  const query = applicationId ? `?applicationId=${encodeURIComponent(applicationId)}` : "";
  const response = await fetch(`/api/outbox${query}`, { signal });
  if (!response.ok) throw new Error(`The server answered ${response.status}.`);
  return ((await response.json()) as { outbox: OutboxEvent[] }).outbox;
}

/** The inbox list and the rulebook, from data/synthetic/ and policy/policy.json. */
export async function fetchApplications(
  signal?: AbortSignal,
): Promise<{ applications: ApplicationSummary[]; rules: RuleInfo[] }> {
  const response = await fetch("/api/applications", { signal });
  if (!response.ok) throw new Error(`The server answered ${response.status}.`);
  return (await response.json()) as { applications: ApplicationSummary[]; rules: RuleInfo[] };
}
