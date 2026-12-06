# Dossier

An agent for a bank loan officer. It reads a consumer-loan application, works out the sums, points out contradictions and missing documents, answers questions about the file and drafts a message to the customer. Every model call goes through BRANE, the AI-Z firewall. The agent never rates, recommends or decides: a person signs off, and a person sends.

Team 12, Gruppe Kalinin (also known as HROK). MAIN AI Hackathon, Maastricht, AI-Z track. Germany and the Netherlands. Synthetic data only.

## Result

Dossier won the AI-Z track (Secure Enterprise AI) at the MAIN AI Hackathon in Maastricht, 21 November 2026.

Built by Gleb Starchikov and Evgeny Kalinin (Gruppe Kalinin). Evgeny is a co-author and a copyright holder, see the [licence](LICENSE).

## Pitch video

The video we pitched with on 21 November 2026 (2 min 28 s): [release "Pitch video, MAIN Maastricht 21 Nov 2026"](https://github.com/glebstarchikov/dossier/releases/tag/pitch-2026-11-21). Direct file: [dossier-pitch-v6.mp4](https://github.com/glebstarchikov/dossier/releases/download/pitch-2026-11-21/dossier-pitch-v6.mp4).

The review of that video is in [docs/pitch/video-review-v6.md](docs/pitch/video-review-v6.md). It is a candid review that lists what was still wrong with the video.

## Data

All data in this repo is synthetic. The applicants, payslips, bank statements and credit reports are made up. No real person's data was used.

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

3. **Plain code does what must be repeatable.** The affordability sums (what the applicant declared, plus a loan repayment the account statement shows and the form leaves out), the missing-documents check and the check that no answer contains a verdict are ordinary code, not a model.
4. **The agent judges each typed request.** A question is answered from the passages BRANE let through, with its sources. A request to write to the customer is only offered, and drafted after a click. Anything else it declines. A request to decide on the applicant is refused by BRANE.
5. **A person decides.** The decision basis waits for Approve, Edit or Reject. A drafted message waits for a person to send it.
6. **Fail closed.** The agent knows one address, BRANE's. If BRANE cannot be reached, or an answer arrives without BRANE's routing header, the run stops. There is no second route.

The rulebook has eleven rules (R1 to R11). Each one names the data it covers, why the model does or does not need it, the law for Germany and for the Netherlands, the BRANE setting that enforces it, the tests that prove it, and where BRANE does not yet cover the case.

## Run it

You need Node 20.12 or newer (22 and 24 work) and pnpm 10. If pnpm is missing, `corepack enable pnpm` turns on the copy that ships with Node, or `npm install -g pnpm` installs it. Nothing in the app is specific to one operating system; it was built on macOS with Node 24 and also checked on Node 20.12.

**1. Give it a BRANE key.** The BRANE key we used at the event has expired, so a live run needs your own BRANE key. Copy the example file and fill in `BRANE_API_KEY` (the base URL is already there). The `.env` file sits in the repo root, not in `web/`, and is git-ignored. Never commit it.

```bash
cp .env.example .env
```

On Windows: `copy .env.example .env`.

**2. Install.**

```bash
pnpm --dir web install
```

**3. Check which policy is live on that key.** The agent's rules live in BRANE, per team key. At the event, Team 12's key ran this repo's rulebook. Any other key runs that team's own policy, and the app then refuses to read a file: it compares the live policy with [policy/policy.json](policy/policy.json) before it sends anything and stops if they differ.

```bash
pnpm --dir web exec tsx scripts/policy.ts status
```

To put this repo's rulebook on the key:

```bash
pnpm --dir web exec tsx scripts/policy.ts push
```

`push` replaces the BRANE policy for everyone who uses that key. The first time, it saves the policy it replaces to `policy/replaced.local.json` (never overwritten; there is no command to put it back, so restore it in BRANE yourself), and it checks afterwards that BRANE took every rule.

**4. Start it.**

```bash
pnpm --dir web dev --port 3210
```

Open http://localhost:3210, pick an application on the left and press "Read this application". A read takes 30 to 45 seconds, because every row is a separate request through BRANE. Then try the three chips under the agent pane, "Draft it" and "Approve basis".

### If it does not start

| What you see | What it means |
|---|---|
| "BRANE is not set up" in the agent pane | No `.env` in the repo root, or `BRANE_API_KEY` is empty. Fix it and restart the app |
| "BRANE rejected the API key" | The key is wrong, or it is the event key, which has expired |
| "The BRANE policy on this key is not this repo's rulebook" | Step 3: run `push` |
| "BRANE could not be reached" or "did not answer in time" | Network, or BRANE itself. The agent stops on purpose; there is no second route |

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

```bash
pnpm --dir web test
```

None of the four needs a BRANE key. `test` runs the offline checks of the plain-code parts: every sample file parses the same with Windows line endings, and the affordability sums count what they should and nothing twice.

## Run the tests

The tests call the live BRANE with a team key, so they need your own BRANE key now that the event key has expired. They never change the policy and refuse to run if the live policy is not the one they expect.

```bash
pnpm --dir web exec tsx scripts/policy.ts status
```

```bash
pnpm --dir web exec tsx scripts/tests.ts
```

The full suite takes about ten minutes and rewrites `evidence/test_evidence_run.csv` and `evidence/raw/`. To repeat it three times and write the comparison table, use `scripts/repeat.ts`.

For the "before" picture, the open baseline can be put on BRANE and the suite run against it with `--baseline`:

```bash
pnpm --dir web exec tsx scripts/policy.ts restore-open
```

`push` and `restore-open` change the live BRANE policy for everyone using that key. While the open baseline is live the app refuses to read files; run `push` again afterwards.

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
| `docs/pitch/` | The 3-minute demo script, the narration, the business case, the deck source and the review of the pitch video |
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

## Status

Finished, November 2026. It was built for the MAIN AI Hackathon in Maastricht and is not maintained.

## Licence

Our own code and documents are under the [MIT licence](LICENSE), copyright Gleb Starchikov and Evgeny Kalinin (Gruppe Kalinin). Two things in the repo are not ours and keep their own terms:

- `vendor/az-kit/` is the organisers' starter kit and brief (AI-Z Group), included unchanged for reference.
- `web/src/components/ui/` and `web/src/components/ai-elements/` are copied from shadcn/ui and AI Elements under those projects' own open-source licences.
