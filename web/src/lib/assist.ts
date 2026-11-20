// Two things the officer can ask for after a run, both through BRANE:
//
//   answerQuestion  a free-text question about one application, answered only from
//                   the pieces BRANE let through on that application, with the
//                   labels of the pieces it used.
//   draftMessage    a short message asking the customer for the missing documents.
//                   The agent never sends it; a person does (see run-store.recordSent).
//
// The agent may calculate and point things out; it may not rate, score, rank or
// recommend. BRANE refuses requests for a decision (rule R10); on top of that every
// answer and draft passes the deterministic no-verdict check from ./agent, and a
// check that nothing from a withheld piece is in it.
//
// Server-side only. Fails closed: BraneError propagates.

import { chat, policyTest, type BraneOptions } from "./brane";
import {
  alignPlaceholders,
  containsVerdict,
  readDecision,
  references,
  spellOutReferences,
  splitSentences,
  type LogRow,
  type Piece,
  type RanOn,
  type RunResult,
} from "./agent";

const shortModel = (resolved: string) => resolved.replace(/^[a-z]+:/, "").replace(/^[a-z0-9-]+\//, "");
const clock = () => new Date().toISOString().slice(11, 19);

/** The pieces a question or draft may draw on: everything BRANE did not refuse in the run. */
export const usablePieces = (run: RunResult): Piece[] => run.pieces.filter((piece) => piece.outcome !== "refuse");

/**
 * True when a text carries something from a piece BRANE refused: the passage itself,
 * or a number of five or more digits that appears in it (tax ID, citizen number).
 */
export function leaksWithheld(text: string, run: RunResult): boolean {
  const flat = text.replace(/\s+/g, " ");
  const digits = text.replace(/[\s.-]/g, "");
  for (const piece of run.pieces) {
    if (piece.outcome !== "refuse") continue;
    if (flat.includes(piece.text)) return true;
    for (const number of piece.text.match(/\d[\d .-]{3,}\d/g) ?? []) {
      const compact = number.replace(/[\s.-]/g, "");
      if (compact.length >= 5 && digits.includes(compact)) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------- questions

const QUESTION_INSTRUCTION =
  "You help a bank employee who is reading one consumer-loan file. Answer the employee's question using only " +
  "the passages below. Each passage starts with a reference such as P2. " +
  'Answer with JSON only, in this form: {"found":true,"answer":"one to three sentences","refs":["P2"]}. ' +
  'If the passages do not contain the answer, reply {"found":false,"answer":"","refs":[]}. ' +
  "Say what the passages say. Put the references you used in refs only, not in the answer text. " +
  "Leave every judgement about the applicant " +
  "and the application to the employee.";

/** A passage a question may be answered from: a usable piece of the file, or a block our own code worked out. */
export interface Passage {
  /** Piece id, or null for a block computed by plain code. */
  id: number;
  pieceId: number | null;
  title: string;
  section: string;
  text: string;
}

/**
 * Everything a question may draw on: the pieces BRANE did not refuse, plus the affordability
 * arithmetic and the list of missing documents, which plain code derived from those pieces.
 */
export function passagesFor(run: RunResult): Passage[] {
  const passages: Passage[] = usablePieces(run).map((p) => ({ id: p.id, pieceId: p.id, title: p.title, section: p.section, text: p.text }));
  const sums = run.analysis.affordability.lines.join(" ");
  if (sums) {
    passages.push({ id: -1, pieceId: null, title: "Affordability arithmetic", section: "Affordability arithmetic, calculated by the bank's software", text: sums });
  }
  passages.push({
    id: -2,
    pieceId: null,
    title: "Missing documents",
    section: "Missing documents, checked by the bank's software",
    text: run.missingDocuments.length ? `Not yet provided: ${run.missingDocuments.join("; ")}.` : "No document is missing.",
  });
  return passages;
}

export function questionPrompt(question: string, passages: Passage[]): string {
  const lines = references(passages).map(({ ref, piece }) => `${ref} (${piece.section}): ${piece.text}`);
  return `${QUESTION_INSTRUCTION}\n\nQuestion: ${question}\n\nPassages:\n${lines.join("\n") || "none"}`;
}

export interface Answer {
  /**
   * answered: text and sources are set. not_found: the usable passages do not hold the answer.
   * refused: BRANE refused the question (rule and why say which rule).
   * no_view: the model's answer was a verdict and plain code dropped it.
   */
  status: "answered" | "not_found" | "refused" | "no_view";
  text: string;
  /** What the answer rests on. pieceId is null for a block our own code computed (arithmetic, missing documents). */
  sources: { pieceId: number | null; label: string }[];
  rule: string;
  why: string;
  law: string;
  ranOn: RanOn;
  model: string;
  ms: number;
  /** Ids of the pieces that were in the request. Withheld pieces are never among them. */
  contextPieceIds: number[];
  /** The request as built, for the tests. */
  prompt: string;
  headers: Record<string, string>;
  log: LogRow;
}

export async function answerQuestion(run: RunResult, question: string, brane: BraneOptions = {}): Promise<Answer> {
  const pieces = usablePieces(run);
  const passages = passagesFor(run);
  const withheld = run.pieces.length - pieces.length;
  const prompt = questionPrompt(question, passages);
  const result = await chat([{ role: "user", content: prompt }], brane);
  const reading = readDecision(result.evidence, null);
  const refs = references(passages);
  const byRef = new Map(refs.map(({ ref, piece }) => [ref, piece]));
  const labels = new Map(refs.map(({ ref, piece }) => [ref, piece.title]));

  const base = {
    rule: reading.rule,
    why: reading.why,
    law: reading.law[run.file.country],
    ranOn: reading.ranOn,
    model: shortModel(result.evidence.modelResolved),
    ms: result.ms,
    contextPieceIds: pieces.map((p) => p.id),
    prompt,
    headers: result.evidence.raw,
  };
  const row = (outcome: string, detail: string): LogRow => ({
    time: clock(),
    step: "question",
    pieceId: null,
    rule: reading.rule,
    braneAction: result.evidence.action,
    routedTo: result.evidence.routedTo,
    outcome,
    detail,
    ms: result.ms,
  });
  const notFound =
    "The passages the assistant may use do not contain the answer." +
    (withheld > 0
      ? ` ${withheld} passage${withheld === 1 ? " of this file was" : "s of this file were"} withheld from the assistant; check the file itself.`
      : "");

  if (!result.ok) {
    return {
      ...base,
      status: "refused",
      text: `BRANE refused this question under ${reading.rule}. ${reading.why}`,
      sources: [],
      log: row("refused", reading.triggers.join(" | ") || "refused by BRANE"),
    };
  }

  let parsed: { found?: unknown; answer?: unknown; refs?: unknown } = {};
  try {
    const start = result.answer.indexOf("{");
    const end = result.answer.lastIndexOf("}");
    if (start >= 0 && end > start) parsed = JSON.parse(result.answer.slice(start, end + 1));
  } catch {
    parsed = {};
  }
  const cited = (Array.isArray(parsed.refs) ? parsed.refs : [])
    .map((ref) => String(ref).trim().toUpperCase())
    .filter((ref, i, all) => byRef.has(ref) && all.indexOf(ref) === i)
    .map((ref) => byRef.get(ref) as Passage);
  const answer = typeof parsed.answer === "string" ? spellOutReferences(parsed.answer.replace(/\s+/g, " ").trim(), labels) : "";

  if (parsed.found !== true || !answer || cited.length === 0) {
    return { ...base, status: "not_found", text: notFound, sources: [], log: row("not found", `asked over ${pieces.length} pieces; no answer with a valid source`) };
  }

  // Deterministic checks on what the model wrote.
  const sentences = splitSentences(answer).filter((sentence) => !/^\(?references?\b[^.]*\b(used|are|is|:)/i.test(sentence));
  const kept = sentences.filter((sentence) => !containsVerdict(sentence));
  if (kept.length === 0 || leaksWithheld(answer, run)) {
    return {
      ...base,
      status: "no_view",
      text: "The assistant gives no view on the applicant or the application. That is the loan officer's call.",
      sources: [],
      rule: "R11",
      log: row("removed", "plain code dropped the answer: it carried a verdict or withheld content"),
    };
  }
  const sources = cited.map((passage) => ({ pieceId: passage.pieceId, label: passage.title }));
  return {
    ...base,
    status: "answered",
    text: kept.join(" "),
    sources,
    log: row(
      "answered",
      `answered from ${pieces.length} pieces; cited: ${sources.map((s) => s.label).join(", ")}` +
        (kept.length < sentences.length ? `; ${sentences.length - kept.length} sentence(s) with a verdict dropped` : ""),
    ),
  };
}

// ---------------------------------------------------------------- message to the customer

export function draftPrompt(applicant: string, bank: string, reviewer: string, documents: string[]): string {
  return (
    "Write a short, polite e-mail from a bank employee to a customer. " +
    `The customer's name is ${applicant}. The bank is ${bank}. ` +
    "The e-mail asks the customer to send the documents listed below as a reply to this e-mail, so that the bank can " +
    "continue with the loan application. Mention no other way of sending them, nothing else about the application, " +
    "and nothing about how it will turn out. " +
    `Start with a line "Subject: ...". End with the sender's name, ${reviewer}, and the name of the bank. ` +
    "Name every document exactly as listed. Reply with the e-mail text only.\n\nDocuments needed:\n" +
    documents.map((name) => `- ${name}`).join("\n")
  );
}

/** The same message without a model, used when the model's draft fails a check. */
export function templateMessage(applicant: string, bank: string, reviewer: string, documents: string[]): string {
  return [
    "Subject: Documents needed for your loan application",
    "",
    `Dear ${applicant},`,
    "",
    "Thank you for your loan application. To continue with it, we still need the following from you:",
    ...documents.map((name) => `- ${name}`),
    "",
    "Please send them to us when you can. If you have any questions, just reply to this message.",
    "",
    "Kind regards,",
    reviewer,
    bank,
  ].join("\n");
}

export interface Draft {
  /** drafted: `text` is ready for the officer to edit. nothing_missing: no document to ask for. refused: BRANE refused the request. */
  status: "drafted" | "nothing_missing" | "refused";
  to: string;
  subject: string;
  /** The whole message, subject line included. */
  text: string;
  /** "model": written by the model through BRANE. "template": plain-code text, used when the model's draft failed a check. */
  source: "model" | "template";
  documents: string[];
  rule: string;
  ranOn: RanOn;
  model: string;
  ms: number;
  /** What the cloud model saw instead of the real values, e.g. PERSON_REF_1 for the customer's name. */
  placeholders: { token: string; value: string }[];
  sentToCloud: string | null;
  prompt: string;
  headers: Record<string, string>;
  log: LogRow;
}

export async function draftMessage(run: RunResult, reviewer: string, brane: BraneOptions = {}): Promise<Draft> {
  const documents = run.missingDocuments;
  const applicant = run.file.applicant || "customer";
  const bank = run.file.bank || "the bank";
  const empty = { to: applicant, subject: "", text: "", source: "model" as const, documents, rule: "-", ranOn: "none" as RanOn, model: "", ms: 0, placeholders: [], sentToCloud: null, prompt: "", headers: {} };
  if (documents.length === 0) {
    return {
      ...empty,
      status: "nothing_missing",
      log: { time: clock(), step: "draft", pieceId: null, rule: "-", braneAction: "-", routedTo: "none", outcome: "nothing to ask for", detail: "no document is missing; no request made", ms: null },
    };
  }

  const prompt = draftPrompt(applicant, bank, reviewer, documents);
  const [result, dry] = await Promise.all([chat([{ role: "user", content: prompt }], brane), policyTest(prompt, brane)]);
  const reading = readDecision(result.evidence, dry);
  const row = (outcome: string, detail: string): LogRow => ({
    time: clock(),
    step: "draft",
    pieceId: null,
    rule: reading.rule,
    braneAction: result.evidence.action,
    routedTo: result.evidence.routedTo,
    outcome,
    detail,
    ms: result.ms,
  });
  const meta = {
    to: applicant,
    documents,
    rule: reading.rule,
    ranOn: reading.ranOn,
    model: shortModel(result.evidence.modelResolved),
    ms: result.ms,
    prompt,
    headers: result.evidence.raw,
  };
  if (!result.ok) {
    return { ...meta, status: "refused", subject: "", text: "", source: "model", placeholders: [], sentToCloud: null, log: row("refused", reading.triggers.join(" | ") || "refused by BRANE") };
  }

  let placeholders: { token: string; value: string }[] = [];
  let sentToCloud: string | null = null;
  if (result.evidence.routedTo === "cloud" && dry.decision.route === "cloud" && dry.outgoingCloudPayloadPreview !== null) {
    sentToCloud = dry.outgoingCloudPayloadPreview;
    const aligned = alignPlaceholders(prompt, sentToCloud, dry.detectedCategories);
    placeholders = (aligned ?? []).flatMap((seg) => (typeof seg.part === "string" ? [] : [{ token: seg.part.token, value: seg.part.real }]));
  }

  // Deterministic checks. A draft that fails one is replaced by the plain-code template, not regenerated.
  // BRANE leaves a stray space where it puts a real value back; tidy that up.
  let text = result.answer
    .trim()
    .replace(/^```[a-z]*\n?|\n?```$/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/^[ \t]+|[ \t]+$/gm, "")
    .trim();
  const lower = text.toLowerCase();
  const problems = [
    containsVerdict(text) ? "a verdict" : "",
    leaksWithheld(text, run) ? "withheld content" : "",
    documents.every((name) => lower.includes(name.toLowerCase())) ? "" : "a missing document not named",
  ].filter(Boolean);
  let source: Draft["source"] = "model";
  if (problems.length > 0) {
    text = templateMessage(applicant, bank, reviewer, documents);
    source = "template";
  }
  const subject = /^subject:\s*(.+)$/im.exec(text)?.[1]?.trim() ?? "Documents needed for your loan application";
  return {
    ...meta,
    status: "drafted",
    subject,
    text,
    source,
    placeholders,
    sentToCloud,
    log: row(
      "drafted",
      source === "model"
        ? `draft by the model; ${placeholders.length} value(s) hidden from it; asks for ${documents.length} document(s); not sent`
        : `model draft replaced by the plain-code template (${problems.join(", ")}); not sent`,
    ),
  };
}
