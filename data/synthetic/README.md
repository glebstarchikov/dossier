# Synthetic loan files

Everything here is made up. No real person, account, tax number or employer.
Names, addresses and numbers are test values (example.org addresses, the
documentation IBAN DE89 3704 0044 0532 0130 00, 555 phone numbers).

- `ka-2026-11873-de.txt`: Lisa Becker, Germany. The main demo file. Like the Dutch file it holds payslips for three months, a few lines of account history and a credit bureau entry (SCHUFA; BKR for the Dutch file). The bureau entries list contracts only: no score and no rating.
- `ka-2026-11880-nl.txt`: Pieter de Vries, Netherlands, with notes in English and Dutch (union dues, citizen service number, `loonbeslag`, `ziekteverlof`).
- `ka-2026-11854-de.txt`, `ka-2026-11841-de.txt`: two files a loan officer already closed (header `Decision:`), for the inbox history.
- `edge/`: short files for the edge-case tests E1 to E5 (`web/scripts/tests.ts`).

Format: `Key: value` header lines, then `## Section` blocks. The header (id, applicant, loan, purpose, received, decision) is read by plain code for the inbox list and never sent to a model. A section made of
`- ` lines is split item by item; a section whose title contains "note" or
"message" is split sentence by sentence; any other section is one piece.
`## Documents on file` is read by plain code and never sent to a model.
