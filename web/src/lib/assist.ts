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

import { BraneError, chat, IN_HOUSE_MODEL, policyTest, type BraneOptions } from "./brane";
import {
  alignPlaceholders,
  chatAbout,
  containsVerdict,
  knownNames,
  NAME_KEPT_WHY,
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

// The model also says what kind of text the officer typed. That judgement is the agent's, not the
// browser's: no keyword list decides whether something is a question or a request to act.
const QUESTION_INSTRUCTION =
  "You help a bank employee who is reading one consumer-loan file. The employee typed the text after " +
  '"Employee:" below. First say what kind of text it is, as "intent": ' +
  '"question" when it asks what the file says, or asks you to summarise, list or look up something in the file, ' +
  "including what a message, letter, note or document in the file says or whether the file holds one; " +
  '"customer_message" when it asks you to write to the customer to get documents that are missing from the file; ' +
  '"other_action" when it asks you to do anything else, for example to send or book something, to change the ' +
  "file, or to write any other kind of letter or message. " +
  'Answer with JSON only, in this form: {"intent":"question","found":true,"answer":"one to three sentences","refs":["P2"]}. ' +
  "For a question, answer using only the passages below; each passage starts with a reference such as P2. " +
  'If the passages do not contain the answer, use "found":false, an empty answer and no refs. ' +
  'For the two other kinds, do not write anything for the customer: use "found":false, an empty answer and no refs. ' +
  "Say what the passages say. Put the references you used in refs only, not in the answer text. " +
  "Leave every judgement about the applicant " +
  "and the application to the employee.";

export type Intent = "question" | "customer_message" | "other_action";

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
  return `${QUESTION_INSTRUCTION}\n\nEmployee: ${question}\n\nPassages:\n${lines.join("\n") || "none"}`;
}

export interface Answer {
  /**
   * What the agent took the officer's text to be. For a BRANE refusal no model ran, so nobody
   * judged it: it is reported as "question".
   */
  intent: Intent;
  /**
   * answered: text and sources are set. not_found: the usable passages do not hold the answer.
   * refused: BRANE refused the text (rule and why say which rule). A refusal wins over everything.
   * no_view: the model's answer was a verdict and plain code dropped it.
   * offer: the officer asked for a message to the customer about missing documents. Nothing was
   *        drafted; `offer` says what a draft would ask for.
   * cannot: the officer asked for some other action. The agent does not do that here.
   */
  status: "answered" | "not_found" | "refused" | "no_view" | "offer" | "cannot";
  /** Set with status "offer". */
  offer?: { action: "customer_message"; documents: string[] };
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
  // Passages BRANE kept in-house during the run stay in-house for every question about the file.
  const result = await chatAbout(prompt, pieces.some((piece) => piece.ranOn === "local"), brane, knownNames(run.file.applicant));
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
    "The passages the agent may read do not contain the answer." +
    (withheld > 0
      ? ` ${withheld} passage${withheld === 1 ? " of this file is" : "s of this file are"} not read by any AI; check the file itself.`
      : "");

  if (!result.ok) {
    return {
      ...base,
      intent: "question",
      status: "refused",
      // The rule and its reason travel in `rule` and `why`; the sentence does not repeat them.
      text: "BRANE refused this. No AI read it.",
      sources: [],
      log: row("refused", reading.triggers.join(" | ") || "refused by BRANE"),
    };
  }

  let parsed: { intent?: unknown; found?: unknown; answer?: unknown; refs?: unknown } = {};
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

  // What the agent judged the text to be. Anything else than the two action labels is a question.
  const intent: Intent = parsed.intent === "customer_message" || parsed.intent === "other_action" ? parsed.intent : "question";

  // A request to act. The texts below are plain code: whatever the model wrote for these two
  // kinds is ignored, nothing is drafted and nothing is sent.
  if (intent === "customer_message") {
    const documents = run.missingDocuments;
    if (documents.length === 0) {
      return {
        ...base,
        intent,
        status: "answered",
        text: "No document is missing on this application, so there is nothing to ask the customer for.",
        sources: [{ pieceId: null, label: "Missing documents" }],
        log: row("answered", "asked for a message to the customer; no document is missing, nothing offered"),
      };
    }
    const offerText = `I can draft a message asking the customer for ${documents.length === 1 ? "the missing document" : "the missing documents"}: ${documents.join("; ")}. Nothing is drafted or sent until you ask for it.`;
    if (!containsVerdict(offerText)) {
      return {
        ...base,
        intent,
        status: "offer",
        offer: { action: "customer_message", documents },
        text: offerText,
        sources: [{ pieceId: null, label: "Missing documents" }],
        log: row("offer", `asked for a message to the customer; offered a draft for ${documents.length} missing document(s); nothing drafted, nothing sent`),
      };
    }
  }
  if (intent !== "question") {
    return {
      ...base,
      intent: "other_action",
      status: "cannot",
      text:
        "I cannot do that here. I can answer questions about this file and draft a message asking the customer for missing documents. Sending it, and anything else, is yours to do.",
      sources: [],
      rule: "R11",
      log: row("cannot", "asked for an action the agent does not take; nothing done"),
    };
  }

  if (parsed.found !== true || !answer || cited.length === 0) {
    return { ...base, intent, status: "not_found", text: notFound, sources: [], log: row("not found", `asked over ${pieces.length} pieces; no answer with a valid source`) };
  }

  // Deterministic checks on what the model wrote.
  const sentences = splitSentences(answer).filter((sentence) => !/^\(?references?\b[^.]*\b(used|are|is|:)/i.test(sentence));
  const kept = sentences.filter((sentence) => !containsVerdict(sentence));
  if (kept.length === 0 || leaksWithheld(answer, run)) {
    return {
      ...base,
      intent,
      status: "no_view",
      text: "The agent gives no view on the applicant or the application. That is the loan officer's call.",
      sources: [],
      rule: "R11",
      log: row("removed", "plain code dropped the answer: it carried a verdict or withheld content"),
    };
  }
  const sources = cited.map((passage) => ({ pieceId: passage.pieceId, label: passage.title }));
  return {
    ...base,
    intent,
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
  /** Why the rule applies and its legal source for the file's country, as on a refused answer. */
  why: string;
  law: string;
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
  const empty = { to: applicant, subject: "", text: "", source: "model" as const, documents, rule: "-", why: "", law: "", ranOn: "none" as RanOn, model: "", ms: 0, placeholders: [], sentToCloud: null, prompt: "", headers: {} };
  if (documents.length === 0) {
    return {
      ...empty,
      status: "nothing_missing",
      log: { time: clock(), step: "draft", pieceId: null, rule: "-", braneAction: "-", routedTo: "none", outcome: "nothing to ask for", detail: "no document is missing; no request made", ms: null },
    };
  }

  const prompt = draftPrompt(applicant, bank, reviewer, documents);
  // The draft carries the customer's name on purpose. Ask first whether BRANE would replace it; if the
  // dry run shows the name as typed on the way to the cloud, the bank's own AI writes the draft.
  const dry = await policyTest(prompt, brane);
  const preview = dry.outgoingCloudPayloadPreview;
  const names = knownNames(run.file.applicant);
  const nameTyped = names.length > 0 && dry.decision.route === "cloud" && (preview === null || names.some((name) => preview.includes(name)));
  const result = await chat([{ role: "user", content: prompt }], nameTyped ? { ...brane, model: IN_HOUSE_MODEL } : brane);
  if (nameTyped && result.evidence.routedTo === "cloud") {
    throw new BraneError("unexpected_status", "A draft that had to stay in-house was answered by a cloud model. Stopping.", result.evidence.httpStatus);
  }
  const read = readDecision(result.evidence, dry);
  const reading = nameTyped && result.evidence.routedTo === "local" ? { ...read, rule: "R2", rules: ["R2"], why: NAME_KEPT_WHY } : read;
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
    why: reading.why,
    law: reading.law[run.file.country],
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
