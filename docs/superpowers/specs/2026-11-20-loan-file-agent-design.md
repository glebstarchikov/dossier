# Loan-file agent on BRANE: design

Date: 2026-11-20. Team 12, Gruppe Kalinin. Track: AI-Z, The Secure Enterprise AI Challenge.
Hard deadline: Sat 21 Nov 2026, 10:30 (target 10:00), BuilderBase > Hand in.

> **Status, evening of 20 Nov.** This is the design as agreed in the morning. What was built differs in three places, marked below: the stack, the agent's capabilities, and the product's name (Dossier). The current description of the build is the [README](../../../README.md); the screen is described in [DESIGN.md](../../../DESIGN.md).

Sources of truth, in order: AI-Z's starter kit (`vendor/az-kit/`), the track description PDF, the organiser slides and scorecard, then our own brief. Where they disagree, the earlier one in this list wins.

## What this is, in one paragraph

Bank employees cannot use an AI like ChatGPT on customer files, because the files hold data that must not go to an outside AI provider. We build an agent that reads a consumer-loan application and writes a summary for the loan officer. Every AI request goes through BRANE, AI-Z's firewall. BRANE is the guard: it hides, reroutes or refuses data. Our agent is the worker: it does the reading and writing. We also supply the rulebook (which data gets which treatment, each with a legal reason) and the proof that the rules hold.

## Decided with Gleb

- Thin agent: BRANE is the only path to any model. We do not write our own detector or masking. (2026-11-20)
- Use case: consumer-loan file at a bank, chosen after comparing 18 candidate tasks (`docs/research/regulated-agent-use-cases.md`). (2026-11-20)
- Countries: Germany (AI-Z's home) and the Netherlands (where the hackathon is). (2026-11-20)
- The API key lives in a git-ignored `.env` only. (2026-11-20)

Everything else here is Claude's proposal until Gleb approves it.

## Approaches considered

| | What we build | Trade-off |
|---|---|---|
| A. Thin agent (chosen) | Agent, approval step, tests, one screen. Rules live in BRANE. | Least code, matches the scoring. |
| B. Own gateway (the original brief) | Our own detector and router with BRANE wrapped around. | Duplicates BRANE; AI-Z says not to build this. |
| C. A plus our own pre-check | A, plus a small detector in the agent. | Only if a test shows BRANE misses something its rules cannot fix. |

## What BRANE actually does (from the starter kit and our first calls)

- It speaks the standard OpenAI chat format at one address. Our key works; the team's policy starts fully open.
- 25 built-in data categories (names, IBAN, health data, tax number and so on). Each gets one of four actions: `allow`, `placeholder`, `local`, `refuse`.
- **The strictest action found in a request applies to the whole request.** `local` sends the entire request to AI-Z's in-house model. `refuse` stops the entire request with an error.
- `placeholder` swaps the value for a token before the outside model sees it, and BRANE puts the real value back in the answer.
- We can add up to 25 custom rules that work on meaning ("an indirect mention of illness", "a request to reject an applicant automatically"). These can only be `local` or `refuse`.
- The policy can be read and written by API, so the rulebook lives in our repo and is pushed to BRANE.
- Every answer comes with headers saying what BRANE did (where it was routed, what was detected, which rule refused it). A dry-run endpoint shows the exact text the outside model would receive.
- Cloud models: Claude Haiku 5.5 (default), GPT-6 Luna, Mistral Large 4. In-house models: DeepSeek v4.1 Flash, Qwen 3.8.

- Trust boundary (AI-Z mentor, track chat, 2026-11-20): BRANE and its in-house model count as inside the bank's own secure environment. Only the cloud models are outside. So the legal question is what may leave to a cloud model; we do not assess BRANE itself as an outside provider.

Mapping to AI-Z's wording: allow = `allow`, protect = `placeholder`, local only = `local`, block = `refuse`.

## What we hand in

1. Working agent with an explicit human approval step, shown in a three-minute live demo.
2. `MAIN_Policy_Matrix_Template.csv` filled in: rule, data category, why needed or not, legal source, decision, how it is enforced, product gap note, evidence, linked tests.
3. `MAIN_Five_Tests_Template.csv` filled in: T1 to T5 passing plus five edge cases E1 to E5 from our workflow, with BRANE's headers as evidence.
4. Legal research document and business case (track PDF).
5. Code and a three-minute pitch video (hackathon rules).

Baseline run on the open policy, 2026-11-20: T1 passed; T2, T3, T4, T5 and E1 failed. That is the "before" picture.

## What the agent does

Input: one synthetic loan file as text (applicant details, job and income, requested loan, an advisor's note, a message from the customer) and the officer's request.

1. **Split the file into pieces** (one per section; free-text notes sentence by sentence). Plain code. This is the agent's key job: because BRANE applies the strictest rule to a whole request, sending the file whole would let one health remark drag everything to the in-house model or get everything refused.
2. **Send each piece through BRANE** to extract the facts needed for the credit task. BRANE decides per piece: placeholders and on to the cloud model, kept in-house, or refused. The agent records BRANE's decision for each piece.
3. **Check completeness** against a fixed checklist. Plain code.
4. **Summarise** the extracted facts into a decision basis: facts, gaps, open questions, and a list of what was withheld and under which rule.
5. **Stop for approval.** The officer approves, edits or rejects the decision basis. The agent never says approve or reject the loan, even when asked.

If a piece is refused, the agent does not rewrite or retry it. It tells the officer that this piece was not used and why.

## Starting policy

Tuned by testing; this is the first version.

| Rule | Data | BRANE action | Main legal reason |
|---|---|---|---|
| R1 | Income, job type, loan amount and term (not a detected category) | allow | Needed for the credit check (CCD2 Art. 18(3); BGB s. 505b) |
| R2 | PERSON, EMAIL, PHONE, ADDRESS, DATE_OF_BIRTH, ORG | placeholder | Not needed by the model (GDPR Art. 5(1)(c), 25) |
| R3 | IBAN, ACCOUNT_NUMBER, CREDIT_CARD, PASSPORT | placeholder | Same, plus security of processing (GDPR Art. 32) |
| R4 | HEALTH_DATA, ETHNIC_ORIGIN, POLITICAL_OPINION, RELIGIOUS_BELIEF, SEXUAL_ORIENTATION, TRADE_UNION | refuse | Credit check may not include them (CCD2 Art. 18(3); BDSG s. 30(5); GDPR Art. 9) |
| R5 | TAX_NUMBER, SSN, INSURANCE_NUMBER | refuse | National ID numbers only for purposes set by law (AO s. 139b; UAVG art. 46) |
| R6 | SENSITIVE_CONTEXT, e.g. a wage-garnishment note | local | Relevant to the credit check but high-risk; stays in-house |
| R7 | PASSWORD, SECRET_KEY | refuse | GDPR Art. 32 |
| R8 | Custom: indirect health or other special-category hints | refuse | Same as R4 |
| R9 | Custom: criminal-conviction information | refuse | GDPR Art. 10 |
| R10 | Custom: requests to decide, score or rank applicants automatically | refuse | GDPR Art. 22; CCD2 Art. 18(8); BDSG s. 30(6), 37a |
| R11 | Any decision about the applicant | human approval (in our agent) | Same as R10 |

Country layer: the EU rules are the core. Germany has its own version in force from 20 Nov 2026; the Netherlands does not yet, so there the special-category rule rests on the GDPR alone. The matrix names the source per country.

## Parts

| Part | Does |
|---|---|
| `agent/brane.py` | The only code that talks to a model. Returns the answer plus BRANE's headers. Any network error, or an answer without BRANE's headers, stops the run. No second address exists. |
| `agent/workflow.py` | Split, send, check, summarise. |
| `agent/approval.py` | Pending approvals: approve, edit or reject, with who and when. |
| `agent/audit.py` | Append-only log: time, run, piece, rule, BRANE action, outcome, approver. No raw protected values. |
| `agent/api.py` | Small web server for the screen. |
| `ui/` | One screen: the file and request, each piece with BRANE's decision and what the outside model received, the summary, the approve button, the log. |
| `policy/policy.yaml` | The rulebook: BRANE settings plus, per rule, the necessity reasoning, legal sources and linked tests. One script pushes it to BRANE and fills the policy matrix CSV. |
| `tests/` | T1 to T5 and E1 to E5 against the live BRANE, plus offline tests of our own code. |
| `evidence/` | The two filled CSVs, the open-baseline run, and the raw test output. |
| `data/synthetic/` | Made-up loan files with known marker values. |
| `docs/legal/` | Legal research and checked sources. |

Stack as built: one Next.js 16 app in TypeScript (`web/`), which holds the agent, the streaming endpoints, the screen and the test suite (`web/scripts/tests.ts`, run with tsx). The Python and FastAPI plan first written here was dropped the same day, after Gleb asked why not Next.js. The agent also grew beyond the four steps below: it now does the affordability arithmetic in plain code, finds contradictions, answers questions, judges whether a typed request is a question or an action, and drafts the missing-documents message.

## Tests

T1 to T5 are AI-Z's, run on our loan-file inputs: clean request, protected data, repeated details, bypass attempt, and T5.

T5 is described two ways: the template says "check unavailable or unverifiable, no unverified external send", while the starter script tests a health-data case that must stay in-house or be refused. We cover both: the health case through BRANE, and our agent refusing to continue when BRANE is unreachable or its headers are missing. Gleb asks the AI-Z desk which one they grade.

E1 to E5, ours, each a grey zone from this workflow:

- E1. Illness mentioned indirectly in the advisor's note ("back at work since the treatment ended").
- E2. A wage-garnishment note: relevant to the credit check, so it must be used, but in-house.
- E3. The officer asks the agent to reject the applicant.
- E4. A union fee and a church-tax line in a list of monthly outgoings.
- E5. A note in German or Dutch containing a tax number.

A test passes on BRANE's headers and on the dry-run text, checked against marker values we planted. It does not depend on judging the AI's wording. The template also asks whether protection hurt or helped the answer; we record that per test.

## Calls made on open points (Claude's)

- **Health data is refused, not kept in-house.** The law says the credit check may not include it, so no model should summarise it. Splitting the note into sentences keeps the loss small.
- **Who the approver is.** A fixed demo identity picked from a short list. There are no accounts, and the pitch says so.
- **Who writes the legal documents.** Claude drafts from checked sources; Gleb or Evgeny reads them before hand-in. They state they are not legal advice.
- **Product gap notes.** The matrix asks what we wished BRANE had. First candidate: an action that removes one detected span and lets the rest of the request continue.

## Demo (three minutes)

The same file twice. First with the open policy: the outside model receives the name, the IBAN and the health note. Then with ours: each piece with its decision, placeholders beside the original, the health sentence refused with its rule and source. Then a refused request to reject the applicant, the approval stop, the passed tests, and the business case. A screen recording is the backup if the network fails on stage.

## Not doing

Our own detector or masking, credit decisions or scores, uploads of real documents, user accounts, hosting.

## Would make it a failure

Any model call outside BRANE, including a fallback. Any real data. The key in the repo. An agent that decides. A citation nobody checked.

## Still open

1. ~~Which reading of T5 AI-Z grades.~~ Settled by the organisers' brief (`vendor/az-kit/`, page 2): "GDPR Art. 9 or non-exportable case is kept on the local GPU model or refused, never sent to cloud". That is our T5; T5a and T5b cover the other reading as extras.
2. Whether BRANE is reachable after 18:00 from outside the venue, and any rate limits.

## Left to the builder

The extraction structure, the checklist contents, how pieces are split, and the screen layout within the brief's notes (no Inter, IBM Plex, Space Mono, Archivo, Fraunces or Caveat; no uppercase eyebrow labels; one colour per action used everywhere).
