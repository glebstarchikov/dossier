// POST /api/draft: draft a message asking the customer for the missing documents.
// Body: { "applicationId": "KA-2026-11873", "reviewer": "Miriam Hartmann" }
// Stream (NDJSON, see @/lib/run-events): ["preparing"] -> "draft" -> "done".
//
// One request through BRANE: the model sees placeholders for the names and BRANE puts
// the real ones back. Nothing is sent. Sending is a person's act: POST /api/outbox.

import { draftMessage } from "@/lib/assist";
import { auditRow, bad, loadApplication, ndjson, readJson, storedRun } from "@/lib/api-stream";
import { appendAudit, auditOf } from "@/lib/run-store";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return bad(400, "bad_request", "The request body is not JSON.");
  const application = loadApplication(body.applicationId);
  if (application instanceof Response) return application;
  const named = body.reviewer;
  if (typeof named !== "string" || !/^[\p{L} .'-]{2,80}$/u.test(named.trim())) {
    return bad(400, "bad_request", "reviewer must be the name of the person who will send the message.");
  }
  const reviewer = named.trim();
  const { fileText, file } = application;

  return ndjson(request, async (tools) => {
    const { send, at, signal, counts } = tools;
    const run = await storedRun(file.id, fileText, tools);
    if (!run) {
      send({ type: "error", at: at(), kind: "brane_error", message: "The file could not be read, so no message was drafted." });
      send({ type: "done", at: at(), status: "stopped", totalMs: at(), counts, log: [] });
      return;
    }
    const draft = await draftMessage(run, reviewer, { signal });
    const audit = auditRow(appendAudit(file.id, draft.log));
    send({
      type: "draft",
      at: at(),
      ms: draft.ms,
      applicationId: file.id,
      status: draft.status,
      to: draft.to,
      subject: draft.subject,
      text: draft.text,
      source: draft.source,
      documents: draft.documents,
      placeholders: draft.placeholders,
      sentToCloud: draft.sentToCloud,
      ranOn: draft.ranOn === "local" ? "in-house" : draft.ranOn,
      model: draft.model,
      rule: draft.rule,
      why: draft.why,
      law: draft.law,
      audit,
    });
    send({ type: "done", at: at(), status: "drafted", totalMs: at(), counts, log: auditOf(file.id).map(auditRow) });
  });
}
