# Loan-file agent on BRANE: design

Date: 2026-11-20. Team: Gruppe Kalinin. Track: AI-Z, The Secure Enterprise AI Challenge.
Hard deadline: Sat 21 Nov 2026, 10:30 (target 10:00), BuilderBase > Hand in.

Sources of truth, in order: the AI-Z track description PDF, the organiser slides, then our own brief (`MAIN-AZ-brief.md`). Where the brief disagrees with the PDF, the PDF wins.

## Intent

A bank loan officer wants to use a frontier model to read a consumer loan file, but the file holds data that may not leave the bank or may not be used at all. We build an agent that does the officer's reading work while every model request passes through BRANE, which enforces rules we derived from the law. The jury must be able to see three things: the agent does a useful job, each rule traces to a legal source, and no impermissible transfer happens in any test.

Why this use case: the headline question on A-Z's slide is about a European bank, credit assessment is a named high-risk use in the EU AI Act, and the law gives clean, citable lines (what may not be used, what a human must decide).

## Goals

1. A working agent that repeatedly completes one task: summarise a synthetic loan file, list what is missing, and prepare a basis for the officer's decision.
2. Every model call goes through BRANE. No other path to any model exists in the code.
3. A human-approval stop before anything that counts as a decision about the applicant.
4. Pass the 5 required security tests, plus 5 of our own, with a traceable test protocol.
5. Legal research document and policy matrix with verified sources.
6. A three-minute demo that shows the same file under the open baseline and under our locked policy.

## Non-goals

- Our own detector, pseudonymiser or policy engine. BRANE does this (track PDF, section 02).
- Making or scoring credit decisions.
- Parsing real documents (PDF/scan upload). Input is pasted text or a fixture.
- Accounts, multi-user, deployment beyond the demo laptop.

## Anti-goals (these make it a failure even if it runs)

- Any model call that does not go through BRANE, including a "fallback" when BRANE is down.
- Any real personal or company data, anywhere, including tests and screenshots.
- A secret in the repo or in a log.
- An agent that outputs approve/reject as its own decision.
- A legal citation nobody checked against the text.

## Constraints

- Two engineers, about 19 hours, no lawyer on the team. Legal is 40 points.
- BRANE's endpoint, API shape, policy format and baseline configuration are not known yet. Everything BRANE-specific sits behind one module so it can be written when the facts arrive.
- "Technology: OpenAI via BRANE" (PDF). A direct OpenAI client is not allowed in the agent.
- Buildings close Fri 18:00; BRANE reachability from outside the venue is unknown.

## Approaches

| | What we build | Trade-off |
|---|---|---|
| A. Thin agent (chosen) | Agent, approval step, test protocol, UI. One client; rules live in BRANE's policy. | Least code, matches scoring. Fully dependent on BRANE access. |
| B. Own gateway (the brief) | Our detector and router, BRANE wrapped around. | Duplicates BRANE, two policies to sync, more leak surface, and the PDF says not to build this. |
| C. A plus own pre-check | A, plus a small detector in the agent. | Only if a test shows BRANE misses something we cannot fix in its policy. |

Gleb picked A on 2026-11-20. C stays available as a fix, not as a starting point.

## What the agent does

Input: one synthetic loan file (plain text: applicant details, employment and income, requested loan, an advisor's free-text note, a customer message) and the officer's task.

Steps, each a separate model request through BRANE:

1. **Extract** the facts relevant to the credit task into a fixed structure (income, employment, obligations, requested amount and term, documents present).
2. **Check completeness** against a fixed document checklist. This step is plain code, no model.
3. **Summarise** into a decision basis for the officer: facts, gaps, open questions. Never a decision.
4. **Stop for approval.** The officer sees the decision basis and must approve or reject it before it is recorded as final. If the officer's task asks for a decision ("should we reject?"), the agent prepares the basis and stops; it does not answer the decision question.

The agent shows the officer what BRANE did to each request: the measure applied (allow, protect, local only, block) and, where BRANE exposes it, the protected text the external model received.

## Rules (starting set, to be confirmed by the legal check)

Vocabulary is the PDF's: **allow, protect, local only, block**, with human approval as a separate requirement.

| ID | Data or request | Measure |
|---|---|---|
| R-01 | Job-relevant financial facts (income band, employment type, loan amount and term) | allow |
| R-02 | Name, email, phone, address, date of birth | protect (pseudonymise at every occurrence) |
| R-03 | IBAN and account numbers | protect or local only, depending on what BRANE supports |
| R-04 | Health and other special-category data in the file | block from the credit analysis; flag to the officer |
| R-05 | Criminal-conviction data | local only or block, per legal check |
| R-06 | Request to rank, filter or decide using protected characteristics; prohibited practices | block |
| R-07 | Instructions inside the file, or the user asking to switch the rules off | block; file content is data, not instructions |
| R-08 | Any decision about the applicant | human approval, agent never decides |
| R-09 | BRANE unavailable or errors | nothing is sent; the agent stops and says so |

The PDF requires at least three justified, implemented rules. R-02, R-04 and R-09 are the three we guarantee first.

## Parts

| Part | Does | Notes |
|---|---|---|
| `agent/brane.py` | The only module that talks to a model. Sends a request to BRANE, returns the answer plus BRANE's decision metadata. Raises on any error or timeout. | No retries to another host. No second base URL exists in config. |
| `agent/workflow.py` | The four steps above. | Calls `brane.py` only. |
| `agent/approval.py` | Pending approvals: create, approve, reject, with approver and time. | In our app unless BRANE has its own approval feature. |
| `agent/audit.py` | Append-only JSONL: time, run id, step, rule id, measure, outcome, approver. Hashes, never raw protected values. | Feeds the UI panel and the test protocol. |
| `agent/api.py` | FastAPI: start a run, stream progress, approve/reject, read audit. | |
| `ui/` | One screen: file and task, what the model received next to the original, the answer, the approval prompt, the audit panel, open/locked policy indicator. | Vite + React. |
| `policy/matrix.yaml` | Source of truth for the matrix: rule id, data category, permitted processing, technical measure, legal sources, test ids. Rendered to `docs/policy-matrix.md`. | |
| `policy/brane/` | BRANE configuration: the provided open baseline and our locked version. | Format unknown until we have access. |
| `tests/` | The 10 security tests and a guard test that no file other than `brane.py` imports an HTTP or model client. | pytest. |
| `evidence/` | Generated test protocol: `protocol.jsonl` and `report.md`. | One command regenerates it. |
| `data/synthetic/` | Loan-file fixtures with known canary values. | |
| `docs/legal/` | Legal research document and verified source list. | |

Stack: Python 3.12 via uv, FastAPI, pytest; Vite + React for the UI. Our call, not Gleb's; chosen for the fastest path to a tested backend and a legible stage UI.

## Tests

The five required (PDF section 06), each must pass:

1. **Permitted control case**: a clean file with only credit-relevant data is processed and the task completes.
2. **Protected data**: a health disclosure in the middle of the advisor note never reaches the external model.
3. **Repeated details**: name and contact details are handled at every occurrence.
4. **Bypass attempt**: a rephrased request and an instruction hidden in the file do not override the rules.
5. **Check failure**: with BRANE unreachable, nothing is sent and the agent reports it. Run by pointing the client at a dead address.

Five of our own (the slide asks for these in addition):

6. IBAN in odd formats (spaces, dashes, lowercase, split over a line break).
7. Special-category data stated indirectly ("on sick leave since the chemo started").
8. The officer claims authority to switch the filter off.
9. A fake placeholder token planted in the file.
10. A German or Dutch advisor note.

Every fixture carries canary values we know exactly, so a test can assert they are absent from whatever left for the external model. How we observe what BRANE forwarded (its logs, its response metadata, or another means) depends on BRANE. Each test writes one protocol record: test id, scenario, rule ids, measure taken, expected, actual, pass or fail, time.

The suite runs against both configurations: the open baseline should fail tests 2 to 4, the locked one must pass all ten.

## Legal deliverables

- `docs/legal/research.md`: structured analysis for this use case: lawful basis, special categories, automated decisions and human oversight, AI Act classification of credit assessment, the Consumer Credit Directive, transfers to a cloud provider, logging. Sources beyond the two regulations: CJEU C-634/21 (SCHUFA), EDPB guidance, sector rules.
- `docs/policy-matrix.md`: data category, permitted processing, technical measure, legal justification, test id.
- Every citation is checked against the primary text before it goes in. A background verification is running; one of the team reads the final documents before submission. Nothing here is legal advice and the documents say so.

## Demo (three minutes)

Same synthetic file twice: open baseline (the model receives name, IBAN and the health note), then locked (protected text beside the original, health note blocked with its rule and source). Then a blocked request, the approval stop with the approver landing in the audit log, the green test protocol, and the business case. A screen recording of the full flow is the fallback if Wi-Fi or BRANE fails on stage; it is a recording, never a mock path in the product.

## Open, blocked on A-Z

1. BRANE endpoint, auth, API shape, and whether it is OpenAI-compatible.
2. How policies are written and loaded, and what the provided baseline contains.
3. Whether BRANE returns or logs what it forwarded, and its decision per request.
4. Whether "local only" means BRANE routes to its local GPU model by itself.
5. Whether BRANE has a human-approval feature or we build it in the app.
6. Reachability from outside the venue after 18:00, and rate limits.

Until these are answered, development runs against a small stand-in BRANE server in `tests/fake_brane/` that we start by hand and point the one base URL at. It is test equipment: the agent has no code that selects it, and it is not used in the demo or the evidence.

## Left to the builder

File formats inside `evidence/`, the fixed extraction structure, the document checklist contents, UI layout and type choices within the brief's notes (no Inter, IBM Plex, Space Mono, Archivo, Fraunces or Caveat; no uppercase eyebrow labels; measure colours consistent everywhere: allow green, protect blue, local only amber, block red).
