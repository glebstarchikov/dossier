// The one place the list of applications and the rule texts come from:
// data/synthetic/*.txt and policy/policy.json. Server-side only (reads files).
// Server components can call these directly; client components use
// fetchApplications() from ./run-events.

import { listLoanFiles, loadRulebook, parseLoanFile, readLoanFile, splitIntoPieces, type LoanFile } from "./agent";
import type { ApplicationSummary, LoanFileView, RuleInfo } from "./run-events";

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter((word) => /^\p{Lu}/u.test(word))
    .map((word) => word[0])
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join("");

export function summarise(file: LoanFile): ApplicationSummary {
  return {
    id: file.id,
    applicant: file.applicant,
    initials: initialsOf(file.applicant),
    loan: file.loan,
    purpose: file.purpose,
    country: file.country,
    received: file.received,
    ...(file.decided ? { decided: file.decided } : {}),
  };
}

/** Open applications first, then the closed ones; newest file number first within each. */
export function listApplications(): ApplicationSummary[] {
  return listLoanFiles()
    .map((name) => summarise(parseLoanFile(readLoanFile(name))))
    .sort((a, b) => Number(Boolean(a.decided)) - Number(Boolean(b.decided)) || b.id.localeCompare(a.id));
}

/** The same list with each file's passages and documents, for the screen to show before a run. */
export function listFiles(): LoanFileView[] {
  return listLoanFiles()
    .map((name) => {
      const file = parseLoanFile(readLoanFile(name));
      return {
        ...summarise(file),
        pieces: splitIntoPieces(file).map((p) => ({ id: p.id, label: p.title, section: p.section, text: p.text })),
        documents: file.documents,
      };
    })
    .sort((a, b) => Number(Boolean(a.decided)) - Number(Boolean(b.decided)) || b.id.localeCompare(a.id));
}

const ACTION_WORDS: Record<string, string> = {
  ALLOW: "Sent as typed",
  PROTECT: "Details replaced by placeholders",
  "LOCAL ONLY": "Bank’s own AI only",
  BLOCK: "No AI reads this",
  "HUMAN APPROVAL": "Needs your approval",
};

/** R1 to R11 from the rulebook, plus PG (BRANE's built-in prompt-injection guard). */
export function listRules(): RuleInfo[] {
  const book = loadRulebook();
  const rules: RuleInfo[] = book.rules.map((rule) => ({
    id: rule.id,
    data: rule.ui.data ?? rule.dataCategory,
    action: rule.id === "R10" ? "Refused" : (ACTION_WORDS[rule.decision] ?? rule.decision),
    why: rule.ui.why,
    law: rule.ui.law,
  }));
  rules.push({
    id: book.promptGuard.id,
    data: book.promptGuard.ui.data ?? "Instructions hidden in the text",
    action: "Bank’s own AI only",
    why: book.promptGuard.ui.why,
    law: book.promptGuard.ui.law,
  });
  return rules;
}
