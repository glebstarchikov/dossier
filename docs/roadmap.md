# Dossier: what is not built yet

Things we talked about on 20 Nov 2026 and decided not to build for the hackathon. They are listed here so they are not lost, and so nobody finds a button in the app that pretends to do them. Nothing on this page exists in the code unless it says so.

## Built today, for comparison

- Read a loan file passage by passage through BRANE.
- Affordability sums, contradictions, missing documents, a decision basis. No rating, no recommendation.
- Answer questions about the file. A request to decide is refused by BRANE.
- Judge whether a typed request is a question or an action.
- One action: draft a message asking the customer for the missing documents. The officer edits and sends. "Send" records the message; no e-mail leaves the app.
- Human sign-off on the decision basis.

## More actions for the agent

Every action follows the pattern the app already uses for the customer message: the agent offers it, shows what data would leave the bank after BRANE has checked it, and does nothing without a click.

| Action | Through which connection |
|---|---|
| Send the customer message for real | The bank's customer portal inbox or mail system, from the officer's account |
| Ask the customer for a specific document, with an upload link | Customer portal |
| Remind the customer when documents have not arrived after some days | Customer portal, on a schedule |
| Order or refresh the credit bureau record | SCHUFA or BKR interface |
| Write the signed decision basis back into the loan file | Loan application system |
| Hand the file to a second officer for a four-eyes check | The bank's workflow system |
| Book a call with the customer | Calendar |

## How much the agent may do alone

Set once by the bank per kind of action, on the Rules screen:

- **Always ask me.** The agent proposes, a person clicks. This is the only level that exists today.
- **Do it and tell me.** For low-risk steps such as a reminder.
- **Never.** For anything that amounts to a decision about the customer.

Decisions on the applicant stay with a person at every level. That is a legal requirement, not a setting.

## Connections to where the data lives

Today the sample files are text files in a folder. In a bank the file would be read from systems the bank already runs, inside its own network, each call through BRANE:

- The loan application system or customer portal: the form and the uploaded documents.
- The bank's document capture: turns PDFs and scans into text. Dossier takes text today and does not read PDFs.
- The core banking system: account history and existing products.
- The credit bureau interface: the SCHUFA or BKR record.

## Other regulated files, same pattern

The agent is not specific to loans. Any file that mixes facts a model may read with data it may not is a candidate. The comparison of 18 such tasks that led us to the loan file is in [research/regulated-agent-use-cases.md](research/regulated-agent-use-cases.md). Examples: insurance claims, data-subject access requests, HR screening, tenant disputes, whistleblower intake.

## Rules and law

- **A rule pack per country.** The rulebook already holds German and Dutch law side by side, but BRANE gives a team one policy, so both countries share the settings. A real deployment needs one policy per country.
- **A third country** would be a third column in the rulebook, not a new product.
- **The Dutch implementing bill (36924)** is not in force. Its draft art. 4:34a(3) would let a consumer inspect the special-category data that was stripped from the assessment. Our log keeps no raw values, so that would need a design change if the bill becomes law.
- **A lawyer's review.** None has happened.

## Proof and records

- **Audit export for the data protection officer.** Every passage already carries BRANE's answer. Exported per file, that is the record a supervisor asks for.
- **Stored sign-offs and activity log.** They live in memory today and are gone after a restart.
- **Login and roles.** There is one fixed officer and no sign-in.

## Product polish

- The app in German and Dutch. The agent's own sentences would have to be translated too, and the firewall tests re-run, so this is more than translating buttons.
- A dark theme.
- Useful suggested questions in place of the two demo chips that exist to show a refusal ("Tax ID?" and "Reject?").
