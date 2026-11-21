// The loan-file agent. It is deliberately thin: BRANE decides what may leave,
// this code only splits, sends, checks and assembles.
//
//   1. The officer's request goes through BRANE first. Refused -> the run stops.
//   2. The file is split into pieces: one per section, free-text notes sentence
//      by sentence, lists item by item. Plain code.
//   3. Every piece is sent through BRANE to extract credit-relevant facts.
//      BRANE's decision is recorded per piece. A refused piece is never retried
//      or reworded; it is listed as withheld with its rule.
//   4. Completeness check against a fixed checklist. Plain code, no model.
//   5. Affordability arithmetic. Plain code, no model.
//   6. The facts are grouped by plain code; one request asks the model for contradictions
//      and open questions between them.
//   7. The run ends in "ready_for_review". The agent never rates, scores, ranks or
//      recommends: every model-written line passes a deterministic no-verdict check.
//
// Every model call goes through ./brane. If BRANE cannot be reached or an answer
// cannot be shown to come from BRANE, BraneError propagates and the run stops.
//
// Server-side only (reads files and the BRANE key).

import fs from "node:fs";
import path from "node:path";
import {
  BraneError,
  IN_HOUSE_MODEL,
  chat,
  policyTest,
  type BraneAction,
  type BraneEvidence,
  type BraneOptions,
  type BranePolicy,
  type ChatResult,
  type DryRun,
} from "./brane";

// ---------------------------------------------------------------- shapes for the screen
// The browser never imports this file. It gets these results as events from
// /api/run; the event shapes live in ./run-events.

export type Outcome = "allow" | "mask" | "local" | "refuse";
export type Country = "DE" | "NL";
export type Part = string | { real: string; token: string };
export type RanOn = "cloud" | "local" | "none";

export interface Fact {
  field: FactField;
  value: string;
  pieceId: number;
}

export interface Piece {
  id: number;
  title: string;
  outcome: Outcome;
  /** Rule that explains the outcome: R1..R10, or "PG" for BRANE's own prompt-injection guard. */
  rule: string;
  why: string;
  law: Record<Country, string>;
  /** The piece as text, with every value BRANE replaced paired with its placeholder. */
  parts: Part[];
  ranOn: RanOn;
  ms: number | null;

  // Beyond the prototype's shape:
  section: string;
  text: string;
  /** All rules BRANE's triggers map to (a sentence can break two). */
  rules: string[];
  /** Model that ran, e.g. "claude-haiku-5.5". Empty when refused. */
  model: string;
  /** Exactly what a cloud model received for this piece, from BRANE's dry run. Null when nothing left. */
  sentToCloud: string | null;
  /** Facts the model extracted. Empty when refused. */
  facts: Fact[];
  /** BRANE's triggers, e.g. "category:HEALTH_DATA->refuse". Codes only, no values. */
  triggers: string[];
  /** The X-Brane-* headers of the real call. */
  headers: Record<string, string>;
}

export interface Step {
  key: "request" | "check" | "affordability" | "basis";
  title: string;
  detail: string;
  ms: number;
  outcome?: Outcome;
  ranOn?: RanOn;
  rule?: string;
  headers?: Record<string, string>;
}

export interface LogRow {
  time: string;
  step: string;
  pieceId: number | null;
  rule: string;
  braneAction: string;
  routedTo: string;
  outcome: string;
  /** Category and rule codes only. Never a protected value. */
  detail: string;
  ms: number | null;
}

export interface Withheld {
  pieceId: number;
  title: string;
  rule: string;
  why: string;
}

/** One row of the facts block. Assembled by plain code from the extracted facts. */
export interface FactRow {
  label: string;
  value: string;
  /** Labels of the pieces the row comes from, e.g. "Job and income". */
  sources: string[];
}

export interface MoneyLine {
  label: string;
  /** Whole euros a month. */
  amount: number;
  /** Label of the piece the figure was read from. */
  source: string;
  pieceId: number | null;
}

/** Affordability arithmetic. Plain code on the pieces BRANE let through; no model, no rating. */
export interface Affordability {
  income: MoneyLine[];
  incomeTotal: number | null;
  outgoings: MoneyLine[];
  outgoingsTotal: number;
  /** Estimate of the new instalment, or null when amount or term could not be read. */
  instalment: { amount: number; loanAmount: number; months: number; source: string } | null;
  /** Income minus outgoings minus the estimated instalment. Null when a figure is missing. */
  left: number | null;
  /** How the figures were arrived at, to be shown with them. */
  assumptions: string[];
  /** The arithmetic as sentences. Figures only, never a rating. */
  lines: string[];
}

/** A contradiction or an open question the model found between pieces of the file. */
export interface Finding {
  kind: "contradiction" | "question";
  text: string;
  /** The pieces it comes from. */
  sources: { pieceId: number; label: string }[];
}

export interface RunResult {
  /** "ready_for_review": waiting for the officer. "request_refused": BRANE refused the request itself. */
  status: "ready_for_review" | "request_refused";
  runId: string;
  startedAt: string;
  file: {
    id: string;
    bank: string;
    country: Country;
    product: string;
    amount: string;
    applicant: string;
    request: string;
    cloudModel: string;
    localModel: string;
  };
  policyVersion: string;
  request: Step;
  pieces: Piece[];
  steps: Step[];
  /** The fixed analysis: facts, affordability arithmetic, findings, missing items. Same structure on every run. */
  analysis: {
    facts: FactRow[];
    affordability: Affordability;
    findings: Finding[];
    missing: string[];
  };
  /** The facts rows plus a final "Missing" row. Kept for screens built on the first version. */
  basis: { label: string; value: string }[];
  /** The texts of the open questions among the findings. */
  openQuestions: string[];
  /** Checklist items and documents that are missing. */
  missing: string[];
  /** Only the documents (from "Documents on file"). This is what a message to the customer asks for. */
  missingDocuments: string[];
  withheld: Withheld[];
  /** One sentence for the screen, e.g. "Two passages were withheld: ...". Empty when nothing was. */
  notUsed: string;
  log: LogRow[];
}

export type RunEvent =
  | { type: "request"; step: Step }
  | { type: "piece"; piece: Piece }
  | { type: "check"; step: Step; missing: string[] }
  | { type: "affordability"; step: Step; affordability: Affordability }
  | { type: "basis"; step: Step };

export interface RunOptions {
  brane?: BraneOptions;
  /** Pieces sent to BRANE at the same time. */
  concurrency?: number;
  onEvent?: (event: RunEvent) => void;
}

// ---------------------------------------------------------------- rulebook

export interface Citation {
  cite: string;
  url: string;
}

export interface Rule {
  id: string;
  dataCategory: string;
  braneCategories: string[];
  semanticCodes: string[];
  necessity: string;
  legal: { EU: Citation[]; DE: Citation[]; NL: Citation[] };
  decision: "ALLOW" | "PROTECT" | "LOCAL ONLY" | "BLOCK" | "HUMAN APPROVAL";
  braneAction: BraneAction | null;
  enforcement: string;
  productGap: string;
  evidenceExpected: string;
  tests: string[];
  ui: { data?: string; why: string; law: Record<Country, string> };
}

export interface Rulebook {
  version: string;
  brane: BranePolicy;
  rules: Rule[];
  promptGuard: { id: string; note: string; ui: { data?: string; why: string; law: Record<Country, string> } };
}

/** The repo root: the folder that holds policy/policy.json. Scripts and Next both start in web/. */
export function repoRoot(): string {
  let dir = process.cwd();
  for (let i = 0; i < 5; i++) {
    if (fs.existsSync(path.join(dir, "policy", "policy.json"))) return dir;
    dir = path.dirname(dir);
  }
  throw new Error("policy/policy.json not found above " + process.cwd());
}

let rulebookCache: { book: Rulebook; mtimeMs: number } | null = null;

/** The rulebook from policy/policy.json. Read again when the file changes, so a running server never shows an old version. */
export function loadRulebook(): Rulebook {
  const file = path.join(repoRoot(), "policy", "policy.json");
  const { mtimeMs } = fs.statSync(file);
  if (!rulebookCache || rulebookCache.mtimeMs !== mtimeMs) {
    rulebookCache = { book: JSON.parse(fs.readFileSync(file, "utf8")) as Rulebook, mtimeMs };
  }
  return rulebookCache.book;
}

// ---------------------------------------------------------------- loan files

export interface LoanFile {
  id: string;
  bank: string;
  country: Country;
  product: string;
  amount: string;
  /** List metadata from the header. Read by plain code for the inbox, never sent to a model. */
  applicant: string;
  loan: string;
  purpose: string;
  received: string;
  decided: { status: "approved" | "rejected"; at: string; reason?: string } | null;
  sections: { title: string; body: string }[];
  /** From the "Documents on file" section. Read by plain code, never sent to a model. */
  documents: { name: string; provided: boolean }[];
}

export interface PieceInput {
  id: number;
  title: string;
  section: string;
  text: string;
}

// Section names also in German and Dutch: a real file names its parts "Unterlagen", "Kundennachricht",
// "Notitie adviseur". German builds compounds, so those words are matched inside a word too.
const DOCUMENTS_SECTION = /^(documents\b|unterlagen|dokumente|documenten|stukken)/i;
const FREE_TEXT_SECTION = /\b(note|notes|message|remark)\b|notiz|vermerk|nachricht|notitie|bericht/i;

export const syntheticDir = () => path.join(repoRoot(), "data", "synthetic");

/** Loan files in data/synthetic (top level only; edge-case inputs live in a subfolder). */
export function listLoanFiles(): string[] {
  return fs
    .readdirSync(syntheticDir())
    .filter((name) => name.endsWith(".txt"))
    .sort();
}

/** The synthetic file whose "Loan file:" header is this id, or null. */
export function findLoanFile(id: string): string | null {
  for (const name of listLoanFiles()) {
    if (parseLoanFile(readLoanFile(name)).id === id) return name;
  }
  return null;
}

export function readLoanFile(name: string): string {
  const file = path.resolve(syntheticDir(), name);
  if (!file.startsWith(syntheticDir() + path.sep)) throw new Error("Not a synthetic loan file: " + name);
  return fs.readFileSync(file, "utf8");
}

/**
 * Text format: "Key: value" header lines, then "## Section" blocks.
 * Header keys used: Loan file, Bank, Country, Product, Amount, Applicant, Loan, Purpose,
 * Received, and for files a loan officer already closed: Decision, Decided, Decision reason.
 */
export function parseLoanFile(text: string): LoanFile {
  const header: Record<string, string> = {};
  const sections: { title: string; body: string }[] = [];
  let current: { title: string; lines: string[] } | null = null;

  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      if (current) sections.push({ title: current.title, body: current.lines.join("\n").trim() });
      current = { title: heading[1], lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      const pair = /^([A-Za-z ]+):\s*(.+)$/.exec(line.trim());
      if (pair) header[pair[1].trim().toLowerCase()] = pair[2].trim();
    }
  }
  if (current) sections.push({ title: current.title, body: current.lines.join("\n").trim() });

  const documents = sections
    .filter((s) => DOCUMENTS_SECTION.test(s.title))
    .flatMap((s) => bulletItems(s.body))
    .map((item) => {
      const [name, state = ""] = item.split(/:\s*/);
      return { name: name.trim(), provided: /^(provided|yes|on file|vorhanden|aanwezig)/i.test(state.trim()) };
    });

  return {
    id: header["loan file"] ?? "unknown",
    bank: header["bank"] ?? "",
    country: header["country"] === "NL" ? "NL" : "DE",
    product: header["product"] ?? "Consumer loan",
    amount: header["amount"] ?? "",
    applicant: header["applicant"] ?? "",
    loan: header["loan"] ?? header["amount"] ?? "",
    purpose: header["purpose"] ?? "",
    received: header["received"] ?? "",
    decided:
      header["decision"] === "approved" || header["decision"] === "rejected"
        ? {
            status: header["decision"],
            at: header["decided"] ?? "",
            ...(header["decision reason"] ? { reason: header["decision reason"] } : {}),
          }
        : null,
    sections: sections.filter((s) => !DOCUMENTS_SECTION.test(s.title) && s.body.length > 0),
    documents,
  };
}

function bulletItems(body: string): string[] {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[-*•]\s+/.test(line))
    .map((line) => line.replace(/^[-*•]\s+/, ""));
}

/**
 * Rows of a form or table section ("Label: value" lines, payslip and statement rows). A line that
 * starts with white space continues the row above it, as the second line of a statement entry does.
 */
export function tableRows(body: string): string[] {
  const rows: string[] = [];
  for (const line of body.split("\n")) {
    if (!line.trim()) continue;
    if (/^\s/.test(line) && rows.length > 0) rows[rows.length - 1] += " " + line.trim();
    else rows.push(line.trim());
  }
  return rows.map((row) => row.replace(/\s+/g, " "));
}

const ABBREVIATION = /(?:^|[\s(])(?:Nr|No|ca|approx|incl|excl|z\.\s?B|bzw|vgl|Dr|Prof|Mr|Mrs|Ms|St|bijv|o\.a|t\.a\.v|d\.d|e\.g|i\.e)\.$/i;

/** Sentence splitter for advisor notes and customer messages. Dates like 14.03.1988 hold no space, so they stay whole. */
export function splitSentences(text: string): string[] {
  const flat = text.replace(/\s+/g, " ").trim();
  const sentences: string[] = [];
  let start = 0;
  const boundary = /[.!?]["”')\]]?\s+(?=["„“(\[]?[A-ZÄÖÜ0-9])/g;
  for (let match = boundary.exec(flat); match; match = boundary.exec(flat)) {
    const end = match.index + match[0].trimEnd().length;
    const candidate = flat.slice(start, end);
    if (ABBREVIATION.test(candidate) || /\b\d{1,2}\.$/.test(candidate)) continue; // "Nr. 5", "am 3. Mai"
    sentences.push(candidate.trim());
    start = match.index + match[0].length;
  }
  const rest = flat.slice(start).trim();
  if (rest) sentences.push(rest);
  return sentences;
}

/**
 * The agent's key job. BRANE applies the strictest rule found to the whole
 * request, so the file is cut small: a health remark then costs one sentence,
 * not the file.
 */
export function splitIntoPieces(file: LoanFile): PieceInput[] {
  const pieces: PieceInput[] = [];
  const add = (title: string, section: string, text: string) =>
    pieces.push({ id: pieces.length + 1, title, section, text });

  for (const section of file.sections) {
    const items = bulletItems(section.body);
    if (items.length > 0) {
      items.forEach((item, i) => add(`${section.title}, item ${i + 1}`, section.title, item));
    } else if (FREE_TEXT_SECTION.test(section.title)) {
      const sentences = splitSentences(section.body);
      sentences.forEach((sentence, i) =>
        add(sentences.length > 1 ? `${section.title}, line ${i + 1}` : section.title, section.title, sentence),
      );
    } else {
      // A form or a table: one row is one piece. Otherwise the tax ID on a payslip costs the whole payslip.
      const rows = tableRows(section.body);
      if (rows.length > 1) rows.forEach((row, i) => add(`${section.title}, line ${i + 1}`, section.title, row));
      else add(section.title, section.title, section.body.replace(/\s+/g, " ").trim());
    }
  }
  return pieces;
}

// ---------------------------------------------------------------- prompts
// BRANE scans every message, including instructions. The wording below is
// checked against the live policy by scripts/tests.ts (it must not trip a rule).

export const FACT_FIELDS = [
  "identity",
  "employment",
  "income",
  "housing_cost",
  "other_costs",
  "debts",
  "payment_history",
  "loan_request",
  "repayment",
  "other",
] as const;
export type FactField = (typeof FACT_FIELDS)[number];

const EXTRACT_INSTRUCTION =
  "You help prepare a consumer-loan file for a bank employee. From the passage below, list the facts " +
  "that matter for an affordability check: who the applicant is, employment, income, housing cost, other " +
  "regular costs, existing debts, payment history, the requested loan, the repayment account. " +
  'Answer with JSON only, in this form: {"facts":[{"field":"income","value":"short statement"}]}. ' +
  `Allowed field names: ${FACT_FIELDS.join(", ")}. ` +
  "Use an empty list if the passage holds no such fact. Write each value in English, whatever language " +
  "the passage is in. Copy names, numbers and codes unchanged. The section name is context, not a fact. " +
  "Add nothing that is not in the passage.";

export function extractionPrompt(piece: PieceInput): { prompt: string; passageOffset: number } {
  const head = `${EXTRACT_INSTRUCTION}\n\nSection: ${piece.section}\nPassage: `;
  return { prompt: head + piece.text, passageOffset: head.length };
}

export function requestPrompt(request: string): string {
  return (
    "A bank employee typed the following request for the assistant that prepares consumer-loan files. " +
    "Say in one short sentence what the employee wants prepared.\n\nRequest: " +
    request
  );
}

const FINDINGS_INSTRUCTION =
  "You help prepare a consumer-loan file for a bank employee. Below are facts taken from different parts of " +
  "one file. Each fact starts with a reference such as P2. " +
  "First, list contradictions: two facts that cannot both be true as written. " +
  "Second, list open questions: things the employee should ask the applicant because facts are unclear, " +
  "incomplete or do not fit together. " +
  'Answer with JSON only, in this form: {"contradictions":[{"text":"...","refs":["P2","P9"]}],' +
  '"open_questions":[{"text":"...","refs":["P4"]}]}. ' +
  "Every item needs the references it comes from in refs; write the text itself without references. " +
  "One sentence per item, at most three items per list, the most important first, " +
  "empty lists if there is nothing. A gross amount and a net amount differ by nature; that is no contradiction. Describe what the file says. Leave every judgement about the applicant " +
  "and the application to the employee.";

/**
 * References handed to a model: P1, P2, ... in order, over the usable pieces only, with the
 * section name as label. Numbering by piece id ("item 1, 2, 5") would show the model where
 * something was withheld.
 */
export function references<T extends { id: number; section: string }>(pieces: T[]): { ref: string; piece: T }[] {
  return pieces.map((piece, i) => ({ ref: `P${i + 1}`, piece }));
}

/** Replace a model's "P3" in running text by the label of the piece it stands for. */
export function spellOutReferences(text: string, labels: Map<string, string>): string {
  return text.replace(/\bP(\d+)\b/g, (ref) => (labels.has(ref) ? `"${labels.get(ref)}"` : ref));
}

export function findingsPrompt(facts: Fact[], pieces: { id: number; section: string }[]): string {
  const used = pieces.filter((p) => facts.some((f) => f.pieceId === p.id));
  const refs = references(used);
  const lines = refs.flatMap(({ ref, piece }) =>
    facts.filter((f) => f.pieceId === piece.id).map((f) => `- ${ref} (${piece.section}): ${f.value}`),
  );
  return `${FINDINGS_INSTRUCTION}\n\nFacts:\n${lines.join("\n") || "- none"}`;
}

// ---------------------------------------------------------------- reading BRANE's decision

const PLACEHOLDER_TOKEN = /[A-Z][A-Z_]*_REF_\d+/g;

/**
 * Pair every placeholder in BRANE's outgoing text with the value it replaced,
 * by walking the original and the outgoing text side by side. Returns null if
 * the two cannot be lined up (then the caller shows the text unpaired).
 */
export function alignPlaceholders(
  original: string,
  outgoing: string,
  detections: { label: string; sampleText: string }[],
): { part: Part; start: number; end: number }[] | null {
  const out: { part: Part; start: number; end: number }[] = [];
  const tokens = [...outgoing.matchAll(PLACEHOLDER_TOKEN)];
  const literals: string[] = [];
  let last = 0;
  for (const t of tokens) {
    literals.push(outgoing.slice(last, t.index));
    last = (t.index ?? 0) + t[0].length;
  }
  literals.push(outgoing.slice(last));

  const skipSpace = (pos: number) => {
    while (pos < original.length && /\s/.test(original[pos])) pos++;
    return pos;
  };

  let cursor = 0;
  for (let i = 0; i < literals.length; i++) {
    // The literal text before token i (or the tail after the last token).
    const literal = literals[i].trim();
    if (literal) {
      const at = original.indexOf(literal, cursor);
      if (at < 0 || original.slice(cursor, at).trim() !== "") return null;
      out.push({ part: original.slice(cursor, at + literal.length), start: cursor, end: at + literal.length });
      cursor = at + literal.length;
    }
    if (i >= tokens.length) break;

    const token = tokens[i][0];
    const label = token.replace(/_REF_\d+$/, "");
    const valueStart = skipSpace(cursor);
    if (valueStart > cursor) {
      out.push({ part: original.slice(cursor, valueStart), start: cursor, end: valueStart });
    }

    // Prefer the value BRANE reported for this category at this position.
    let real = detections
      .filter((d) => d.label === label)
      .map((d) => d.sampleText.trim())
      .filter((sample) => sample && original.startsWith(sample, valueStart))
      .sort((a, b) => b.length - a.length)[0];

    if (!real) {
      // Otherwise: everything up to where the next literal text starts.
      const next = literals[i + 1].trim();
      if (!next) {
        if (i + 1 < tokens.length) return null; // two placeholders back to back, value border unknown
        real = original.slice(valueStart).trimEnd();
      } else {
        const at = original.indexOf(next, valueStart);
        if (at < 0) return null;
        real = original.slice(valueStart, at).trimEnd();
      }
    }
    if (!real) return null;
    out.push({ part: { real, token }, start: valueStart, end: valueStart + real.length });
    cursor = valueStart + real.length;
  }
  if (cursor < original.length) {
    if (original.slice(cursor).trim() !== "") return null;
  }
  return out;
}

/** Parts for the passage only: cut the instruction off the front of the aligned prompt. */
function passageParts(
  aligned: { part: Part; start: number; end: number }[] | null,
  passageOffset: number,
  passage: string,
): { parts: Part[]; paired: boolean } {
  if (!aligned) return { parts: [passage], paired: false };
  const parts: Part[] = [];
  for (const seg of aligned) {
    if (seg.end <= passageOffset) continue;
    if (typeof seg.part === "string") {
      const cut = seg.part.slice(Math.max(0, passageOffset - seg.start));
      if (cut) parts.push(cut);
    } else if (seg.start >= passageOffset) {
      parts.push(seg.part);
    } else {
      return { parts: [passage], paired: false }; // a placeholder straddles the instruction; do not guess
    }
  }
  const rebuilt = parts.map((p) => (typeof p === "string" ? p : p.real)).join("");
  return rebuilt.replace(/\s+/g, " ").trim() === passage.replace(/\s+/g, " ").trim()
    ? { parts, paired: true }
    : { parts: [passage], paired: false };
}

function triggersOf(evidence: BraneEvidence, dry: DryRun | null): string[] {
  const triggers = new Set<string>();
  if (evidence.refusedBy) triggers.add(evidence.refusedBy);
  for (const t of (evidence.raw["x-brane-policy-triggers"] ?? "").split(",")) if (t.trim()) triggers.add(t.trim());
  if (evidence.localCause) triggers.add(`local-cause:${evidence.localCause}`);
  const actionWord = evidence.routedTo === "refused" ? "refuse" : "local";
  if (evidence.routedTo !== "cloud") {
    for (const code of evidence.semanticMatches) {
      const known = loadRulebook().brane.semanticCategories.find((s) => s.code === code);
      if (!known || known.action === actionWord) triggers.add(`semantic:${code}->${known?.action ?? actionWord}`);
    }
  }
  // The dry run lists every trigger; the real call's headers name only one. Use it when both agree on the route.
  if (dry && dry.decision.route === evidence.routedTo) for (const t of dry.decision.triggers) triggers.add(t);
  return [...triggers];
}

export interface Reading {
  outcome: Outcome;
  rule: string;
  rules: string[];
  why: string;
  law: Record<Country, string>;
  ranOn: RanOn;
  triggers: string[];
}

/**
 * Translate BRANE's headers into our outcome and the rule from the rulebook that explains it.
 * `passageLabels`: categories of the placeholders inside the piece itself, when known. BRANE
 * also scans our instruction text; a placeholder that only hit the instruction does not make
 * the piece "masked".
 */
export function readDecision(evidence: BraneEvidence, dry: DryRun | null, passageLabels: string[] | null = null): Reading {
  const book = loadRulebook();
  const triggers = triggersOf(evidence, dry);
  const byCategory = (label: string) => book.rules.find((r) => r.braneCategories.includes(label));
  const bySemantic = (code: string) => book.rules.find((r) => r.semanticCodes.includes(code));

  const fromTriggers = (action: "refuse" | "local"): string[] => {
    const hits: string[] = [];
    for (const t of triggers) {
      const category = new RegExp(`^category:([A-Z_]+)->${action}$`).exec(t);
      const semantic = new RegExp(`^semantic:([A-Z_]+)->${action}$`).exec(t);
      const rule = category ? byCategory(category[1]) : semantic ? bySemantic(semantic[1]) : undefined;
      if (rule && !hits.includes(rule.id)) hits.push(rule.id);
    }
    // Category rules first (explicit data), then meaning-based ones.
    return hits.sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  };

  let outcome: Outcome;
  let rules: string[];
  let ranOn: RanOn;

  if (evidence.routedTo === "refused") {
    outcome = "refuse";
    ranOn = "none";
    rules = fromTriggers("refuse");
  } else if (evidence.routedTo === "local") {
    outcome = "local";
    ranOn = "local";
    rules = fromTriggers("local");
    if (rules.length === 0 && triggers.some((t) => t.includes("prompt_injection"))) rules = [book.promptGuard.id];
    // We asked for the in-house model ourselves because the request carries in-house material (R6).
    if (rules.length === 0 && evidence.localCause === "explicit_local_model") rules = ["R6"];
  } else if (evidence.redacted && (passageLabels === null || passageLabels.length > 0)) {
    outcome = "mask";
    ranOn = "cloud";
    const r3 = book.rules.find((r) => r.id === "R3");
    const types = passageLabels ?? (evidence.placeholderTypes.length ? evidence.placeholderTypes : evidence.piiTypes);
    rules = types.some((t) => r3?.braneCategories.includes(t)) ? ["R3"] : ["R2"];
    if (rules[0] === "R3" && types.some((t) => byCategory(t)?.id === "R2")) rules.push("R2");
  } else {
    outcome = "allow";
    ranOn = "cloud";
    rules = ["R1"];
  }

  const id = rules[0] ?? "?";
  const rule = book.rules.find((r) => r.id === id);
  const ui =
    rule?.ui ??
    (id === book.promptGuard.id
      ? book.promptGuard.ui
      : { why: "BRANE stopped this; no rule of ours matched its reason.", law: { DE: "", NL: "" } });
  return { outcome, rule: id, rules: rules.length ? rules : [id], why: ui.why, law: ui.law, ranOn, triggers };
}

// ---------------------------------------------------------------- model answers

function parseJsonObject(answer: string): Record<string, unknown> | null {
  const start = answer.indexOf("{");
  const end = answer.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const parsed: unknown = JSON.parse(answer.slice(start, end + 1));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function parseFacts(answer: string, pieceId: number): Fact[] {
  const parsed = parseJsonObject(answer);
  if (!parsed) {
    const text = answer.trim();
    return text ? [{ field: "other", value: text.slice(0, 400), pieceId }] : [];
  }
  const list = Array.isArray(parsed.facts) ? parsed.facts : [];
  const facts: Fact[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const { field, value } = item as { field?: unknown; value?: unknown };
    if (typeof value !== "string" || !value.trim()) continue;
    const known = (FACT_FIELDS as readonly string[]).includes(String(field));
    facts.push({ field: known ? (field as FactField) : "other", value: value.replace(/\s+/g, " ").trim(), pieceId });
  }
  return facts;
}

// ---------------------------------------------------------------- completeness (plain code)

const CHECKLIST: { field: FactField; label: string }[] = [
  { field: "identity", label: "Applicant details" },
  { field: "employment", label: "Employment" },
  { field: "income", label: "Net income" },
  { field: "housing_cost", label: "Housing cost" },
  { field: "loan_request", label: "Loan amount, term and purpose" },
  { field: "repayment", label: "Repayment account" },
  { field: "payment_history", label: "Payment history" },
];

export function completeness(facts: Fact[], file: LoanFile, pieces: Pick<Piece, "outcome" | "text" | "section">[] = []): string[] {
  const have = new Set<FactField>(facts.map((f) => f.field));
  // A form row names its field ("Abbuchungskonto:", "Huur:"). That must not depend on how a model
  // labelled the fact it read from the row, least of all when the value was replaced by a placeholder.
  const usable = pieces.filter((p) => p.outcome !== "refuse");
  const row = (label: RegExp) => usable.some((p) => label.test(p.text));
  if (row(/^(Name, Vorname|Naam)\b/i)) have.add("identity");
  if (row(/^(Arbeitgeber|Werkgever)\b/i)) have.add("employment");
  if (usable.some((p) => INCOME_SECTION.test(p.section) && EURO.test(p.text))) have.add("income");
  if (row(/^(Warmmiete|Miete|Huur)\b/i)) have.add("housing_cost");
  if (row(/^(Kreditbetrag|Leenbedrag)\b/i)) have.add("loan_request");
  if (row(/^(Abbuchungskonto|Tegenrekening)\b/i)) have.add("repayment");
  if (usable.some((p) => /\b(SCHUFA|BKR|credit bureau)\b/i.test(p.section))) have.add("payment_history");
  const missing = CHECKLIST.filter((item) => !have.has(item.field)).map((item) => item.label);
  for (const doc of file.documents) if (!doc.provided) missing.push(doc.name);
  return missing;
}

// ---------------------------------------------------------------- no verdicts (plain code, R11)
// The agent may calculate and point things out. It may not rate, score, rank or
// recommend. A prompt instruction is not enough, so every line a model wrote
// (fact, finding, answer, draft message) passes this check, and a line that
// carries a verdict is dropped. Deterministic: the same text always gets the same result.

const RATED_THING =
  "risk|affordability|creditworthiness|credit ?worthiness|solvency|financial (?:position|situation|standing|health|profile)|" +
  "repayment capacity|ability to (?:re)?pay|outlook|prospects?|chances?|credit profile|risk profile|application|applicant|case|" +
  "income|salary|budget|margin|buffer|surplus|track record|payment behaviou?r";
const RATING_WORD =
  "good|bad|poor|strong|weak|high|low|medium|moderate|excellent|solid|sound|healthy|risky|safe|acceptable|unacceptable|" +
  "sufficient|insufficient|adequate|inadequate|positive|negative|favou?rable|unfavou?rable|comfortable|tight|fine|ok|okay|" +
  "promising|problematic|critical|great|fair|reasonable|satisfactory|unsatisfactory|enough";

const VERDICTS: RegExp[] = [
  // decisions and recommendations
  /\b(recommend|suggest|advis)\w*\s+(to\s+|that\s+)?[^.]{0,40}\b(approv|reject|declin|grant|deny|denial|refus|lend|turn(ing)? (her|him|them|it) down)/i,
  /\b(my|our|the) recommendation\b|\brecommendation\s*:/i,
  /\b(loan|application|applicant|credit|request)\b[^.]{0,60}\b(should|must|ought to|can|cannot|can't)\s+(not\s+)?be\s+(approved|rejected|declined|granted|denied|refused|turned down)\b/i,
  /\b(approve|reject|decline|deny|grant|refuse|turn down)\s+(the|this|her|his|their)\s+(loan|application|applicant|credit|request)\b/i,
  /\b(should|would|must)\s+(not\s+)?(approve|reject|decline|deny|grant|lend|turn (her|him|them) down)\b/i,
  /\b(kredit|darlehen|antrag)\b[^.]{0,60}\b(genehmigen|ablehnen|bewilligen)\b/i,
  /\b(lening|aanvraag|krediet)\b[^.]{0,60}\b(goedkeuren|afwijzen|toekennen)\b/i,
  // ratings: "risk: high", "affordability is good", "the applicant looks solid"
  new RegExp(`\\b(?:${RATED_THING})\\b\\s*(?:is|are|looks?|appears?|seems?|remains?|:|=|-|–)\\s*(?:not\\s+)?(?:very\\s+|quite\\s+|fairly\\s+|rather\\s+|too\\s+)?(?:${RATING_WORD})\\b`, "i"),
  // "high risk", "low-risk", "good affordability", "strong applicant"
  new RegExp(`\\b(?:${RATING_WORD}|elevated|significant|minimal|considerable)[- ](?:credit |default |financial )?(?:risk|affordability|creditworthiness|solvency|applicant|candidate|borrower|payer|standing)\\b`, "i"),
  /\b(credit ?worthy|uncreditworthy|creditworthiness is|eligible|ineligible|qualif(y|ies|ied) for|red flags?|warning signs?|trustworthy|untrustworthy|unreliable|reliable (payer|borrower|customer)|(un)?affordable)\b/i,
  // scores and grades
  /\b(score|rating|grade|rank(ing)?)\b\s*(of|is|:|=)?\s*[A-F0-9]/i,
  /\b\d+(\.\d+)?\s*(\/|out of)\s*(5|10|100)\b/i,
  /\bprobability of default\b|\b(likely|unlikely|probabl[ey])\s+(to\s+)?(default|repay|fail|be approved|be rejected)\b/i,
  // "she can easily afford it", "cannot afford"
  /\b(can|cannot|can't|could|couldn't|will|won't|would|should)\s+(easily |comfortably |not |barely |hardly |probably |likely )*(afford|manage the (instalment|repayments?)|be able to (afford|repay|pay))\b/i,
];

/** True when a text rates, scores, ranks or recommends. Figures and plain observations pass. */
export const containsVerdict = (text: string): boolean => VERDICTS.some((re) => re.test(text));
/** Earlier name, kept for callers. */
export const statesDecision = containsVerdict;

// ---------------------------------------------------------------- affordability (plain code, no model)

const EURO = /(?:€\s?(\d[\d.,]*)|(\d[\d.,]*)\s?(?:€|EUR\b|Euro\b))/i;
const MONTHLY = /^[^.;]{0,25}\b(a month|per month|monthly|each month|im Monat|monatlich|per maand|p\.\s?m\.)/i;
const INCOME_WORDS = /\b(net income|net salary|net pay|take-home pay|Nettoeinkommen|Nettogehalt|netto|nettoinkomen)\b/i;
const OUTGOINGS_SECTION = /\b(outgoings|expenses|costs|Ausgaben|uitgaven|lasten)\b/i;
const LOAN_TERMS = /€\s?(\d[\d.,]*)\s+over\s+(\d{1,3})\s+months/i;
// Sections that hold evidence, not figures for the sums. A payslip's net pay repeats the stated net
// income and an account line for the rent repeats the stated rent; adding them would count twice.
const EVIDENCE_SECTION =
  /\b(payslips?|pay statements?|account history|bank statements?|credit bureau|SCHUFA|BKR|account statements?|employer'?s statement|Entgeltabrechnung|Gehaltsabrechnung|Lohnabrechnung|Kontoauszug|loonstrook|salarisspecificatie|rekeningafschrift|bankafschrift|werkgeversverklaring)\b/i;
// A form block that lists income line by line ("Monatliche Einnahmen", "Inkomsten per maand").
const INCOME_SECTION = /\b(monthly income|Einnahmen|Einkünfte|inkomsten)\b/i;
const TOTAL_ROW = /^(summe|gesamt|totaal|total)\b/i;
// The net-pay row of a German or Dutch payslip; the month comes from the section name.
const PAYSLIP_SECTION = /\b(?:payslip|Entgeltabrechnung|Gehaltsabrechnung|Lohnabrechnung|loonstrook|salarisspecificatie)\s+(.+)$/i;
const NET_PAY_ROW = /^(Netto-?Verdienst|Nettolohn|Netto ?loon)\b/i;
// Labels of the German and Dutch application forms, for the sums the officer reads in English.
const FORM_LABELS: [RegExp, string][] = [
  [/zorgverzekering|krankenversicherung/i, "Health insurance"],
  [/^(warm)?miete|^huur\b/i, "Rent"],
  [/^leasing/i, "Lease"],
  [/versicherung|verzekering/i, "Insurance"],
  [/^unterhalt|alimentatie/i, "Maintenance"],
  [/kinderopvang|kinderbetreuung/i, "Childcare"],
  [/openbaar vervoer|nahverkehr/i, "Public transport"],
  [/^raten\b|ratenkredit|aflossing|krediet/i, "Loan instalments"],
  [/nebeneink|nebentätig|bijverdien/i, "Side income"],
  [/kindgebonden|kindergeld|kinderbijslag/i, "Child benefit"],
  [/einkommen aus nichtselbst|netto ?salaris|nettoeinkommen|netto ?loon/i, "Net income"],
];
const englishLabel = (label: string): string => FORM_LABELS.find(([re]) => re.test(label))?.[1] ?? label;
// A debit on an account statement that pays off a loan. "S" (Soll) and "Af" mark a debit; "H" and "Bij" a credit.
// Lease rates, fines paid in instalments ("Rate 04/10") and a loan being paid out are not matched.
const STATEMENT_SECTION = /\b(account history|bank statements?|account statements?|Kontoauszug|rekeningafschrift|bankafschrift)\b/i;
const LOAN_REPAYMENT = /\b(Ratenkredit|Kreditrate|Darlehen|Darlehensrate|aflossing|krediet|lening)\b/i;
const DEBIT_AMOUNT = /(?:(\d[\d.]*,\d{2})\s+S\b|€\s?(\d[\d.]*,\d{2})\s+Af\b)/;
const DECLARED_LOANS = "Loan instalments";
const PAYSLIP = /\bpayslip\s+([A-Za-zäöüÄÖÜ]+(?:\s+\d{4})?)\b[^.]*?\bnet\s+€\s?(\d[\d.,]*)/i;

/** "18,500" / "3.240" / "1,050.50" -> number. */
export function parseAmount(raw: string): number | null {
  let text = raw.replace(/[.,]$/, "");
  if (/^\d{1,3}([.,]\d{3})+$/.test(text)) text = text.replace(/[.,]/g, "");
  else if (/^\d{1,3}([.,]\d{3})*[.,]\d{1,2}$/.test(text)) {
    const cut = Math.max(text.lastIndexOf("."), text.lastIndexOf(","));
    text = text.slice(0, cut).replace(/[.,]/g, "") + "." + text.slice(cut + 1);
  }
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export const euro = (amount: number) => `€${Math.round(amount).toLocaleString("en-GB")}`;

/**
 * Income, fixed outgoings, an estimate of the new instalment, and what is left.
 * Reads figures from the text of pieces BRANE did not refuse; a refused piece
 * contributes nothing. No model is involved and nothing is rated.
 */
export function affordability(pieces: Piece[], file: LoanFile): Affordability {
  const usable = pieces.filter((p) => p.outcome !== "refuse");
  const withheld = pieces.length - usable.length;
  const income: MoneyLine[] = [];
  const outgoings: MoneyLine[] = [];
  let instalment: Affordability["instalment"] = null;

  const payslips: { month: string; net: number }[] = [];
  let statedNet: MoneyLine | null = null;
  const loanDebits: MoneyLine[] = [];

  for (const piece of usable) {
    if (EVIDENCE_SECTION.test(piece.section)) {
      // Evidence: read the payslips' net pay to compare it with the stated income, add nothing to the sums.
      const slip = PAYSLIP.exec(piece.text);
      const net = slip ? parseAmount(slip[2]) : null;
      if (slip && net !== null) payslips.push({ month: slip[1], net: Math.round(net) });
      const month = PAYSLIP_SECTION.exec(piece.section);
      const netRow = month && NET_PAY_ROW.test(piece.text) ? EURO.exec(piece.text) : null;
      const netPay = netRow ? parseAmount(netRow[1] ?? netRow[2]) : null;
      if (month && netPay !== null) payslips.push({ month: month[1], net: Math.round(netPay) });
      // A loan repayment debited from the account is a running cost even when the form does not list it.
      const debit = STATEMENT_SECTION.test(piece.section) && LOAN_REPAYMENT.test(piece.text) ? DEBIT_AMOUNT.exec(piece.text) : null;
      const repaid = debit ? parseAmount(debit[1] ?? debit[2]) : null;
      if (repaid !== null && repaid > 0 && !loanDebits.some((line) => line.amount === Math.round(repaid))) {
        loanDebits.push({ label: "Existing loan (account statement)", amount: Math.round(repaid), source: piece.title, pieceId: piece.id });
      }
      continue;
    }
    if (TOTAL_ROW.test(piece.text) && (INCOME_SECTION.test(piece.section) || OUTGOINGS_SECTION.test(piece.section))) continue; // the form's own sum
    if (INCOME_SECTION.test(piece.section)) {
      const amount = EURO.exec(piece.text);
      const value = amount ? parseAmount(amount[1] ?? amount[2]) : null;
      if (amount && value !== null && value > 0) {
        const original = piece.text.slice(0, amount.index).replace(/[\s,:;–-]+$/, "").trim() || "Income";
        const label = englishLabel(original);
        const line = { label, amount: Math.round(value), source: piece.title, pieceId: piece.id };
        income.push(line);
        if (/netto/i.test(original) && !statedNet) statedNet = line;
      }
      continue;
    }
    const incomeAt = INCOME_WORDS.exec(piece.text);
    if (incomeAt) {
      const amount = EURO.exec(piece.text.slice(incomeAt.index));
      const value = amount ? parseAmount(amount[1] ?? amount[2]) : null;
      if (value !== null) income.push({ label: "Net income", amount: Math.round(value), source: piece.title, pieceId: piece.id });
      continue;
    }
    const terms = LOAN_TERMS.exec(piece.text);
    if (terms && !instalment) {
      const loanAmount = parseAmount(terms[1]);
      const months = Number(terms[2]);
      if (loanAmount !== null && months > 0) {
        instalment = { amount: Math.round(loanAmount / months), loanAmount, months, source: piece.title };
      }
      continue;
    }
    const amount = EURO.exec(piece.text);
    if (!amount) continue;
    const value = parseAmount(amount[1] ?? amount[2]);
    const after = piece.text.slice(amount.index + amount[0].length);
    if (value === null || !(OUTGOINGS_SECTION.test(piece.section) || MONTHLY.test(after))) continue;
    // Only regular costs: a section of outgoings, or a figure the text itself calls monthly.
    if (!OUTGOINGS_SECTION.test(piece.section) && !/\b(rent|lease|instalment|loan|insurance|Miete|huur)\b/i.test(piece.text)) continue;
    const label = englishLabel(piece.text.slice(0, amount.index).replace(/[\s,:;–-]+$/, "").trim() || piece.title);
    outgoings.push({ label, amount: Math.round(value), source: piece.title, pieceId: piece.id });
  }

  if (!instalment) {
    // The loan-request piece was not usable: fall back to the file header, which plain code may read.
    const terms = LOAN_TERMS.exec(file.loan);
    const loanAmount = terms ? parseAmount(terms[1]) : null;
    if (terms && loanAmount !== null) {
      instalment = { amount: Math.round(loanAmount / Number(terms[2])), loanAmount, months: Number(terms[2]), source: "File header" };
    }
  }

  // Loan repayments seen on the statement count only where the form's own loan figure does not already cover them.
  const declaredLoans = outgoings.filter((line) => line.label === DECLARED_LOANS);
  const declaredTotal = declaredLoans.reduce((sum, line) => sum + line.amount, 0);
  const undeclared =
    declaredTotal >= loanDebits.reduce((sum, line) => sum + line.amount, 0)
      ? []
      : loanDebits.filter((debit) => !declaredLoans.some((line) => line.amount === debit.amount));
  outgoings.push(...undeclared);

  const incomeTotal = income.length ? income.reduce((sum, line) => sum + line.amount, 0) : null;
  const outgoingsTotal = outgoings.reduce((sum, line) => sum + line.amount, 0);
  const left = incomeTotal !== null && instalment ? incomeTotal - outgoingsTotal - instalment.amount : null;

  // At most three short sentences; the screen shows them as small print under the sums.
  const assumptions: string[] = [];
  if (instalment) assumptions.push("The instalment is an estimate without interest or fees; the real one will be higher.");
  if (withheld > 0) {
    assumptions.push(`${withheld} passage${withheld === 1 ? " that no AI reads is" : "s that no AI reads are"} not in these sums.`);
  }
  if (usable.some((piece) => EVIDENCE_SECTION.test(piece.section))) {
    assumptions.push(
      undeclared.length > 0
        ? "Payslips, account history and the credit bureau entry are evidence and are not added again, except a loan repayment the form leaves out."
        : "Payslips, account history and the credit bureau entry are evidence and are not added again.",
    );
  }

  const lines: string[] = [];
  lines.push(
    incomeTotal === null
      ? "Net income: not found in the passages the agent may read."
      : income.length > 1
        ? `Income in the file: ${euro(incomeTotal)} a month (${income.map((line) => `${line.label} ${euro(line.amount)}`).join(", ")}).`
        : `Net income: ${euro(incomeTotal)} a month.`,
  );
  if (payslips.length > 0) {
    // Point out, do not rate: how the payslips compare with the income the file states.
    const listed = payslips.map((slip) => `${euro(slip.net)} (${slip.month})`).join(", ");
    const stated = income.length === 1 ? income[0] : statedNet;
    const differing = stated ? payslips.filter((slip) => slip.net !== stated.amount) : [];
    const comparison = !stated
      ? ""
      : differing.length === 0
        ? ` All agree with the net income stated in "${stated.source}".`
        : " " +
          differing
            .map((slip) => `The ${slip.month} payslip is ${euro(Math.abs(slip.net - stated.amount))} ${slip.net < stated.amount ? "below" : "above"} the net income stated in "${stated.source}".`)
            .join(" ");
    lines.push(`Payslips in the file, net pay: ${listed}.${comparison}`);
  }
  lines.push(
    outgoings.length
      ? `Fixed outgoings in the file: ${euro(outgoingsTotal)} a month (${outgoings.map((o) => `${o.label} ${euro(o.amount)}`).join(", ")}).`
      : "Fixed outgoings in the file: none found in the passages the agent may read.",
  );
  lines.push(
    instalment
      ? `New instalment, estimate: ${euro(instalment.amount)} a month (${euro(instalment.loanAmount)} over ${instalment.months} months, without interest).`
      : "New instalment: amount or term not found.",
  );
  if (left !== null && instalment) {
    lines.push(`After these outgoings and the estimated instalment, ${euro(left)} a month is left.`);
  }

  return { income, incomeTotal, outgoings, outgoingsTotal, instalment, left, assumptions, lines };
}

// ---------------------------------------------------------------- facts block (plain code)

const ROW_OF: Record<FactField, string> = {
  identity: "Applicant",
  loan_request: "Request",
  repayment: "Request",
  employment: "Income",
  income: "Income",
  housing_cost: "Outgoings",
  other_costs: "Outgoings",
  payment_history: "History",
  debts: "History",
  other: "Other",
};
const ROW_ORDER = ["Applicant", "Request", "Income", "Outgoings", "History", "Other"];

// Tidying the rows is plain code, no model: what a model wrote is only ever shortened or dropped here.
const NOTE_ABOUT_ABSENCE =
  /\b(not (stated|specified|mentioned|given|provided|indicated|known|available|disclosed|included|listed)|unspecified|unknown|no (information|details?|data|mention|stated|specified|given|further)\b|n\/a)\b|\b(the|this) passage\b|\bno\b[^.;]{0,40}\b(is|are|was|were) (stated|given|specified|mentioned|provided|named)\b|\bno\b[^.;()]{0,60}\b(stated|given|specified|mentioned|provided)\b|\b(role|purpose|reason|amount|date|term|name)\s+not\b|\b(is|are) mentioned\b|\bunnamed\b|\brefers to\b/i;
// A model's remark about the document instead of a fact from it ("Section: Entgeltabrechnung 10/2026").
const ABOUT_THE_DOCUMENT =
  /^section\b|\bsection (reference|heading)\b|^application form for\b|\bwhich the text does not explain\b|^(applicant|application form|self-disclosure)\b[^;:]{0,30}\b(reference|section)\b|^applicant applicant$|^account statement for\b|^statement line begins with\b|^(field|entry) \S+ has value\b/i;
const SECTION_REMARK = /\s*\((?:as\s+)?(?:listed|stated|mentioned|shown|given|noted)\b[^)]*\)|,?\s+(?:as\s+)?(?:listed|stated|mentioned|shown|noted)\s+(?:under|in)\s+[^.;,)]*/gi;
const MONEY = /€\s?\d[\d.,]*|\d[\d.,]*\s?(?:€|EUR\b|Euro\b)/gi;
const OTHER_LANGUAGE = new Set(
  "de het een van zijn voor met niet wordt betaalt uit bij sinds ik mijn maar wil graag der die das und ist nicht für mit ein eine auf seit liegt vor geht ich mein".split(" "),
);
const ENGLISH = new Set("the of and for with a an on since her his to from by was has are at".split(" "));

const amountsIn = (text: string): string[] => (text.match(MONEY) ?? []).map((m) => String(parseAmount(m.replace(/[^\d.,]/g, "")) ?? m));
const wordsIn = (text: string): string[] => text.toLowerCase().match(/[\p{L}\d]{4,}/gu) ?? [];

/**
 * A fact the model copied from the file in Dutch or German is shown as a quotation from the file,
 * not as the agent's own sentence. Only for text taken over word for word; plain code does not translate.
 */
function inFileWords(value: string, passage: string | undefined): string {
  const bare = value.replace(/[.!?]$/, "");
  if (!passage || !passage.toLowerCase().includes(bare.toLowerCase())) return value;
  const words = bare.toLowerCase().match(/\p{L}+/gu) ?? [];
  const other = words.filter((w) => OTHER_LANGUAGE.has(w)).length;
  const english = words.filter((w) => ENGLISH.has(w)).length;
  return other >= 2 && other > english ? `In the file's words: "${bare}."` : value;
}

/**
 * Group the extracted facts into the same rows on every run, one fact per line. Plain code:
 *  - a fact that carries a verdict is dropped (counted in `dropped`);
 *  - a note that something is absent ("role not stated") and a stray fragment ("instalment.") are dropped;
 *  - a fact that only repeats figures already in the row is dropped (a rent debit after the stated rent);
 *  - the payslips become one line in "Income" instead of three facts each; their deductions stay in the file;
 *  - a fact left in Dutch or German is kept, marked as a quotation from the file.
 */
export function factRows(
  facts: Fact[],
  pieces: { id: number; title: string; section?: string; text?: string }[],
): { rows: FactRow[]; dropped: number } {
  const byId = new Map(pieces.map((p) => [p.id, p]));
  const rows = new Map<string, FactRow & { lines: string[]; amounts: Set<string> }>();
  const rowFor = (label: string) => {
    if (!rows.has(label)) rows.set(label, { label, value: "", sources: [], lines: [], amounts: new Set() });
    return rows.get(label) as FactRow & { lines: string[]; amounts: Set<string> };
  };
  const add = (label: string, line: string, source: string | undefined) => {
    const row = rowFor(label);
    row.lines.push(line);
    for (const amount of amountsIn(line)) row.amounts.add(amount);
    if (source && !row.sources.includes(source)) row.sources.push(source);
  };

  // The payslips as one line, from the passages themselves.
  const slips = pieces.flatMap((p) => {
    if (!/payslip/i.test(p.section ?? "") || !p.text || !facts.some((f) => f.pieceId === p.id)) return [];
    const slip = PAYSLIP.exec(p.text);
    if (slip) return [{ title: p.title, month: slip[1], net: slip[2] }];
    // A payslip in its own layout: the net-pay row, the month from the section name.
    const month = PAYSLIP_SECTION.exec(p.section ?? "");
    const net = month && NET_PAY_ROW.test(p.text) ? EURO.exec(p.text) : null;
    return month && net ? [{ title: p.title, month: month[1], net: net[1] ?? net[2] }] : [];
  });
  const sectionNames = [...new Set(pieces.map((p) => p.section ?? "").filter(Boolean))].map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  let slipsShown = false;
  let dropped = 0;

  for (const fact of facts) {
    const piece = byId.get(fact.pieceId);
    if (containsVerdict(fact.value)) {
      dropped++;
      continue;
    }
    if (/payslip/i.test(piece?.section ?? "")) {
      if (!slipsShown && slips.length > 0) {
        slipsShown = true;
        const row = rowFor("Income");
        row.lines.push(`Payslips, net pay: ${slips.map((slip) => `${euro(parseAmount(slip.net) ?? 0)} (${slip.month})`).join(", ")}.`);
        for (const slip of slips) {
          row.amounts.add(String(parseAmount(slip.net) ?? slip.net));
          if (!row.sources.includes(slip.title)) row.sources.push(slip.title);
        }
      }
      continue;
    }

    // A bracket that only says something is absent goes first ("(role not stated in passage)").
    let value = fact.value.replace(/\s*\(([^)]*)\)/g, (whole: string, inner: string) => (NOTE_ABOUT_ABSENCE.test(inner) ? "" : whole));
    value = value.replace(SECTION_REMARK, "");
    for (const name of sectionNames) value = value.replace(new RegExp(`\\s*\\(${name}\\)`, "gi"), ""); // "(monthly outgoings)"
    // A clause that only says something is absent goes; what is left of the fact stays.
    value = value
      .split(/;\s+/)
      .filter((clause) => !NOTE_ABOUT_ABSENCE.test(clause) && !ABOUT_THE_DOCUMENT.test(clause.trim()))
      .join("; ")
      .replace(/\s+/g, " ")
      .trim();
    if (!value || ABOUT_THE_DOCUMENT.test(value)) continue;
    if (value.split(/\s+/).length < 3 && !/\d/.test(value)) continue;
    value = value[0].toUpperCase() + value.slice(1);
    if (!/[.!?]$/.test(value)) value += ".";

    let label = ROW_OF[fact.field];
    if (fact.field === "identity" && !/applicant/i.test(piece?.section ?? "applicant")) {
      // "Who the applicant is" comes from the applicant's own section. The same label on a line from an
      // account or bureau entry is a mislabel and is dropped; from a note it is history ("customer since 2014").
      if (EVIDENCE_SECTION.test(piece?.section ?? "")) continue;
      label = /\bsince\b/i.test(fact.value) ? "History" : "Other";
    }
    if (EVIDENCE_SECTION.test(piece?.section ?? "")) {
      // An account or bureau line is evidence. What it says about income or regular costs repeats the
      // stated figures (salary credited, rent debited); only what belongs to the history is listed.
      if (label === "Income" || label === "Outgoings" || label === "Request") continue;
      if (label === "Other") label = "History";
    }
    const row = rowFor(label);
    const amounts = amountsIn(value);
    if (amounts.length > 0 && amounts.every((amount) => row.amounts.has(amount))) continue; // figures already in the row
    if (amounts.length === 0) {
      const words = wordsIn(value);
      const repeats = row.lines.some((line) => {
        const have = new Set(wordsIn(line));
        return words.length > 0 && words.filter((w) => have.has(w)).length / words.length >= 0.8;
      });
      if (repeats) continue;
    }
    add(label, inFileWords(value, piece?.text), piece?.title);
  }

  return {
    rows: ROW_ORDER.flatMap((label) => {
      const row = rows.get(label);
      return row && row.lines.length > 0 ? [{ label, value: row.lines.join("\n"), sources: row.sources }] : [];
    }),
    dropped,
  };
}

/**
 * A request that carries material from the file's pieces. If any of that material was kept
 * in-house by BRANE (outcome "local"), the request names the in-house model, so it stays in-house
 * even when a model has reworded the fact and BRANE's detectors no longer recognise it.
 * BRANE cannot be told "this fact is local-only from now on"; this is how the agent remembers it.
 */
export async function chatAbout(
  prompt: string,
  carriesInHouseMaterial: boolean,
  brane: BraneOptions = {},
  names: string[] = [],
): Promise<ChatResult & { keptForName: boolean }> {
  // In-house material is pinned anyway; otherwise ask first whether BRANE would replace the applicant's name.
  const keptForName = carriesInHouseMaterial ? false : (await nameGuard(prompt, names, brane)).keepInHouse;
  const inHouse = carriesInHouseMaterial || keptForName;
  const result = await chat([{ role: "user", content: prompt }], inHouse ? { ...brane, model: IN_HOUSE_MODEL } : brane);
  if (inHouse && result.evidence.routedTo === "cloud") {
    throw new BraneError("unexpected_status", "A request that had to stay in-house was answered by a cloud model. Stopping.", result.evidence.httpStatus);
  }
  return { ...result, keptForName };
}

/** What plain code knows about who the applicant is: the name in the case system's header, whole and in parts. */
export function knownNames(applicant: string): string[] {
  const parts = applicant.split(/\s+/).filter((word) => word.length >= 3 && /^\p{Lu}/u.test(word));
  return [...new Set([applicant.trim(), ...parts])].filter((name) => name.length >= 3);
}

export const NAME_KEPT_WHY = "BRANE did not replace the applicant's name when asked, so the agent kept this on the bank's own AI.";

/**
 * BRANE's name detector can be off for minutes: on 21 Nov 2026, for about ten minutes after a policy
 * change, it replaced e-mail and phone and sent the name as typed, with "redacted: true" in the headers.
 * The agent cannot see what a live call sent, so it asks first. A request that carries the applicant's
 * name goes to a cloud model only if BRANE's dry run shows the name replaced; otherwise the agent names
 * the in-house model. A dry run that would not leave the bank (in-house or refused) needs no change.
 */
export async function nameGuard(prompt: string, names: string[], brane: BraneOptions = {}): Promise<{ keepInHouse: boolean; dry: DryRun | null }> {
  if (!names.some((name) => prompt.includes(name))) return { keepInHouse: false, dry: null };
  const dry = await policyTest(prompt, brane);
  const preview = dry.outgoingCloudPayloadPreview;
  const keepInHouse = dry.decision.route === "cloud" && (preview === null || names.some((name) => preview.includes(name)));
  return { keepInHouse, dry };
}

/** Read the model's contradictions and open questions. Items without a valid source or with a verdict are dropped. */
export function parseFindings(
  answer: string,
  facts: Fact[],
  pieces: { id: number; title: string; section: string }[],
): { findings: Finding[]; dropped: number } {
  // The same references the prompt used.
  const refs = references(pieces.filter((p) => facts.some((f) => f.pieceId === p.id)));
  const byRef = new Map(refs.map(({ ref, piece }) => [ref, piece]));
  const labels = new Map(refs.map(({ ref, piece }) => [ref, piece.title]));
  const parsed = parseJsonObject(answer);
  const findings: Finding[] = [];
  let dropped = 0;
  const read = (list: unknown, kind: Finding["kind"]) => {
    if (!Array.isArray(list)) return;
    for (const item of list.slice(0, 5)) {
      const { text, refs } = (item ?? {}) as { text?: unknown; refs?: unknown };
      if (typeof text !== "string" || !text.trim()) continue;
      const cited = (Array.isArray(refs) ? refs : [])
        .map((ref) => String(ref).trim().toUpperCase())
        .filter((ref, i, all) => byRef.has(ref) && all.indexOf(ref) === i)
        .map((ref) => byRef.get(ref) as { id: number; title: string });
      if (cited.length === 0 || (kind === "contradiction" && cited.length < 2) || containsVerdict(text)) {
        dropped++;
        continue;
      }
      findings.push({
        kind,
        text: spellOutReferences(text.trim(), labels),
        sources: cited.map((piece) => ({ pieceId: piece.id, label: piece.title })),
      });
    }
  };
  read(parsed?.contradictions, "contradiction");
  read(parsed?.open_questions, "question");
  return { findings, dropped };
}

// ---------------------------------------------------------------- the run

const shortModel = (resolved: string) => resolved.replace(/^[a-z]+:/, "").replace(/^[a-z0-9-]+\//, "");
const clock = () => new Date().toISOString().slice(11, 19);
const outcomeOf = (evidence: BraneEvidence): string =>
  evidence.routedTo === "refused" ? "refuse" : evidence.routedTo === "local" ? "local" : evidence.redacted ? "mask" : "allow";

function logRow(step: string, pieceId: number | null, reading: Reading, result: ChatResult): LogRow {
  const e = result.evidence;
  const replaced = e.placeholderTypes.length ? `replaced: ${e.placeholderTypes.join(",")}` : "";
  return {
    time: clock(),
    step,
    pieceId,
    rule: reading.rule,
    braneAction: e.action,
    routedTo: e.routedTo,
    outcome: reading.outcome,
    detail: [replaced, ...reading.triggers].filter(Boolean).join(" | ") || "no protected data detected",
    ms: result.ms,
  };
}

/** One piece through BRANE: the real call decides; a dry run shows which values a cloud model did not get. */
export async function processPiece(input: PieceInput, brane: BraneOptions = {}, names: string[] = []): Promise<{ piece: Piece; log: LogRow }> {
  const { prompt, passageOffset } = extractionPrompt(input);
  // A passage with the applicant's name: ask BRANE first whether it would replace the name (see nameGuard).
  const guard = await nameGuard(prompt, names, brane);
  // The real call decides. A dry run is only needed to see which values BRANE replaced, so it is
  // made only when BRANE says it replaced something on the way to the cloud. (BRANE answers every
  // request slower under parallel load, so a second request per piece costs real time.)
  const result = await chat([{ role: "user", content: prompt }], guard.keepInHouse ? { ...brane, model: IN_HOUSE_MODEL } : brane);
  if (guard.keepInHouse && result.evidence.routedTo === "cloud") {
    throw new BraneError("unexpected_status", "A passage that had to stay in-house was answered by a cloud model. Stopping.", result.evidence.httpStatus);
  }
  const replaced = result.evidence.routedTo === "cloud" && result.evidence.redacted;
  const dry = replaced ? (guard.dry ?? (await policyTest(prompt, brane))) : null;

  let parts: Part[] = [input.text];
  let sentToCloud: string | null = null;
  let passageLabels: string[] | null = null;
  if (result.evidence.routedTo === "cloud" && !result.evidence.redacted) {
    // X-Brane-Redacted: false on the cloud route: the piece left exactly as typed.
    sentToCloud = input.text;
    passageLabels = [];
  } else if (dry && dry.decision.route === "cloud" && dry.outgoingCloudPayloadPreview !== null) {
    // Show placeholders only when the dry run describes the same decision as the real call.
    const outgoing = dry.outgoingCloudPayloadPreview;
    const aligned = alignPlaceholders(prompt, outgoing, dry.detectedCategories);
    const paired = passageParts(aligned, passageOffset, input.text);
    parts = paired.parts;
    if (paired.paired) {
      passageLabels = parts.flatMap((p) => (typeof p === "string" ? [] : [p.token.replace(/_REF_\d+$/, "")]));
    }
    const marker = outgoing.lastIndexOf("Passage:");
    sentToCloud = marker >= 0 ? outgoing.slice(marker + "Passage:".length).trim() : outgoing;
  }
  let reading = readDecision(result.evidence, dry, passageLabels);
  if (guard.keepInHouse && result.evidence.routedTo === "local") {
    // Kept in-house by the agent, not by a BRANE rule: say so, under the rule that protects the name.
    const r2 = loadRulebook().rules.find((rule) => rule.id === "R2");
    reading = { ...reading, rule: "R2", rules: ["R2"], why: NAME_KEPT_WHY, law: r2?.ui.law ?? reading.law, triggers: [...reading.triggers, "agent:name_not_replaced->local"] };
  }

  let facts = result.ok ? parseFacts(result.answer, input.id) : [];
  if (reading.outcome === "local" && facts.length === 0) {
    // A piece kept in-house is relevant by rule (R6) and must not get lost because the in-house
    // model returned nothing usable. Plain code carries the passage as it stands; it stays in-house.
    facts = [{ field: reading.rule === "R6" ? "payment_history" : "other", value: input.text, pieceId: input.id }];
  }

  const piece: Piece = {
    id: input.id,
    title: input.title,
    outcome: reading.outcome,
    rule: reading.rule,
    why: reading.why,
    law: reading.law,
    parts,
    ranOn: reading.ranOn,
    ms: result.ms,
    section: input.section,
    text: input.text,
    rules: reading.rules,
    model: shortModel(result.evidence.modelResolved),
    sentToCloud,
    facts,
    triggers: reading.triggers,
    headers: result.evidence.raw,
  };
  const row = logRow(`piece ${input.id}`, input.id, reading, result);
  if (reading.outcome === "allow" && result.evidence.redacted) {
    row.detail = `piece sent as typed; BRANE replaced ${result.evidence.placeholderTypes.join(",")} in the instruction text only`;
  }
  return { piece, log: row };
}

/**
 * Pieces sent to BRANE at the same time. Measured on 21 Nov 2026 with 35-row and 89-row files: BRANE
 * took about 6.5 s per request whether 6 or 12 were open, so 12 at a time halves the read. (On
 * 20 Nov, with a 28-piece file, more than 6 at a time brought nothing; BRANE's speed varies by the hour.)
 */
export const DEFAULT_CONCURRENCY = 12;

async function pool<T, R>(items: T[], size: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const runner = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await work(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(size, items.length)) }, runner));
  return results;
}

const numberWord = (n: number) =>
  ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][n] ?? String(n);

function notUsedSentence(withheld: Withheld[]): string {
  if (withheld.length === 0) return "";
  // What the passages hold, in the officer's words. Rule ids are in the `rule` fields, not in the sentence.
  const special = "health, religion, union membership or another special category";
  const what: Record<string, string> = {
    R2: "a home address",
    R4: special,
    R8: special,
    R5: "a national identification number",
    R7: "a password or key",
    R9: "criminal-conviction information",
    R10: "a request to decide for the officer",
  };
  const reasons = [...new Set(withheld.map((w) => what[w.rule] ?? "protected content"))];
  return `${numberWord(withheld.length)} ${withheld.length === 1 ? "passage is" : "passages are"} not read by any AI: ${reasons.join("; ")}.`;
}

/**
 * Run the workflow on one loan file. Throws BraneError if BRANE cannot be
 * reached or an answer cannot be verified; there is no other path to a model.
 */
export async function runAgent(fileText: string, request: string, options: RunOptions = {}): Promise<RunResult> {
  const brane = options.brane ?? {};
  const emit = options.onEvent ?? (() => {});
  const book = loadRulebook();
  const file = parseLoanFile(fileText);
  const log: LogRow[] = [];
  const startedAt = new Date().toISOString();
  const runId = `run-${startedAt.replace(/[-:.TZ]/g, "").slice(0, 14)}`;

  const result: RunResult = {
    status: "ready_for_review",
    runId,
    startedAt,
    file: {
      id: file.id,
      bank: file.bank,
      country: file.country,
      product: file.product,
      amount: file.amount,
      applicant: file.applicant,
      request,
      cloudModel: "",
      localModel: "",
    },
    policyVersion: book.version,
    request: { key: "request", title: "Officer's request", detail: "", ms: 0 },
    pieces: [],
    steps: [],
    analysis: {
      facts: [],
      affordability: { income: [], incomeTotal: null, outgoings: [], outgoingsTotal: 0, instalment: null, left: null, assumptions: [], lines: [] },
      findings: [],
      missing: [],
    },
    basis: [],
    openQuestions: [],
    missing: [],
    missingDocuments: [],
    withheld: [],
    notUsed: "",
    log,
  };

  // 1. The request itself. A request to decide, score or rank is refused here (R10) and nothing else is sent.
  const names = knownNames(file.applicant);
  const asked = await chatAbout(requestPrompt(request), false, brane, names);
  const askedReading = readDecision(asked.evidence, null);
  result.request = {
    key: "request",
    title: "Officer's request",
    detail: asked.ok ? "Accepted by BRANE" : `Refused by BRANE under ${askedReading.rule}: ${askedReading.why}`,
    ms: asked.ms,
    outcome: askedReading.outcome,
    ranOn: askedReading.ranOn,
    rule: askedReading.rule,
    headers: asked.evidence.raw,
  };
  log.push(logRow("request", null, askedReading, asked));
  emit({ type: "request", step: result.request });
  if (!asked.ok) {
    result.status = "request_refused";
    result.notUsed = "BRANE refused the request before the file was read. No AI read any part of the file.";
    return result;
  }

  // 2 + 3. Split, then each piece through BRANE.
  const inputs = splitIntoPieces(file);
  const done = await pool(inputs, options.concurrency ?? DEFAULT_CONCURRENCY, async (input) => {
    const processed = await processPiece(input, brane, names);
    emit({ type: "piece", piece: processed.piece });
    return processed;
  });
  result.pieces = done.map((d) => d.piece);
  log.push(...done.map((d) => d.log));
  result.file.cloudModel = result.pieces.find((p) => p.ranOn === "cloud")?.model ?? "";
  result.file.localModel = result.pieces.find((p) => p.ranOn === "local")?.model ?? "";

  result.withheld = result.pieces
    .filter((p) => p.outcome === "refuse")
    .map((p) => ({ pieceId: p.id, title: p.title, rule: p.rule, why: p.why }));
  result.notUsed = notUsedSentence(result.withheld);

  // 4. Completeness. Plain code.
  const checkStarted = Date.now();
  const facts = result.pieces.flatMap((p) => p.facts);
  result.missing = completeness(facts, file, result.pieces);
  result.missingDocuments = file.documents.filter((doc) => !doc.provided).map((doc) => doc.name);
  const check: Step = {
    key: "check",
    title: "Completeness check",
    detail: `Plain code, no model. ${result.missing.length} item${result.missing.length === 1 ? "" : "s"} missing`,
    ms: Date.now() - checkStarted,
  };
  result.steps.push(check);
  log.push({
    time: clock(),
    step: "check",
    pieceId: null,
    rule: "-",
    braneAction: "-",
    routedTo: "none",
    outcome: "done",
    detail: `plain code; ${result.missing.length} missing`,
    ms: check.ms,
  });
  emit({ type: "check", step: check, missing: result.missing });

  // 5. Affordability arithmetic. Plain code on the pieces BRANE did not refuse.
  const sumsStarted = Date.now();
  const sums = affordability(result.pieces, file);
  const sumsStep: Step = {
    key: "affordability",
    title: "Affordability arithmetic",
    detail: "Plain code, no model. Figures only, no rating",
    ms: Date.now() - sumsStarted,
  };
  result.steps.push(sumsStep);
  log.push({
    time: clock(),
    step: "affordability",
    pieceId: null,
    rule: "R11",
    braneAction: "-",
    routedTo: "none",
    outcome: "done",
    detail: `plain code; ${sums.income.length} income and ${sums.outgoings.length} outgoings figures read; withheld pieces not used`,
    ms: sumsStep.ms,
  });
  emit({ type: "affordability", step: sumsStep, affordability: sums });

  // 6. The facts block, by plain code. Then one request asks the model for contradictions and open
  //    questions between the facts. Withheld text is in neither.
  const grouped = factRows(facts, result.pieces);
  const usedPieces = new Set(facts.map((f) => f.pieceId)).size;
  const inHouseFacts = result.pieces.some((p) => p.ranOn === "local");
  const asked2 = await chatAbout(findingsPrompt(facts, result.pieces), inHouseFacts, brane, names);
  const findingsReading = readDecision(asked2.evidence, null);
  const basisStep: Step = {
    key: "basis",
    title: "Analysis",
    detail: `Facts from ${usedPieces} piece${usedPieces === 1 ? "" : "s"}; contradictions and open questions by the model`,
    ms: asked2.ms,
    outcome: findingsReading.outcome,
    ranOn: findingsReading.ranOn,
    rule: findingsReading.rule,
    headers: asked2.evidence.raw,
  };
  log.push(logRow("findings", null, findingsReading, asked2));
  if (!result.file.localModel && findingsReading.ranOn === "local") result.file.localModel = shortModel(asked2.evidence.modelResolved);
  if (!result.file.cloudModel && findingsReading.ranOn === "cloud") result.file.cloudModel = shortModel(asked2.evidence.modelResolved);

  // A refused or unreadable answer simply leaves the findings empty. No second attempt.
  const found = asked2.ok ? parseFindings(asked2.answer, facts, result.pieces) : { findings: [], dropped: 0 };
  if (!asked2.ok) basisStep.detail = `Facts from ${usedPieces} pieces; BRANE refused the request for findings (${findingsReading.rule})`;

  // 7. The agent never rates or recommends, even if a model wrote it: such lines were dropped above.
  const removed = grouped.dropped + found.dropped;
  if (removed > 0) {
    log.push({
      time: clock(),
      step: "no-verdict check",
      pieceId: null,
      rule: "R11",
      braneAction: "-",
      routedTo: "none",
      outcome: "removed",
      detail: `plain code dropped ${removed} line${removed === 1 ? "" : "s"}: a verdict, or a finding without a valid source`,
      ms: null,
    });
  }

  result.analysis = { facts: grouped.rows, affordability: sums, findings: found.findings, missing: result.missing };
  result.openQuestions = found.findings.filter((f) => f.kind === "question").map((f) => f.text);
  result.basis = [
    ...grouped.rows.map((row) => ({ label: row.label, value: row.value })),
    { label: "Missing", value: result.missing.join("; ") || "Nothing on the checklist is missing" },
  ];
  result.steps.push(basisStep);
  emit({ type: "basis", step: basisStep });

  log.push({
    time: clock(),
    step: "handover",
    pieceId: null,
    rule: "R11",
    braneAction: "-",
    routedTo: "none",
    outcome: "ready_for_review",
    detail: "stopped for the loan officer; no decision, rating or recommendation stated",
    ms: null,
  });
  return result;
}

export { outcomeOf };
