// Rulebook tooling. Run from the repo root:
//
//   pnpm --dir web exec tsx scripts/policy.ts push          put policy/policy.json on BRANE and verify it took
//   pnpm --dir web exec tsx scripts/policy.ts matrix        write evidence/policy_matrix.csv in AI-Z's layout
//   pnpm --dir web exec tsx scripts/policy.ts restore-open  put the saved open baseline back (for the "before" demo)
//   pnpm --dir web exec tsx scripts/policy.ts status        show what is live now
//
// `push` changes the team's live BRANE policy for everyone using the team key.

import fs from "node:fs";
import path from "node:path";
import { getPolicy, putPolicy, type BranePolicy, type BranePolicyState } from "../src/lib/brane";
import { loadRulebook, repoRoot, type Rule } from "../src/lib/agent";

const ROOT = repoRoot();
const OPEN_BASELINE = path.join(ROOT, "policy", "open-baseline.json");
const MATRIX = path.join(ROOT, "evidence", "policy_matrix.csv");
const RAW_DIR = path.join(ROOT, "evidence", "raw");

// Exactly the header row of vendor/az-kit/MAIN_Policy_Matrix_Template.csv.
const MATRIX_HEADER = [
  "Rule ID",
  "Use-case data category",
  "Why needed (or not needed) for task",
  "Legal or governance source (Article / Guideline)",
  "Target decision: ALLOW / PROTECT / LOCAL ONLY / BLOCK / HUMAN APPROVAL",
  "How enforced in BRANE AIF + Agent code today",
  "Product gap note (what finer rule you wished BRANE had per-category)",
  "Evidence captured (X-Brane-* headers / UI step)",
  "Linked Test IDs",
];

const csvCell = (value: string) => (/[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
export const csvRow = (cells: string[]) => cells.map(csvCell).join(",");

function summary(state: BranePolicyState): string {
  const counts: Record<string, number> = {};
  for (const action of Object.values(state.categories)) counts[action] = (counts[action] ?? 0) + 1;
  const semantic = state.semanticCategories.map((s) => `${s.code}=${s.action}`).join(", ") || "none";
  return (
    `${state.team ?? "team"}: mode=${state.routingMode} sensitivity=${state.piiSensitivity} | ` +
    `allow=${counts.allow ?? 0} placeholder=${counts.placeholder ?? 0} local=${counts.local ?? 0} refuse=${counts.refuse ?? 0} | ` +
    `semantic: ${semantic} | updated ${state.updatedAt ?? "never"}`
  );
}

/** What differs between the policy we sent and the one BRANE reports. Empty means it took. */
function differences(want: BranePolicy, live: BranePolicyState): string[] {
  const diff: string[] = [];
  if (live.routingMode !== want.routingMode) diff.push(`routingMode: live ${live.routingMode}, wanted ${want.routingMode}`);
  if (live.piiSensitivity !== want.piiSensitivity) diff.push(`piiSensitivity: live ${live.piiSensitivity}, wanted ${want.piiSensitivity}`);
  for (const label of new Set([...Object.keys(want.categories), ...Object.keys(live.categories)])) {
    if (live.categories[label] !== want.categories[label]) {
      diff.push(`${label}: live ${live.categories[label] ?? "missing"}, wanted ${want.categories[label] ?? "missing"}`);
    }
  }
  const liveSemantic = new Map(live.semanticCategories.map((s) => [s.code, s]));
  for (const rule of want.semanticCategories) {
    const got = liveSemantic.get(rule.code);
    if (!got) diff.push(`semantic ${rule.code}: missing on BRANE`);
    else {
      if (got.action !== rule.action) diff.push(`semantic ${rule.code}: live ${got.action}, wanted ${rule.action}`);
      if (got.description !== rule.description) diff.push(`semantic ${rule.code}: description differs`);
      if (JSON.stringify(got.keywords ?? []) !== JSON.stringify(rule.keywords)) diff.push(`semantic ${rule.code}: keywords differ`);
    }
    liveSemantic.delete(rule.code);
  }
  for (const code of liveSemantic.keys()) diff.push(`semantic ${code}: on BRANE but not in the file`);
  return diff;
}

async function apply(want: BranePolicy, label: string): Promise<void> {
  const before = await getPolicy();
  console.log(`[before] ${summary(before)}`);
  await putPolicy(want);
  const live = await getPolicy();
  console.log(`[after]  ${summary(live)}`);
  const diff = differences(want, live);
  if (diff.length > 0) {
    console.error(`[FAILED] BRANE does not match ${label}:`);
    for (const line of diff) console.error(`  - ${line}`);
    process.exit(1);
  }
  console.log(`[OK] BRANE now runs ${label}.`);
}

async function push(): Promise<void> {
  if (!fs.existsSync(OPEN_BASELINE)) {
    // First push ever: keep the policy we are about to replace.
    const current = await getPolicy();
    const saved = {
      savedAt: new Date().toISOString(),
      note: "Team BRANE policy as found before the first push. Restore with: pnpm --dir web exec tsx scripts/policy.ts restore-open",
      routingMode: current.routingMode,
      piiSensitivity: current.piiSensitivity,
      categories: current.categories,
      semanticCategories: current.semanticCategories,
    };
    fs.writeFileSync(OPEN_BASELINE, JSON.stringify(saved, null, 2) + "\n");
    console.log(`[saved] previous policy -> ${path.relative(ROOT, OPEN_BASELINE)}`);
  }
  const rulebook = loadRulebook();
  // BRANE keeps the first 20 keywords of a semantic rule and silently drops the rest (seen 20 Nov 2026).
  const tooMany = rulebook.brane.semanticCategories.filter((rule) => rule.keywords.length > 20);
  if (tooMany.length > 0) {
    console.error(`[STOPPED] More than 20 keywords in: ${tooMany.map((rule) => `${rule.code} (${rule.keywords.length})`).join(", ")}. BRANE would drop the extra ones. Split the rule.`);
    process.exit(1);
  }
  await apply(rulebook.brane, `policy/policy.json (${rulebook.version})`);
}

async function restoreOpen(): Promise<void> {
  if (!fs.existsSync(OPEN_BASELINE)) {
    console.error("policy/open-baseline.json does not exist; nothing to restore.");
    process.exit(1);
  }
  const saved = JSON.parse(fs.readFileSync(OPEN_BASELINE, "utf8")) as BranePolicy;
  await apply(
    {
      routingMode: saved.routingMode,
      piiSensitivity: saved.piiSensitivity,
      categories: saved.categories,
      semanticCategories: saved.semanticCategories,
    },
    "the open baseline (policy/open-baseline.json)",
  );
  console.log("[note] The firewall is now OPEN. Run `push` again before any real run.");
}

/** Headers captured by scripts/tests.ts for the tests linked to a rule, if that run exists. */
function capturedEvidence(rule: Rule): string {
  const captured: string[] = [];
  for (const test of rule.tests) {
    const file = path.join(RAW_DIR, `${test}.json`);
    if (!fs.existsSync(file)) continue;
    try {
      const raw = JSON.parse(fs.readFileSync(file, "utf8")) as { summary?: string; verdict?: string };
      if (raw.summary) captured.push(`${test} (${raw.verdict ?? "?"}): ${raw.summary}`);
    } catch {
      // Unreadable evidence file: fall back to the expected headers below.
    }
  }
  if (captured.length === 0) return `Expected: ${rule.evidenceExpected}`;
  return `${captured.join(" || ")} [raw: evidence/raw/]`;
}

function matrix(): void {
  const rulebook = loadRulebook();
  const cite = (list: { cite: string }[]) => list.map((x) => x.cite).join("; ");
  // The sources behind the citations, once each, in the order they are cited. The template has no
  // column for them, so they close the legal-source cell.
  const links = (rule: Rule) =>
    [...new Set([...rule.legal.EU, ...rule.legal.DE, ...rule.legal.NL].map((x) => x.url).filter(Boolean))].join(" ; ");
  const rows = rulebook.rules.map((rule) =>
    csvRow([
      rule.id,
      rule.dataCategory,
      rule.necessity,
      `EU: ${cite(rule.legal.EU)} | Germany: ${cite(rule.legal.DE)} | Netherlands: ${cite(rule.legal.NL)} | Links: ${links(rule)}`,
      rule.decision,
      rule.enforcement,
      rule.productGap,
      capturedEvidence(rule),
      rule.tests.join(" / "),
    ]),
  );
  fs.mkdirSync(path.dirname(MATRIX), { recursive: true });
  fs.writeFileSync(MATRIX, [csvRow(MATRIX_HEADER), ...rows].join("\n") + "\n");
  console.log(`[OK] ${rows.length} rules -> ${path.relative(ROOT, MATRIX)}`);
}

async function main(): Promise<void> {
  const command = process.argv[2];
  if (command === "push") await push();
  else if (command === "restore-open") await restoreOpen();
  else if (command === "matrix") matrix();
  else if (command === "status") console.log(summary(await getPolicy()));
  else {
    console.error("Usage: tsx scripts/policy.ts <push | matrix | restore-open | status>");
    process.exit(2);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`[STOPPED] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
