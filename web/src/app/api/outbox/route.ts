// POST /api/outbox: a person sends a message. This only records the act:
//   { "applicationId": "...", "message": "the text as edited", "reviewer": "Miriam Hartmann" }
// -> OutboxEvent (see @/lib/run-events): "sent by <reviewer> at <time>", kept in the
// server's memory and written to the application's audit trail.
// There is no e-mail and no network call here, and no model: the agent never sends anything.
//
// GET /api/outbox?applicationId=...: what has been recorded.

import { connection } from "next/server";
import { auditRow, bad, loadApplication, readJson } from "@/lib/api-stream";
import { outboxOf, recordSent, type OutboxEntry } from "@/lib/run-store";
import type { AuditRow, OutboxEvent } from "@/lib/run-events";

const SENT_ROW = (entry: OutboxEntry): AuditRow => ({
  time: entry.sentAt.slice(11, 19),
  step: "outbox",
  pieceId: null,
  rule: "R11",
  braneAction: "-",
  routedTo: "none",
  outcome: "sent by a person",
  detail: `sent by ${entry.sentBy} at ${entry.sentAt}; recorded in the in-memory outbox; no e-mail, no network call`,
  ms: null,
});

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return bad(400, "bad_request", "The request body is not JSON.");
  const application = loadApplication(body.applicationId);
  if (application instanceof Response) return application;
  const { message, reviewer } = body;
  if (typeof message !== "string" || !message.trim() || message.length > 5000) {
    return bad(400, "bad_request", "message must be a text of 1 to 5000 characters.");
  }
  if (typeof reviewer !== "string" || !/^[\p{L} .'-]{2,80}$/u.test(reviewer.trim())) {
    return bad(400, "bad_request", "reviewer must be the name of the person sending the message.");
  }
  const { file } = application;
  const { entry, audit } = recordSent(file.id, file.applicant, message.trim(), reviewer.trim());
  const event: OutboxEvent = { type: "outbox", ...entry, audit: auditRow(audit) };
  return Response.json(event);
}

export async function GET(request: Request) {
  await connection(); // the outbox lives in memory, so this is never prerendered
  const applicationId = new URL(request.url).searchParams.get("applicationId") ?? undefined;
  const outbox: OutboxEvent[] = outboxOf(applicationId).map((entry) => ({ type: "outbox", ...entry, audit: SENT_ROW(entry) }));
  return Response.json({ outbox });
}
