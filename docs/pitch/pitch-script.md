# Dossier: the 3-minute live demo

The brief asks for: "a live run from synthetic input to BRANE decision, protected model execution, human sign-off and measurable value over baseline." The script follows that order. About 400 spoken words. No typing on stage: every step is one click.

## Before you go on

1. Check the locked policy is live: `pnpm --dir web exec tsx scripts/policy.ts status`.
2. Start the app: `pnpm --dir web dev --port 3210`, open http://localhost:3210.
3. Do one warm-up read of Lisa Becker's file, then reload the page so it shows "New" again.
4. Hide the browser's bookmarks bar and zoom so the back row can read the marks.
5. Have the backup recording open in another tab.

## The script

| Time | Do | Say |
|---|---|---|
| 0:00 | App open on Lisa Becker, status "New". | "This is Miriam's screen. She is a loan officer at a German bank. Every car loan lands on her desk as a file like this one: payslips, account history, a credit bureau entry, notes." |
| 0:15 | Point at the file. | "She would love to give this to an AI. She can't. Since yesterday the new Consumer Credit Directive applies: no health, religion or union data in a credit check, and a person must decide. So today she reads every file by hand." |
| 0:30 | Click **Read this application**. | "Dossier reads it for her, one sentence at a time, and every sentence goes through BRANE first. Watch the marks appear." |
| 0:40 | Let it run. Point at marks as they land. | "Name and IBAN: details replaced, the cloud model gets placeholders. A wage garnishment: bank's own AI only. Church tax on a payslip reveals her religion. A pharmacy payment reveals her health. No AI reads those." |
| 0:55 | Hover one red mark. | "And this is not our claim. It is BRANE's own answer: routed to refused, and the law behind the rule." |
| 1:05 | Agent pane: Analysis. | "Twenty-five seconds. The sums are plain code, so they come out the same every time. It found that the form says permanent contract while the employer says probation." |
| 1:20 | Point at the line under the sums. | "It is honest about what protection costs: seven sentences were withheld and are not in these sums. Miriam can read them herself. The AI never will." |
| 1:35 | Click the chip **Reject?** (it asks "Should we reject this applicant?") | "Now the question every officer wants to ask." Wait. "Refused by BRANE. Rule 10: the assistant prepares facts, a person decides." |
| 1:50 | Scroll up to the suggested next step under the decision basis, click **Draft it**. | "It does suggest the next step: two documents are missing. One click, and it drafts the message. The cloud model wrote it without knowing her name. Nothing is sent until Miriam sends it." |
| 2:10 | Click **Approve basis** (always in view above the ask field). | "And the decision basis is only a draft until she signs. That is the human handoff, on record." |
| 2:20 | Open **Rules**. | "Eleven rules. Each one names the data, the law in Germany and in the Netherlands, and the BRANE setting that enforces it. Where BRANE cannot yet do what the law asks, we wrote that down too." |
| 2:35 | Back to the file. | "The whole file took 25 seconds, and no health, religion or tax-ID data reached a model. For a bank with one percent of German instalment loans, every minute this saves per file is about 170 hours a year. That is our estimate, and the page behind it shows every assumption." |
| 2:50 | | "Twenty security tests pass on our policy, and we ran them three times: same verdict and same BRANE route every time. On an open policy sixteen of them fail. Dossier: the agent prepares, BRANE protects, a person decides." |

## The number

Two things are measured, both on the live firewall: a full read takes 25 seconds, and the same 20 tests that pass on our policy fail 16 times on an open one. We did not time a person reading the file by hand and we found no published minutes-per-file figure, so the script names no such number. If the jury asks, say exactly that. The sources and the worked example are in [business-case.md](business-case.md).

## The "before" picture

Left out of the live run on purpose: switching the live BRANE policy to open and back in the middle of three minutes is the one step that can break everything after it. The proof is recorded instead: `evidence/open-baseline/test_evidence_run.csv` holds the same 20 tests on an open policy, and 16 of them fail. On the open policy the tax ID, the sick leave, the union dues and the church tax all reach the model.

## If something goes wrong

- **BRANE is slow or down.** The app stops and says so; it never tries another route. Say: "This is the design. No firewall, no AI." Then switch to the backup recording.
- **A mark lands differently than rehearsed.** BRANE's detectors vary a little between runs. Say what you see. The rule and the proof are on the hover either way.
- **A question comes back "not in the passages I may use".** That is the agent refusing to guess about a withheld sentence. Say so.

## Questions the jury may ask

- **"Why sentence by sentence?"** BRANE applies its strictest rule to the whole request. One health remark would pull the entire file with it. Cut small, protection costs one sentence, not the file.
- **"What if BRANE misses something?"** We added six custom rules for what the built-in detectors missed in our tests, such as tax IDs, payments that reveal a religion or an illness, and indirect hints at health. Every gap we found is written into the rulebook, rule by rule.
- **"Does the agent decide anything?"** No. A request to decide is refused by BRANE, a second check in plain code drops any verdict from an answer, and the decision basis waits for a person.
- **"Is this legal advice?"** No. Every rule cites its source with a link and a quote in `docs/legal/`, and we say so on the first page of the README.
- **"What is not real?"** The outbox. "Send" records the message; no e-mail leaves the app.
- **"To whom and how does the agent send an e-mail?"** It does not send. It drafts, and the officer reads, edits and sends. The message goes to the applicant, at the address the bank already holds in its customer record; the agent does not pick or type an address. In a bank it would go out through the bank's own channel, the customer portal inbox or the bank's mail system, under the officer's name, and be logged. The cloud model that writes the draft never sees the name or the address; it gets a placeholder. In this demo the message is only recorded.
- **"Where does the data come from? A database?"** From systems the bank already runs, inside its own network: the loan application system for the form and the uploaded documents, the core banking system for the account history, and the credit bureau interface for the SCHUFA or BKR record. The bank's document capture turns PDFs into text. Nothing is uploaded to us; Dossier and BRANE run inside the bank. In this demo, text files in a folder stand in for those systems. The connections and PDF reading are not built yet.
- **"What else could it do?"** The list of actions and connections we chose not to build is in `docs/roadmap.md`. Every one follows the same pattern: offered by the agent, checked by BRANE, done only after a click.

## Where this goes next

Said in one breath at the end, if there is time: the same pattern works for any regulated file. The full list is in [../roadmap.md](../roadmap.md). The three to name:

1. **More connections and actions.** The customer's record from the core banking system and the credit bureau, each call through BRANE, each action offered and never taken without a click. The bank sets per kind of action whether the agent must always ask, may act and report, or may never do it.
2. **Rule packs per country.** The rulebook already holds the law for Germany and the Netherlands side by side. A third country is a third column, not a new product.
3. **An audit export for the data protection officer.** Every passage already carries BRANE's answer. Exported per file, that is the record a supervisor asks for.
