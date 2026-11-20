// Server memory for the demo: the last run per application (so questions and
// drafts work from what BRANE let through), an outbox, and an audit trail.
// Nothing here survives a server restart and nothing leaves the process.
// Kept on globalThis so that a hot reload in `next dev` does not empty it.

import type { LogRow, RunResult } from "./agent";

export interface OutboxEntry {
  id: string;
  applicationId: string;
  /** The customer the message is addressed to. */
  to: string;
  message: string;
  sentBy: string;
  sentAt: string;
}

interface Store {
  runs: Map<string, RunResult>;
  outbox: OutboxEntry[];
  audit: Map<string, LogRow[]>;
}

const holder = globalThis as { __loanFileAgentStore?: Store };

function store(): Store {
  holder.__loanFileAgentStore ??= { runs: new Map(), outbox: [], audit: new Map() };
  return holder.__loanFileAgentStore;
}

/** Keep a finished run. Its log becomes the start of the application's audit trail. */
export function saveRun(result: RunResult): void {
  store().runs.set(result.file.id, result);
  store().audit.set(result.file.id, [...result.log]);
}

export const getRun = (applicationId: string): RunResult | null => store().runs.get(applicationId) ?? null;

export function appendAudit(applicationId: string, row: LogRow): LogRow {
  const rows = store().audit.get(applicationId) ?? [];
  rows.push(row);
  store().audit.set(applicationId, rows);
  return row;
}

export const auditOf = (applicationId: string): LogRow[] => [...(store().audit.get(applicationId) ?? [])];

/**
 * Record that a person sent a message. This is the whole "send": an entry in
 * memory and a line in the audit trail. No e-mail, no network call.
 */
export function recordSent(applicationId: string, to: string, message: string, sentBy: string): { entry: OutboxEntry; audit: LogRow } {
  const now = new Date();
  const entry: OutboxEntry = {
    id: `out-${now.getTime().toString(36)}-${store().outbox.length + 1}`,
    applicationId,
    to,
    message,
    sentBy,
    sentAt: now.toISOString(),
  };
  store().outbox.push(entry);
  const audit = appendAudit(applicationId, {
    time: now.toISOString().slice(11, 19),
    step: "outbox",
    pieceId: null,
    rule: "R11",
    braneAction: "-",
    routedTo: "none",
    outcome: "sent by a person",
    detail: `sent by ${sentBy} at ${entry.sentAt}; recorded in the in-memory outbox; no e-mail, no network call`,
    ms: null,
  });
  return { entry, audit };
}

export const outboxOf = (applicationId?: string): OutboxEntry[] =>
  store().outbox.filter((entry) => !applicationId || entry.applicationId === applicationId);
