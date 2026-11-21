// POST /api/run: run the loan-file agent on one synthetic application and stream
// what happens as newline-delimited JSON (one RunEvent per line, see @/lib/run-events).
//
// Body: { "applicationId": "KA-2026-11873", "request": "Summarise this file ..." }
//
// Every model call goes through BRANE (src/lib/brane.ts). If BRANE cannot be reached
// or an answer cannot be verified, the stream ends with an "error" event; nothing is
// retried elsewhere. The BRANE key and address never leave the server.
//
// Cache Components is on, so this file exports no `runtime` or `dynamic`; a POST
// handler always runs at request time on the Node.js runtime.

import { loadRulebook, runAgent, splitIntoPieces, type Piece, type RunEvent as AgentEvent } from "@/lib/agent";
import { RAN_ON, assertLivePolicy, auditRow, bad, loadApplication, ndjson, readJson } from "@/lib/api-stream";
import { listRules, summarise } from "@/lib/applications";
import { saveRun } from "@/lib/run-store";
import type { Country, Outcome, Part, PieceEvent } from "@/lib/run-events";

const OUTCOME: Record<Piece["outcome"], Outcome> = { allow: "shared", mask: "hidden", local: "kept", refuse: "withheld" };

function pieceEvent(piece: Piece, country: Country, at: number): PieceEvent {
  const parts: Part[] = piece.parts.map((part) => (typeof part === "string" ? part : { value: part.real, token: part.token }));
  return {
    type: "piece",
    at,
    id: piece.id,
    label: piece.title,
    section: piece.section,
    text: piece.text,
    outcome: OUTCOME[piece.outcome],
    rule: piece.rule,
    rules: piece.rules,
    why: piece.why,
    law: piece.law[country],
    parts,
    placeholders: parts.flatMap((part) => (typeof part === "string" ? [] : [part])),
    ranOn: RAN_ON[piece.ranOn],
    model: piece.model,
    ms: piece.ms ?? 0,
    sentToCloud: piece.sentToCloud,
    facts: piece.facts.map((fact) => ({ field: fact.field, value: fact.value })),
    reasons: piece.triggers,
    headers: piece.headers,
  };
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return bad(400, "bad_request", "The request body is not JSON.");
  const application = loadApplication(body.applicationId);
  if (application instanceof Response) return application;
  const asked = body.request;
  if (typeof asked !== "string" || !asked.trim() || asked.length > 600) {
    return bad(400, "bad_request", "request must be a text of 1 to 600 characters.");
  }
  const { fileText, file } = application;
  const officerRequest = asked.trim();

  return ndjson(request, async ({ send, at, signal, counts }) => {
    send({
      type: "started",
      at: 0,
      runId: `run-${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}`,
      application: summarise(file),
      request: officerRequest,
      policyVersion: loadRulebook().version,
      rules: listRules(),
      pieces: splitIntoPieces(file).map((p) => ({ id: p.id, label: p.title, section: p.section, text: p.text })),
    });

    // Nothing is sent to a model until BRANE confirms it runs this repo's rulebook.
    await assertLivePolicy(signal);

    const onEvent = (event: AgentEvent) => {
      if (event.type === "request") {
        const step = event.step;
        if (step.outcome === "refuse") {
          const rule = listRules().find((r) => r.id === step.rule);
          send({
            type: "refused",
            at: at(),
            ms: step.ms,
            rule: step.rule ?? "",
            why: rule?.why ?? "",
            law: rule?.law[file.country] ?? "",
            message: "BRANE refused this request before the file was read. No AI read any part of the file.",
          });
        } else {
          send({ type: "request", at: at(), ms: step.ms, ranOn: RAN_ON[step.ranOn ?? "cloud"] });
        }
      } else if (event.type === "piece") {
        const piece = pieceEvent(event.piece, file.country, at());
        counts[piece.outcome]++;
        send(piece);
      } else if (event.type === "check") {
        const missingDocuments = file.documents.filter((doc) => !doc.provided).map((doc) => doc.name);
        send({ type: "check", at: at(), ms: event.step.ms, missing: event.missing, missingDocuments });
      } else if (event.type === "affordability") {
        send({ type: "affordability", at: at(), ms: event.step.ms, ...event.affordability });
      }
      // "findings" and "basis" are sent below, once the analysis is complete.
    };

    const result = await runAgent(fileText, officerRequest, { onEvent, brane: { signal } });
    if (result.status === "ready_for_review") {
      saveRun(result); // questions and drafts work from this run
      const step = result.steps.find((s) => s.key === "basis");
      const ranOn = RAN_ON[step?.ranOn ?? "none"];
      const model = ranOn === "in-house" ? result.file.localModel : ranOn === "cloud" ? result.file.cloudModel : "";
      send({ type: "findings", at: at(), ms: step?.ms ?? 0, findings: result.analysis.findings, ranOn, model, rule: step?.rule ?? "" });
      send({
        type: "basis",
        at: at(),
        ms: step?.ms ?? 0,
        rows: [
          ...result.analysis.facts,
          { label: "Missing", value: result.missing.join("; ") || "Nothing on the checklist is missing", sources: [] },
        ],
        openQuestions: result.openQuestions,
        leftOut: result.notUsed,
        withheld: result.withheld.map((w) => ({ pieceId: w.pieceId, label: w.title, rule: w.rule })),
        ranOn,
        model,
        rule: step?.rule ?? "",
      });
    }
    send({ type: "done", at: at(), status: result.status, totalMs: at(), counts, log: result.log.map(auditRow) });
  });
}
