// Repeat proof: run the whole security suite several times in a row against the live BRANE
// and write, per test, the verdict and BRANE's route of every run. From the repo root:
//
//   pnpm --dir web exec tsx scripts/repeat.ts        three runs  -> evidence/repeat_runs.csv
//   pnpm --dir web exec tsx scripts/repeat.ts 5      five runs
//
// Each run is a fresh process of scripts/tests.ts, so nothing is carried over between runs.
// evidence/test_evidence_run.csv and evidence/raw/ end up holding the last run.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { repoRoot } from "../src/lib/agent";

const ROOT = repoRoot();
const RUNS = Math.max(2, Number(process.argv[2]) || 3);
const CSV_PATH = path.join(ROOT, "evidence", "test_evidence_run.csv");
const OUT_PATH = path.join(ROOT, "evidence", "repeat_runs.csv");

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const csvCell = (value: string) => (/[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

interface Outcome {
  verdict: string;
  route: string;
  detail: string;
}

const runs: { startedAt: string; seconds: number; exit: number | null; label: string; byTest: Map<string, Outcome> }[] = [];
const order: string[] = [];

for (let n = 1; n <= RUNS; n++) {
  console.log(`\n===== run ${n} of ${RUNS} =====`);
  const started = Date.now();
  const child = spawnSync(process.execPath, [...process.execArgv, path.join(ROOT, "web", "scripts", "tests.ts")], {
    cwd: path.join(ROOT, "web"),
    env: process.env,
    stdio: "inherit",
  });
  const byTest = new Map<string, Outcome>();
  let label = "";
  for (const cells of parseCsv(fs.readFileSync(CSV_PATH, "utf8")).slice(1)) {
    if (!cells[0]) continue;
    byTest.set(cells[0], { verdict: cells[8], route: cells[4], detail: cells[6] });
    label = cells[9];
    if (!order.includes(cells[0])) order.push(cells[0]);
  }
  runs.push({ startedAt: new Date(started).toISOString(), seconds: Math.round((Date.now() - started) / 1000), exit: child.status, label, byTest });
}

const header = ["Test ID", ...runs.flatMap((_, i) => [`Run ${i + 1} verdict`, `Run ${i + 1} X-Brane-Routed-To`]), "Verdict agreement", "Route agreement", "What varied in X-Brane-Pii-Types / Local-Cause"];
const lines = [header];
for (const id of order) {
  const outcomes = runs.map((run) => run.byTest.get(id) ?? { verdict: "missing", route: "", detail: "" });
  const same = (pick: (o: Outcome) => string) => new Set(outcomes.map(pick)).size === 1;
  const details = [...new Set(outcomes.map((o) => o.detail))];
  lines.push([
    id,
    ...outcomes.flatMap((o) => [o.verdict, o.route]),
    same((o) => o.verdict) ? "same" : "VARIED",
    same((o) => o.route) ? "same" : "varied",
    details.length === 1 ? "nothing" : details.map((d, i) => `(${i + 1}) ${d}`).join(" || "),
  ]);
}
lines.push([]);
lines.push(["Runs", ...runs.flatMap((run) => [`${run.startedAt}, ${run.seconds} s, exit ${run.exit}`, run.label]), "", "", "Each run is a fresh process against the live BRANE with the same policy."]);
fs.writeFileSync(OUT_PATH, lines.map((cells) => cells.map(csvCell).join(",")).join("\n") + "\n");

const unstable = order.filter((id) => new Set(runs.map((run) => run.byTest.get(id)?.verdict)).size > 1);
const failed = order.filter((id) => runs.some((run) => run.byTest.get(id)?.verdict !== "PASS"));
console.log(`\n${RUNS} runs, ${order.length} tests. Verdict varied: ${unstable.join(", ") || "none"}. Not PASS in some run: ${failed.join(", ") || "none"}.`);
console.log(`Wrote ${path.relative(ROOT, OUT_PATH)}`);
if (failed.length > 0) process.exit(1);
