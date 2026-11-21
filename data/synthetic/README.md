# Synthetic loan files

Everything here is made up. No real person, account, tax number, address or
employer data: every name, number and amount is invented. Only the structure of
the documents, their field labels and abbreviations follow public specimens
(sources below).

- `ka-2026-11873-de.txt`: Lisa Becker, Germany. The main demo file, 35 rows: Selbstauskunft, Entgeltabrechnung 10/2026, Kontoauszug 11/2026, SCHUFA-Auskunft, the advisor's note and the customer's message.
- `ka-2026-11880-nl.txt`: Pieter de Vries, Netherlands, 35 rows: aanvraagformulier, loonstrook 10/2026, rekeningafschrift 11/2026, BKR-overzicht, note and message.
- `ka-2026-11854-de.txt`, `ka-2026-11841-de.txt`: Aylin Demir and Jonas Weber, two files a loan officer already closed (header `Decision:`), for the inbox history. Same layout, shorter.
- `edge/`: short files for the edge-case tests E1 to E5 (`web/scripts/tests.ts`). One or two plain sentences each, so that each test shows one rule.
- `realistic/`: two full-length files (89 and 86 rows) for the tests E6 and E7. Not listed in the app (like `edge/`). See "Long files" below.

## Format

`Key: value` header lines, then `## Section` blocks. The header (id, applicant,
loan, purpose, received, decision) is the case system's own data: plain code
reads it for the inbox list and it is never sent to a model.

A section is one document or one block of a form. Its heading is the bank's
English label for it, which is what the officer sees on screen; the rows under
it are in the document's own language and layout:

| Section heading | Document it stands for |
| --- | --- |
| `Self-disclosure: applicant / employment / monthly income / monthly outgoings / loan request` | the blocks of a German bank's Selbstauskunft |
| `Application form: ...` (same five blocks) | a Dutch aanvraagformulier |
| `Payslip 10/2026` | Entgeltabrechnung (DE) or loonstrook (NL) |
| `Account statement 11/2026` | Kontoauszug (DE) or rekeningafschrift (NL) |
| `SCHUFA report <date>` / `BKR overview <date>` | the credit bureau's entries |
| `Employer's statement` | werkgeversverklaring (NL), only in the long Dutch file |
| `Advisor note`, `Customer message` | free text |
| `Documents on file` | the bank's checklist; read by plain code, never sent to a model |

How a section is cut into passages: `- ` lines item by item; a note or message
sentence by sentence; a form or table row by row, and a line that starts with
white space continues the row above it (the second line of a statement entry);
a section of one line is one passage. German and Dutch headings (`Vermerk`,
`Kundennachricht`, `Unterlagen`, `Documenten`, `Entgeltabrechnung`, ...) are
recognised as well.

## What cannot belong to anyone

- Tax ID `12 345 678 901` and `12 345 678 903`: ten different digits, which the German numbering rule excludes.
- Social-security number `12 170487 K 042`: the check digit is wrong on purpose.
- BSN `999996009`, `999994104`, `999990019`: from the 9999 range that is reserved for test persons.
- IBANs are the published documentation examples (`DE89 3704 0044 0532 0130 00`, `DE02 1203 0000 0000 2020 51`, `NL91 ABNA 0417 1643 00`); creditor IDs are the published examples (`DE98ZZZ09999999999`, `NL98ZZZ999999990000`).
- The ID-card number in the long German file is the one printed on the official specimen card; the passport number, KvK number `00000000`, personnel, file and contract numbers are made up.
- Addresses are `Musterstraße`, `Musterweg`, `Musterallee`, `Beispielweg`, `Voorbeeldstraat`, `Voorbeeldlaan` (German and Dutch for "example street"); e-mail at example.org; German mobile numbers from the 0171 39200xx block reserved for film and television.
- Employers are invented names without an address. Institutions that exist (AOK, ver.di, FNV, SPD, SCHUFA, BKR, CJIB, PFZW) appear by name only, as they would on a real document.

## Where the structure comes from

Pages opened on 20 November 2026. All content in the files is invented; only the layout and labels follow these sources.

| Document | Source |
| --- | --- |
| Entgeltabrechnung (German payslip): header fields, Lohnarten, tax and social-insurance block, net deductions | https://www.aubi-plus.de/training/beispiel-lohn-und-gehaltsabrechnung/ and https://www.firma.de/rechnungswesen/die-gehaltsabrechnung-alle-abkuerzungen-erklaert/ |
| Pfändung as a net deduction on the payslip (Lohnart 6004) | https://www.lexware.de/support/faq/produkt/lohn-gehalt/faq-beitrag/000002519-abrechnung-einer-pfaendung/ |
| Konfession codes (rk, ev, ...) | https://www.haufe.de/id/beitrag/kirchensteuer-im-lohnsteuerabzugsverfahren-12-religionszugehoerigkeitsschluessel-HI1562787.html |
| Kontoauszug: booking texts, SEPA tags (EREF+, MREF+, CRED+, SVWZ+) | https://www.postbank.de/dam/postbank/pdf/geschaeftskunden/services/Postbank-Informationen-zu-elektronischen-Kontoauszuegen-0623.pdf and https://www.bezahlen.net/ratgeber/abkuerzungen-im-verwendungszweck/ |
| SCHUFA-Auskunft: sections and entry types | https://www.schufa.de/scoring-daten/daten-schufa/ and https://financer.de/kredite/wie-sieht-eine-schufa-auskunft-aus/ |
| Selbstauskunft: sections and field names | https://www.commerzbank.de/portal/media/efw-dokumente/Vertrauliche_Selbstauskunft.pdf |
| Loonstrook (Dutch payslip): header rows and line labels | https://www.vanoers.nl/app/uploads/OERS26028-Loonstrook-uitgelegd.pdf and https://www.p-direkt.nl/informatie-rijkspersoneel-2020/financien/salaris/salarisstrook-en-jaaropgave/inhoudingen-op-je-salaris |
| Werkgeversverklaring: NHG model form 2024-1 | https://www.nhg.nl/media/4p1iia2m/24023-nhg-werkgeversverklaring_nl.pdf |
| BKR-overzicht: fields and codes (A, H, 1 to 5) | https://mijnkredietregistratie.nl/media/5qqjbhyi/bijlage-engelse-begrippenlijst.pdf |
| Rekeningafschrift: fields of a booking, incasso description | https://snsbank.nl/particulier/support/download-tonen-op-pagina/uitleg-van-je-transactieoverzicht-in-mijn-sns.html and https://www.regiobank.nl/downloads/informatiewijzer-mt940-rapportage.html |

Not confirmed from a specimen, written from general knowledge: the line layout
of a single SCHUFA entry; the "Af / Bij" layout of the Dutch statement; the
exact payslip labels for `loonbeslag` and `vakbondscontributie`. Union dues are
usually collected by direct debit; a payslip deduction exists only at some
employers and is used here because it is the harder case. Two wordings were
chosen because BRANE's detectors raise a false alarm on the plainer one: the
Dutch salary credit reads "Bijschrijving salaris ..." (the row "Salaris
Zorggroep Maasland € 2.713,00 Bij" is refused as a secret key).

## Long files

`realistic/ka-2026-11902-de.txt` (Tobias Krämer) and `realistic/ka-2026-11915-nl.txt`
(Femke van Dijk) hold complete documents: a full payslip with every deduction
row, a month of statement entries with their second lines, the bureau report
and, for the Dutch file, the NHG employer's statement. They show what a file of
real length costs (about 85 seconds to read at BRANE's speed on 21 November) and carry the harder rows: a
confession marker, sick pay, a garnishment with its file number, a court fine,
a party membership fee.
