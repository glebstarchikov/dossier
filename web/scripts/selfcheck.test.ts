// Offline checks of the plain-code parts: no BRANE key, no network.
//
//   pnpm --dir web test
//
// They cover what must come out the same on every machine: reading the sample files
// (also with Windows line endings) and the affordability sums.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import {
  affordability,
  listLoanFiles,
  loadRulebook,
  parseLoanFile,
  readLoanFile,
  splitIntoPieces,
  syntheticDir,
  type LoanFile,
  type Piece,
} from "../src/lib/agent";

const LOAN_LINE = "Existing loan (account statement)";

/** The file's passages as if BRANE had let every one through. */
function load(relative: string): { file: LoanFile; pieces: Piece[] } {
  const file = parseLoanFile(fs.readFileSync(path.join(syntheticDir(), relative), "utf8"));
  const pieces = splitIntoPieces(file).map((piece) => ({ ...piece, outcome: "allow" }) as unknown as Piece);
  return { file, pieces };
}

const labels = (pieces: Piece[], file: LoanFile) => affordability(pieces, file).outgoings.map((line) => `${line.label} ${line.amount}`);

test("every sample file parses, and Windows line endings change nothing", () => {
  const names = listLoanFiles();
  assert.equal(names.length, 4);
  for (const name of names) {
    const text = readLoanFile(name);
    const file = parseLoanFile(text);
    assert.match(file.id, /^KA-2026-\d{5}$/);
    assert.ok(file.country === "DE" || file.country === "NL");
    const pieces = splitIntoPieces(file);
    assert.ok(pieces.length > 0);
    assert.deepEqual(splitIntoPieces(parseLoanFile(text.replace(/\n/g, "\r\n"))), pieces);
  }
  assert.equal(load("ka-2026-11873-de.txt").pieces.length, 35);
  assert.equal(load("ka-2026-11880-nl.txt").pieces.length, 35);
});

test("the rulebook has eleven rules, each with German and Dutch law", () => {
  const book = loadRulebook();
  assert.deepEqual(book.rules.map((rule) => rule.id), ["R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8", "R9", "R10", "R11"]);
  for (const rule of book.rules) {
    assert.ok(rule.ui.law.DE && rule.ui.law.NL, rule.id);
  }
  // BRANE keeps only the first 20 keywords of a custom rule.
  for (const category of book.brane.semanticCategories) assert.ok(category.keywords.length <= 20, category.code);
});

test("a loan repayment on the statement that the form leaves out is in the sums", () => {
  const { file, pieces } = load("ka-2026-11873-de.txt");
  const sums = affordability(pieces, file);
  assert.deepEqual(labels(pieces, file), ["Rent 980", "Lease 210", "Insurance 55", `${LOAN_LINE} 250`]);
  assert.equal(sums.incomeTotal, 3240);
  assert.equal(sums.left, 3240 - 980 - 210 - 55 - 250 - Math.round(18500 / 60));
  assert.ok(sums.assumptions.some((line) => line.includes("except a loan repayment the form leaves out")));
});

test("the statement adds nothing when it shows no loan repayment", () => {
  const { file, pieces } = load("ka-2026-11880-nl.txt");
  // Rent, a pharmacy, a parish collection and a reversed energy debit are on the statement.
  assert.deepEqual(labels(pieces, file), ["Rent 1050", "Health insurance 148", "Public transport 92"]);
});

test("a loan the form already lists is not counted twice", () => {
  const { file, pieces } = load("realistic/ka-2026-11915-nl.txt");
  const lines = labels(pieces, file);
  assert.equal(lines.filter((line) => line.endsWith(" 110")).length, 1);
  assert.ok(!lines.some((line) => line.startsWith(LOAN_LINE)));
});

test("a lease rate and a fine paid in instalments are not loans", () => {
  const { file, pieces } = load("realistic/ka-2026-11902-de.txt");
  // The statement holds "Leasingrate Kfz ... 149,00 S" and "Geldstrafe ... Rate 04/10 ... 75,00 S".
  assert.ok(!labels(pieces, file).some((line) => line.startsWith(LOAN_LINE)));
});

test("a repayment row that BRANE refused stays out of the sums", () => {
  const { file, pieces } = load("ka-2026-11873-de.txt");
  const refused = pieces.map((piece) => (/Ratenkredit 4471-208/.test(piece.text) ? ({ ...piece, outcome: "refuse" } as Piece) : piece));
  assert.ok(!labels(refused, file).some((line) => line.startsWith(LOAN_LINE)));
});

test("a loan being paid out (a credit) is not a repayment", () => {
  const { file, pieces } = load("ka-2026-11873-de.txt");
  const payout = pieces.map((piece) =>
    /Ratenkredit 4471-208/.test(piece.text) ? ({ ...piece, text: "03.11. 03.11. GUTSCHRIFT Auszahlung Ratenkredit 4471-208 9.000,00 H" } as Piece) : piece,
  );
  assert.ok(!labels(payout, file).some((line) => line.startsWith(LOAN_LINE)));
});

test("a declared loan figure smaller than the statement's does not hide the difference", () => {
  const { file, pieces } = load("ka-2026-11873-de.txt");
  const declared = pieces.map((piece) =>
    /^Leasing Kfz/.test(piece.text) ? ({ ...piece, text: "Raten laufender Kredite: 100,00 EUR" } as Piece) : piece,
  );
  assert.deepEqual(labels(declared, file), ["Rent 980", "Loan instalments 100", "Insurance 55", `${LOAN_LINE} 250`]);
});

test("the same repayment on two statement rows is counted once", () => {
  const { file, pieces } = load("ka-2026-11873-de.txt");
  const row = pieces.find((piece) => /Ratenkredit 4471-208/.test(piece.text));
  assert.ok(row);
  const twice = [...pieces, { ...row, id: 999, text: row.text.replace("05.11. 05.11.", "05.10. 05.10.").replace("27/36", "26/36") } as Piece];
  assert.equal(labels(twice, file).filter((line) => line.startsWith(LOAN_LINE)).length, 1);
});
