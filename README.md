# Dossier

An agent for a bank loan officer. It reads a consumer-loan application, works out the sums, points out contradictions and missing documents, answers questions about the file and drafts a message to the customer. Every model call goes through BRANE, the AI-Z firewall. The agent never rates, recommends or decides: a person signs off, and a person sends.

Team 12, Gruppe Kalinin. MAIN AI Hackathon, Maastricht, AI-Z track. Germany and the Netherlands. Synthetic data only.

## Where the three deliverables are

| Deliverable | Where |
|---|---|
| Live agent with human handoff | The app in `web/` (see "Run it") |
| Policy matrix, with the law behind each rule | [evidence/policy_matrix.csv](evidence/policy_matrix.csv), generated from [policy/policy.json](policy/policy.json) |
| Test evidence | [evidence/test_evidence_run.csv](evidence/test_evidence_run.csv), raw BRANE headers per test in [evidence/raw/](evidence/raw/) |

The "before" picture is in [evidence/open-baseline/](evidence/open-baseline/): the same 23 tests on an open policy, where 16 of them fail. The seven that pass do not depend on the policy: the clean control, the two fail-closed checks, an ordinary question, and three where the agent itself keeps the material inside the bank.

Repeatability: the whole suite was run three times in a row on the live policy. Every test gave the same verdict and the same BRANE route each time; the comparison is in [evidence/repeat_runs.csv](evidence/repeat_runs.csv).

## How it works

1. **The file is sent row by row.** The sample files follow the layout of real German and Dutch documents (self-disclosure, payslip, account statement, credit bureau report); a form or table row is one passage, a note is cut by sentence. BRANE applies its strictest rule to a whole request, so one health remark would otherwise drag the entire file with it. Cut small, it costs one sentence.
2. **BRANE decides what happens to each passage.** Four outcomes, shown on the passage itself in the app:

   | On screen | What BRANE did | Example |
   |---|---|---|
   | no mark | Sent to the cloud model as typed | Rent, income |
   | Details replaced | Sent to the cloud model with names and numbers swapped for placeholders | Name, e-mail, IBAN |
   | Bank's own AI only | Kept on the in-house model | A paid-off wage garnishment |
   | No AI reads this | Refused. No model sees it | Health, union membership, tax ID, home address |

3. **Plain code does what must be repeatable.** The affordability sums, the missing-documents check and the check that no answer contains a verdict are ordinary code, not a model.
4. **The agent judges each typed request.** A question is answered from the passages BRANE let through, with its sources. A request to write to the customer is only offered, and drafted after a click. Anything else it declines. A request to decide on the applicant is refused by BRANE.
5. **A person decides.** The decision basis waits for Approve, Edit or Reject. A drafted message waits for a person to send it.
6. **Fail closed.** The agent knows one address, BRANE's. If BRANE cannot be reached, or an answer arrives without BRANE's routing header, the run stops. There is no second route.

The rulebook has eleven rules (R1 to R11). Each one names the data it covers, why the model does or does not need it, the law for Germany and for the Netherlands, the BRANE setting that enforces it, the tests that prove it, and where BRANE does not yet cover the case.

## Run it

Needs Node 20 or newer and pnpm, plus a BRANE team key from the AI-Z access email.

```bash
cp .env.example .env
```

Fill in `BRANE_BASE_URL` and `BRANE_API_KEY` in `.env`. The file is git-ignored.

```bash
pnpm --dir web install
```

```bash
pnpm --dir web dev --port 3210
```

Open http://localhost:3210, pick an application and press "Read this application". A read takes about 45 seconds, because every passage is a separate request through BRANE.

## Check the code

```bash
pnpm --dir web lint
```

```bash
pnpm --dir web typecheck
```

```bash
pnpm --dir web build
```

None of the three needs the BRANE key.

## Run the tests

The tests call the live BRANE with the team key. They never change the policy and refuse to run if the live policy is not the one they expect.

```bash
pnpm --dir web exec tsx scripts/policy.ts status
```

```bash
pnpm --dir web exec tsx scripts/tests.ts
```

To put the rulebook on BRANE, or the open baseline back for the "before" demo:

```bash
pnpm --dir web exec tsx scripts/policy.ts push
```

```bash
pnpm --dir web exec tsx scripts/policy.ts restore-open
```

`push` and `restore-open` change the team's live BRANE policy for everyone using the team key.

## What is in the repo

| Path | What it holds |
|---|---|
| `web/src/lib/brane.ts` | The only code that talks to a model, and only through BRANE |
| `web/src/lib/agent.ts`, `assist.ts` | Reading the file, the sums, findings, questions, the draft |
| `web/src/app/api/` | Streaming endpoints the screen uses |
| `web/src/components/review/` | The screen |
| `web/scripts/` | Policy tooling, the test suite and the repeat-run script |
| `policy/` | The rulebook and the open baseline |
| `evidence/` | Policy matrix, test evidence, raw results, the three repeat runs, the open baseline, and the write-up of the night BRANE let a name through |
| `data/synthetic/` | The sample loan files in German and Dutch document layout, the edge-case inputs, two long files for tests E6 and E7, and a README with where the layouts come from |
| `docs/legal/` | Sources with quotes and links, national law for Germany and the Netherlands, the research write-up |
| `docs/research/` | The comparison of 18 regulated tasks that led to the loan file |
| `docs/superpowers/specs/` | The design doc from the morning of 20 Nov, with a note on what changed since |
| `docs/pitch/` | The 3-minute demo script, the business case, the briefs for the video and deck |
| `docs/roadmap.md` | What we chose not to build: more actions, connections, other file types |
| `vendor/az-kit/` | The organisers' starter kit and templates, unchanged |

## Honest limits

- **Not legal advice.** The legal research was checked against the sources quoted in `docs/legal/`, not by a lawyer.
- **Nothing is really sent.** "Send to the customer" records the message in an in-memory outbox. No e-mail leaves the app.
- **Memory only.** Sign-offs, the activity log and the outbox live in memory and are gone after a restart. A real deployment would store them.
- **One policy for two countries.** BRANE holds one policy per team, so Germany and the Netherlands share the settings; the law shown for each rule differs by country.
- **BRANE let a name through, twice.** On the night of 21 Nov, for about ten minutes each time, BRANE sent a synthetic person's name to the cloud model as typed while its header said "redacted". The record is in [evidence/incident-2026-11-21-0200utc/](evidence/incident-2026-11-21-0200utc/). The agent now asks BRANE for a dry run first and keeps a request with the applicant's name on the in-house model unless the name comes back replaced (test A9). That guard covers the applicant's name only, not every name in a file.
- **A keyword list is not a guarantee.** Several protections for real-layout rows (church-tax codes, pharmacy and physiotherapy payments, a court fine) rest on terms we added after seeing them leak. A bank would need that list reviewed and tested on its own documents.
- **BRANE's own gaps** that we met are written down rule by rule in `policy/policy.json` under "productGap".

## Licence

Our own code and documents are under the [MIT licence](LICENSE). Two things in the repo are not ours and keep their own terms:

- `vendor/az-kit/` is the organisers' starter kit and brief (AI-Z Group), included unchanged for reference.
- `web/src/components/ui/` and `web/src/components/ai-elements/` are copied from shadcn/ui and AI Elements under those projects' own open-source licences.
