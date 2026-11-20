# Audit of the policy matrix citations

Written 20 November 2026. Not legal advice; no lawyer reviewed it.

What was checked: the "Legal or governance source" column of `evidence/policy_matrix.csv`, row by row, against `docs/legal/sources-verified.md` and `docs/legal/national-de-nl.md`. A few provisions were also read again today at the official site; those are marked "read today" and described in `docs/legal/research.md`.

The CSV was not edited. It is generated from `policy/policy.json`, so the corrections below belong in that file (`rules[].legal`, `rules[].ui.law` and the `legalBasis` strings), followed by a regeneration.

Verdicts: **supported** means every citation in the cell is backed by the source files as worded. **Partly supported** means the provision is there but the wording, pinpoint or use is off. **Not found** means the source files do not back it.

## Summary

| Rule | Verdict | Main issue |
|---|---|---|
| R1 | Supported, 2 precisions | BGB pinpoint; lawful basis is analysis |
| R2 | Partly supported | BDSG § 37a governs scoring, not pseudonymisation; Dutch negative claim too broad |
| R3 | Supported | None of substance |
| R4 | Supported, 3 precisions | BDSG § 30(5) is about credit databases; Directive pinpoint; "no consent exception" is not true for the Netherlands today |
| R5 | Partly supported | Glosses drop operative words; social-security numbers have no source; BSN can now cite the regulator |
| R6 | Partly supported | Art. 32(1)(a) is the wrong limb; Art. 18(11) does not support the decision |
| R7 | Supported, 1 precision | Art. 32(1)(a) is the wrong limb |
| R8 | Supported, same precisions as R4 | Art. 9(1) wording misquoted; "hints are covered" is analysis |
| R9 | Partly supported | German side: now checked in the BDSG only |
| R10 | Supported, 3 precisions | SCHUFA gloss wider than the holding; AI Act pinpoint |
| R11 | Supported, 3 precisions | Art. 22(3) and UAVG art. 40(3) are used for more than they say |

No row cites an AI Act article as binding today. Only R10 and R11 cite the AI Act and both carry the 2 December 2027 date. No row cites the repealed BDSG § 31. No row presents the Dutch bill as law.

## Row by row

### R1, financial facts (ALLOW): supported, 2 precisions

- Directive (EU) 2023/2225 Art. 18(3): supported (item 12, precision note).
- GDPR Art. 6(1)(b) and (c): the text is verified; the fit to a loan application is marked "analysis" in the source file (item 3). Carry that marking.
- BGB s. 505b(2): the source file verifies only the second sentence (the special-category ban). The positive basis is the first sentence, read today, and the duty to assess is § 505a(1).
- Wft art. 4:34(1) and the Dutch transposition note: supported. The status of the bill was read through a summarising tool.

Corrected cell:

> EU: Directive (EU) 2023/2225 Art. 18(3) (assessment rests on relevant and accurate information on income, expenses and other financial and economic circumstances, necessary and proportionate); GDPR Art. 6(1)(b) and (c) (steps before a contract; legal obligation to assess; our analysis) | Germany: BGB § 505a Abs. 1 Satz 1 (duty to assess creditworthiness thoroughly); BGB § 505b Abs. 2 Satz 1 (same information test as the Directive; in force 20 Nov 2026) | Netherlands: Wft art. 4:34(1); Directive Art. 18 is not transposed on 20 Nov 2026 (bill 36924 pending in the Senate); proposed Wft art. 4:34a is not law

### R2, identifiers (PROTECT): partly supported

- GDPR Art. 5(1)(c), Art. 25(1)-(2): supported (items 2 and 7).
- EDPB Guidelines 01/2025 para. 43, marked as consultation version: supported (item 17).
- BDSG s. 37a(2) no. 1(b) and (d): the text is quoted correctly, but § 37a restricts what a probability score may be built from. It does not require pseudonymisation before a cloud call, and the agent builds no score. As written, the cell makes it look like a basis for this rule. Point (b) also lists sex and social-network data. Whether later 2026 amendments touched § 37a is unverified.
- DSK Orientierungshilfe margin no. 49: supported as a paraphrase.
- "The UAVG adds no rule for these identifiers": too broad. UAVG art. 23 to 29 and art. 30 from paragraph 3 were not read (headings only, today).

Corrected cell:

> EU: GDPR Art. 5(1)(c) (data minimisation); GDPR Art. 25(1)-(2) (data protection by design and by default); EDPB Guidelines 01/2025 on Pseudonymisation, para. 43 (version for public consultation, not final) | Germany: GDPR applies directly; DSK Orientierungshilfe 'Künstliche Intelligenz und Datenschutz' (6 May 2024), margin no. 49 (removing names is normally not enough, so placeholders are risk reduction, not anonymisation); by analogy only: BDSG § 37a Abs. 2 Nr. 1 b) and d) (age, sex, name and address may not feed a probability score; the agent builds none) | Netherlands: GDPR applies directly; no additional UAVG rule found in the articles read

### R3, account and document numbers (PROTECT): supported

- GDPR Art. 5(1)(c), 5(1)(f), 32(1)(a): supported. Art. 32(1)(a) fits here because the action is pseudonymisation.
- KWG s. 25b and Wft art. 3:18: supported. They are outsourcing rules: they say the bank stays responsible, they do not themselves require placeholders. The cell's glosses already say that.
- Optional addition: GDPR Art. 28(3) (processor contract) and DORA Art. 30, both verified.

No correction needed.

### R4, special categories (BLOCK): supported, 3 precisions

- Directive Art. 18(3): the pinpoint in the source file is "first subparagraph, third sentence".
- GDPR Art. 9(1), Recital 55, BGB s. 505b(2) second sentence, KWG s. 18a(4) second sentence: supported.
- BDSG s. 30(5): supported, but its scope is narrower than the cell suggests. Read today, it bans special-category and social-network data "die möglicherweise in den ... Datenbanken enthalten sind", that is, data held in credit databases. It mirrors Directive Art. 19(5), not Art. 18(3). The source file says the same ("for database data").
- The German ban applies to general consumer loans (Allgemein-Verbraucherdarlehen) only.
- Netherlands: supported, and honest about the missing transposition.
- Column "Why needed": "with no consent exception" is correct for the Directive and for Germany. In the Netherlands today only the GDPR applies, where explicit consent is a route in theory (GDPR Art. 9(2)(a), UAVG art. 22(2)(a); Corrections no. 11 in the source file). Suggested wording: "Must not be used. EU and German credit law exclude special-category data from the assessment with no consent exception; in the Netherlands, where the Directive is not yet transposed, we apply the same rule as a policy choice under GDPR Art. 9(1) and Art. 5(1)(c)."

Corrected cell (Germany part and pinpoint):

> EU: Directive (EU) 2023/2225 Art. 18(3), first subparagraph, third sentence (assessment information shall not include special categories; binds Member States); GDPR Art. 9(1); Directive Recital 55 ('such as health data including cancer data') | Germany: BGB § 505b Abs. 2 Satz 2 (general consumer loans); KWG § 18a Abs. 4 Satz 2; BDSG § 30 Abs. 5 (same ban for data held in credit databases) | Netherlands: unchanged

### R5, national identification numbers (BLOCK): partly supported

- GDPR Art. 87: in the source files it appears only as a table cell, without a quote. Read today on EUR-Lex: Member States "may further determine the specific conditions for the processing of a national identification number". Now supported.
- AO s. 139b(2): supported, but the gloss drops "ohne Einwilligung". The German rule restricts processing without the person's consent, so a consent route exists in the text. Pinpoint: Satz 2 Nr. 1.
- UAVG art. 46: supported, but the gloss drops the second half, "dan wel voor doeleinden bij de wet bepaald" (or for purposes laid down by law).
- Wabb art. 1 and 10: supported. Art. 10 is about government bodies. The provision that explains why a bank holds a BSN at all is AWR art. 47b, verified in the source file and missing from the cell.
- BSN in a credit assessment: the source file marks "not allowed" as an inference and the regulator's page as unreadable. Read today, the Autoriteit Persoonsgegevens states that a bank may use the BSN under the tax act and the deposit guarantee scheme, and that in the offer phase a provider may not process it, not even with consent. That page can now be cited. It remains unverified that no other statute allows the BSN for credit assessment.
- Social-security and insurance numbers (SSN, INSURANCE_NUMBER, "Sozialversicherungsnummer"): **not found**. Neither source file contains a provision on them. The block can rest on GDPR Art. 5(1)(c) only.
- Outside the CSV: the keyword "Steuernummer" in `policy.json` is a different number from the Steuer-ID. AO § 139b covers the Identifikationsnummer only.

Corrected cell:

> EU: GDPR Art. 87 (Member States may set specific conditions for national identification numbers); GDPR Art. 5(1)(c) | Germany: AO § 139b Abs. 2 Satz 2 Nr. 1 (without the person's consent, a private body may process the tax ID only for data exchange with the tax authorities or where a law expressly allows it); social-security and insurance numbers: no national source checked, blocked on data minimisation | Netherlands: UAVG art. 46 (a number prescribed by law is used only to carry out that law or for purposes laid down by law); Wabb art. 1 (a private party is a BSN user only where a law prescribes it); AWR art. 47b (the bank holds the BSN for tax reporting); Autoriteit Persoonsgegevens, 'BSN bij financiële ondernemingen' (no BSN in the offer phase, not even with consent; page read 20 Nov 2026)

### R6, debt-enforcement notes (LOCAL ONLY): partly supported

- Directive Art. 18(3), GDPR Art. 5(1)(f), KWG s. 25b, Wft art. 4:34(1) and art. 3:18: supported.
- GDPR Art. 32(1)(a): wrong limb. Point (a) is pseudonymisation and encryption, and the row's own gap note says nothing is pseudonymised on the local route. Cite Art. 32(1) (security appropriate to the risk).
- Directive Art. 18(11): the text is verified, but "not based exclusively on credit history" does not support keeping a garnishment note in-house. Remove it from this row.
- BGB s. 505b(2): cite Satz 1 (read today), which is the positive basis used here.
- No provision in the source files requires in-house processing for this data. The decision is a risk judgement, and the cell should say so.

Corrected cell:

> EU: Directive (EU) 2023/2225 Art. 18(3) (financial and economic circumstances belong in the assessment); GDPR Art. 5(1)(f) (integrity and confidentiality); GDPR Art. 32(1) (security appropriate to the risk); keeping it in-house is our risk judgement, no provision requires it | Germany: BGB § 505b Abs. 2 Satz 1; KWG § 25b (bank stays responsible when outsourcing) | Netherlands: Wft art. 4:34(1); Wft art. 3:18

### R7, credentials (BLOCK): supported, 1 precision

- GDPR Art. 5(1)(f): supported.
- GDPR Art. 32(1)(a): same point as R6. The action is refusal, not pseudonymisation. Cite Art. 32(1).

Corrected cell:

> EU: GDPR Art. 32(1) (security of processing); GDPR Art. 5(1)(f) (integrity and confidentiality) | Germany: GDPR applies directly | Netherlands: GDPR applies directly

### R8, indirect special-category hints (BLOCK): supported, same precisions as R4

- Same pinpoint for Directive Art. 18(3) and same scope note for BDSG s. 30(5) as in R4.
- "GDPR Art. 9(1) (data 'revealing' or 'concerning' health)" misstates the wording. Art. 9(1) speaks of data "revealing" racial or ethnic origin, political opinions, religious or philosophical beliefs, or trade union membership, and of "data concerning health".
- That a hint such as a union fee or "since the treatment ended" falls under Art. 9(1) is our analysis. No case law on inferred special-category data is in the source files.

Corrected cell (EU part):

> EU: Directive (EU) 2023/2225 Art. 18(3), first subparagraph, third sentence; GDPR Art. 9(1) (data 'revealing' religious beliefs or trade union membership, and 'data concerning health'; that indirect hints are covered is our analysis); Directive Recital 55 | Germany: BGB § 505b Abs. 2 Satz 2; KWG § 18a Abs. 4 Satz 2 | Netherlands: unchanged

### R9, criminal-conviction data (BLOCK): partly supported

- GDPR Art. 10: supported (item 5).
- Germany: the cell is honest that no German authorising law was checked. Today the BDSG was searched in full text on the official site: no reference to GDPR Article 10 and no provision on conviction data. Other German statutes were not checked, so this stays partly verified.
- Netherlands, UAVG art. 31-33 and art. 33(2)(a): supported. The reading that art. 33(2)(a) covers the bank's own processing but not a transfer to a cloud model is marked "analysis" in the source file; carry that marking.
- Column "Why needed": "Without a law that authorises it, a private bank may not process it" is the GDPR rule. For the Netherlands such a law arguably exists for the bank's own use (art. 33(2)(a)), which the gap note already admits.

Corrected cell:

> EU: GDPR Art. 10 (only under official authority or where Union or Member State law authorises it) | Germany: GDPR Art. 10; the BDSG contains no authorising provision for private bodies (full text searched 20 Nov 2026); other German statutes not checked | Netherlands: UAVG art. 31-33; art. 33(2)(a) lets a controller use it to assess the person's own request; our analysis: that covers the bank's own processing, not a transfer to a cloud model

### R10, requests to decide, score or rank (BLOCK): supported, 3 precisions

- GDPR Art. 22(1): supported. The Court reads it as a prohibition in principle (C-634/21, para. 52).
- C-634/21: the gloss "a score the lender draws strongly on is itself an Art. 22 decision" is wider than the holding, which concerns a credit information agency's probability value passed to a third party. Applying it to the bank's own tool is marked "analysis" in the source file.
- Directive Art. 18(8) and BDSG s. 30(6): supported. Both give the consumer a right to human intervention. They do not ban scoring.
- AI Act: the date is right. Pinpoint: Art. 6(2) with Annex III point 5(b) for the classification; Art. 6(3), last subparagraph, for profiling; Art. 113(c)(i) as amended by Regulation (EU) 2026/1744 for the date. "Profiling is always high-risk" should read "an Annex III system that performs profiling is always high-risk".
- BDSG s. 37a: supported. It does not ban scores; it conditions them (no special categories, age, sex, name, social-network data, account in- and outflows or address data as inputs). Later amendments unverified.
- UAVG art. 40: supported.

Corrected cell (EU part):

> EU: GDPR Art. 22(1) (right not to be subject to a solely automated decision; a prohibition in principle, C-634/21 para. 52); CJEU C-634/21 SCHUFA Holding (a credit agency's score is an Art. 22 decision where the lender draws strongly on it; applying this to a bank's own tool is our analysis); Directive (EU) 2023/2225 Art. 18(8) (right to human intervention where the assessment involves automated processing); AI Act Art. 6(2) and Annex III point 5(b) (credit scoring is high-risk), Art. 6(3) last subparagraph (an Annex III system that performs profiling is always high-risk); not binding today: these duties apply from 2 Dec 2027 (Art. 113(c)(i) as amended by Regulation (EU) 2026/1744) | Germany: BDSG § 30 Abs. 6; BDSG § 37a (conditions for probability scores, including banned inputs) | Netherlands: unchanged

### R11, human approval (HUMAN APPROVAL): supported, 3 precisions

- GDPR Art. 22(3): the paragraph sets the minimum safeguards for the cases where a solely automated decision is allowed (Art. 22(2)(a) and (c)). The design avoids a solely automated decision altogether, so the lead citation should be Art. 22(1).
- WP251rev.01 p. 20-21: supported. Guidelines, persuasive and not binding.
- Directive Art. 18(8), BDSG s. 30(6): supported.
- EBA/GL/2020/06 para. 54(d): supported. The guidelines do not use the phrase "human oversight" and are supervisory guidelines, not legislation. The cell links the EBA landing page; the PDF link is in the source file.
- AI Act Art. 14: date is right. It applies only if the system is high-risk. Pinpoint: Art. 14(1), 14(4)(b) and (d).
- BDSG s. 37a(5): supported as text, but it applies where probability scores are created or used. The agent creates none, so it is context, not a basis.
- DSK Orientierungshilfe: supported. General guidance on AI, not specific to credit.
- UAVG art. 40(3): the cell calls it a "right to human intervention". Art. 40(3) describes the safeguards for the Dutch exception, and that exception excludes profiling, so it does not apply to a lender. The accurate statement is that art. 40 gives no exception and GDPR Art. 22 applies unmodified.

Corrected cell:

> EU: GDPR Art. 22(1) (no solely automated decision; C-634/21 para. 52); GDPR Art. 22(3) (human intervention as the minimum safeguard where an automated decision is allowed); Article 29 Working Party WP251rev.01, p. 20-21 (oversight must be meaningful, by someone with authority and competence to change the decision; guidelines); Directive (EU) 2023/2225 Art. 18(8); EBA/GL/2020/06 para. 54(d) (model overrides and escalation, expert judgement; supervisory guidelines); AI Act Art. 14(1), 14(4)(b) and (d) (human oversight; not binding today, applies to high-risk Annex III systems from 2 Dec 2027) | Germany: BDSG § 30 Abs. 6; DSK Orientierungshilfe (6 May 2024): a merely formal human involvement is not enough; context only: BDSG § 37a Abs. 5 (right to a decision by a natural person where a score is used) | Netherlands: GDPR Art. 22 applies unmodified; UAVG art. 40 gives lenders no exception because it excludes profiling; Directive Art. 18 is not transposed on 20 Nov 2026 (bill 36924 pending in the Senate)

## Points that cut across rows

1. **AI Act.** Both citations (R10, R11) are dated correctly. Keep one fixed phrase for them: "not binding today; applies from 2 Dec 2027". The pitch should say the design anticipates these duties.
2. **BDSG § 30 Abs. 5** (R4, R8, and the on-screen labels) is the credit-database rule. The general ban is BGB § 505b Abs. 2 Satz 2 and KWG § 18a Abs. 4 Satz 2.
3. **Later BDSG amendments: closed on 20 Nov 2026 (second pass).** Both Acts were read in the Federal Law Gazette. The Act of 3 July 2026 (BGBl. 2026 I Nr. 199, https://www.recht.bund.de/bgbl/1/2026/199/VO.html) changes only BDSG § 62 Abs. 6 and § 70 Abs. 1. The Act of 22 October 2026 (BGBl. 2026 I Nr. 320, https://www.recht.bund.de/bgbl/1/2026/320/VO.html) does not amend the BDSG. The current § 30 and § 37a match Article 3 of BGBl. 2026 I Nr. 139 word for word, so every row citing them (R2, R4, R10, R11) stands.
4. **Dutch transposition note.** The sentence is supported. Its link points to the bill text; the status comes from the Senate page (https://www.eerstekamer.nl/wetsvoorstel/36924_implementatiewet_herziene), which was first read through a summarising tool. Second pass, 20 Nov 2026: the Senate page and the official publications dossier (https://zoek.officielebekendmakingen.nl/dossier/36924) were read directly. Passed by the House on 6 October 2026, Senate committee report of 3 November 2026, government reply awaited, no Staatsblad entry. The note is correct. The link for "proposed Wft art. 4:34a" now points to the amended bill (Senate document A), which was read.
5. **On-screen labels in `policy.json` (`ui.law`).** R1 Netherlands shows "Directive 2023/2225 Art. 18(3); Wft art. 4:34": the Directive is not Dutch law today, so lead with Wft art. 4:34. R4 and R8 Germany show "BGB § 505b(2); BDSG § 30(5)": prefer "BGB § 505b(2); KWG § 18a(4)". R6 and R7 show "GDPR Art. 32": fine.
6. **Analysis markings.** The source files mark the lawful-basis fit (R1), the reach of SCHUFA (R10), the Dutch criminal-data reading (R9) and "no ground fits lending" as analysis. The CSV states them as fact. The corrected cells above add the marking.
