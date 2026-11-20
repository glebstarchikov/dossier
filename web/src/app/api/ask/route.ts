// POST /api/ask: a free-text question about one application.
// Body: { "applicationId": "KA-2026-11873", "question": "When does the car lease end?" }
// Stream (NDJSON, see @/lib/run-events): ["preparing"] -> "answer" -> "done".
//
// The answer comes only from pieces BRANE let through on that application (the stored
// run), names the pieces it used, and says so when the file does not hold the answer.
// A request for a decision is refused by BRANE (rule R10) and arrives as an "answer"
// with status "refused". The question itself goes through BRANE like everything else.
//
// The same call judges what the typed text asks for (`intent`). A request to write to
// the customer about missing documents comes back as status "offer": nothing is drafted
// here. Any other request to act comes back as "cannot".

import { answerQuestion } from "@/lib/assist";
import { auditRow, bad, loadApplication, ndjson, readJson, storedRun } from "@/lib/api-stream";
import { appendAudit, auditOf } from "@/lib/run-store";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return bad(400, "bad_request", "The request body is not JSON.");
  const application = loadApplication(body.applicationId);
  if (application instanceof Response) return application;
  const asked = body.question;
  if (typeof asked !== "string" || !asked.trim() || asked.length > 600) {
    return bad(400, "bad_request", "question must be a text of 1 to 600 characters.");
  }
  const question = asked.trim();
  const { fileText, file } = application;

  return ndjson(request, async (tools) => {
    const { send, at, signal, counts } = tools;
    const run = await storedRun(file.id, fileText, tools);
    if (!run) {
      send({ type: "error", at: at(), kind: "brane_error", message: "The file could not be read, so the question was not asked." });
      send({ type: "done", at: at(), status: "stopped", totalMs: at(), counts, log: [] });
      return;
    }
    const answer = await answerQuestion(run, question, { signal });
    const audit = auditRow(appendAudit(file.id, answer.log));
    send({
      type: "answer",
      at: at(),
      ms: answer.ms,
      applicationId: file.id,
      question,
      intent: answer.intent,
      status: answer.status,
      ...(answer.offer ? { offer: answer.offer } : {}),
      text: answer.text,
      sources: answer.sources,
      rule: answer.rule,
      why: answer.why,
      law: answer.law,
      ranOn: answer.ranOn === "local" ? "in-house" : answer.ranOn,
      model: answer.model,
      audit,
    });
    send({ type: "done", at: at(), status: "answered", totalMs: at(), counts, log: auditOf(file.id).map(auditRow) });
  });
}
