# Regulated agent use cases: EU employment/HR (beyond recruiting) and legal/professional services

Research date: 20 November 2026. Scope: six candidate tasks for an agent behind an "AI interaction firewall" (ALLOW / PROTECT / LOCAL ONLY / BLOCK, plus human approval).

How to read the verification marks:

- **VERIFIED** = I read the operative words today at the URL given. EUR-Lex returned an empty page to automated fetches, so I used three substitutes and say which each time: the EU Publications Office endpoint (`publications.europa.eu/resource/celex/<CELEX>`, the same Official Journal / Court text EUR-Lex serves), `legislation.gov.uk` (as-adopted text of EU directives), and `gdpr-info.eu` (GDPR).
- **SNIPPET** = a figure taken from a search-result summary; I did not open the page.
- **UNVERIFIED** = from memory or a secondary summary; check before citing.

Tool budget ran out before I could read back a final batch of extracts. Affected items are marked UNVERIFIED: GDPR Art. 4(5), 5, 6, 12, 22, 25, 28, 32, 35 wording; Whistleblower Directive Art. 22 and 23; the reasoning paragraphs (not the operative parts) of C-34/21 and C-579/21.

---

## Cross-cutting: status of the AI Act on 20 November 2026

### Takeaway
None of the six candidates is prohibited. Three HR candidates (investigations, sickness absence, termination letters) sit inside or next to Annex III point 4(b), the same Annex III point as the sponsor's recruiting example. The access-request, whistleblowing and contract-review candidates are outside Annex III if the agent is kept to procedural work. High-risk obligations for Annex III systems do not apply until 2 December 2027.

### Cited Findings
- VERIFIED. Regulation (EU) 2026/1744 of 8 July 2026, OJ L 24.7.2026, amends Regulation (EU) 2024/1689. New Art. 113, third paragraph, point (c): "Chapter III, Sections 1, 2, and 3, with the exception of Article 6(5), shall apply from: (i) 2 December 2027 as regards AI systems classified as high-risk pursuant to Article 6(2) and Annex III; and (ii) 2 August 2028 as regards AI systems classified as high-risk pursuant to Article 6(1) and Annex I" — [Publications Office, CELEX 32026R1744](https://publications.europa.eu/resource/celex/32026R1744) (ELI: http://data.europa.eu/eli/reg/2026/1744/oj)
- VERIFIED. New Art. 113, third paragraph, point (a): "Chapters I and II shall apply from 2 February 2025, with the exception of Article 5(1), first subparagraph, points (ba) and (bb), and Article 5(1a) and (1b) which shall apply from 2 December 2026" — [CELEX 32026R1744](https://publications.europa.eu/resource/celex/32026R1744). The two new prohibitions concern non-consensual intimate material (ba) and child sexual abuse material (bb); neither touches these use cases.
- VERIFIED (2024 OJ text). Art. 5(1)(f) prohibits "the use of AI systems to infer emotions of a natural person in the areas of workplace and education institutions, except where the use of the AI system is intended to be put in place or into the market for medical or safety reasons" — [Publications Office, CELEX 32024R1689](https://publications.europa.eu/resource/celex/32024R1689). The part of the 2026 amendment to Art. 5 that I read only inserts points (ba), (bb) and paragraphs 1a, 1b; I did not read the whole of amending point (7), so "point (f) is unamended" is probable, not confirmed.
- VERIFIED (2024 OJ text). Art. 3(39): "'emotion recognition system' means an AI system for the purpose of identifying or inferring emotions or intentions of natural persons on the basis of their biometric data" — [CELEX 32024R1689](https://publications.europa.eu/resource/celex/32024R1689)
- VERIFIED (2024 OJ text). Annex III point 4: "(a) AI systems intended to be used for the recruitment or selection of natural persons, in particular to place targeted job advertisements, to analyse and filter job applications, and to evaluate candidates; (b) AI systems intended to be used to make decisions affecting terms of work-related relationships, the promotion or termination of work-related contractual relationships, to allocate tasks based on individual behaviour or personal traits or characteristics or to monitor and evaluate the performance and behaviour of persons in such relationship[s]" — [CELEX 32024R1689](https://publications.europa.eu/resource/celex/32024R1689). The 2026 regulation's annex amendments are points (41) Annex I, (42) Annex VIII and (43) new Annex XIV; none amends Annex III — [CELEX 32026R1744](https://publications.europa.eu/resource/celex/32026R1744)
- VERIFIED (2024 OJ text). Art. 6(3): an Annex III system "shall not be considered to be high-risk where it does not pose a significant risk of harm ... including by not materially influencing the outcome of decision making", where it is intended "(a) ... to perform a narrow procedural task; (b) ... to improve the result of a previously completed human activity; ... (d) ... to perform a preparatory task to an assessment", but "shall always be considered to be high-risk where the AI system performs profiling of natural persons" — [CELEX 32024R1689](https://publications.europa.eu/resource/celex/32024R1689)
- VERIFIED (2024 OJ text). Art. 26(7): "Before putting into service or using a high-risk AI system at the workplace, deployers who are employers shall inform workers' representatives and the affected workers" — [CELEX 32024R1689](https://publications.europa.eu/resource/celex/32024R1689)
- VERIFIED. Art. 4 (AI literacy) is replaced: deployers "shall take measures to support the development of AI literacy of their staff ... This obligation does not require providers or deployers to guarantee any specific level of AI literacy of any individual." A new Art. 4a allows providers of high-risk systems to process special categories for bias detection — [CELEX 32026R1744](https://publications.europa.eu/resource/celex/32026R1744)
- Secondary sources say the amending regulation entered into force on 27 July 2026 — [White & Case](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act) (SNIPPET; the page refused my fetch).

### Inferences
- On the demo date, Art. 5(1)(f) is the only AI Act rule in force that bites on these HR tasks. Annex III classification still matters for policy design but its obligations are a year away.
- A BLOCK rule "no emotion or credibility inference from voice or video of workers" is cheap to add to any HR candidate and has a directly quotable source.

### Gaps
- I did not check whether Art. 6(3) was amended by Regulation 2026/1744.
- Commission guidelines on Art. 5(1)(f) and on Annex III classification were not read.

---

## Candidate 6: employee GDPR Art. 15 access request, with redaction of colleagues' data

### Takeaway
The strongest candidate. The sensitive data is the task: the requester's own data must be delivered in full, third-party data must be transformed ("rendered illegible") and not simply deleted, and the law itself demands a human balancing step. It has the best set of EU-level primary sources of all six and almost no national-law dependence.

### Cited Findings
**Job and numbers**
- An HR or privacy team collects everything held on an employee (HR file, emails, chat, investigation notes), decides item by item what is the requester's data, redacts others' data and sends a copy plus the Art. 15(1) information. An agent helps with search, classification and first-pass redaction.
- SNIPPET. Guardum/Sapio survey, UK, May 2020, 100 DSAR managers at firms with 250+ staff: average 66 working hours and £4,884.53 per request, 27 requests a month per DPO, 46% from employees or contractors — [betanews](https://betanews.com/2020/05/18/gdpr-data-access-costs/). Old and UK-only.
- SNIPPET. Logikcull 2026 benchmark, 213 European legal and privacy professionals: average annual DSAR cost €680K — [Logikcull](https://www.logikcull.com/industry-reports/dsars). Gartner figure of $1,524 per manually processed request, cited by [Mimecast](https://www.mimecast.com/blog/data-privacy-the-dsar-crisis/).

**Legal sources**

| # | Source | Operative words | Status |
|---|---|---|---|
| 1 | GDPR Art. 15(3) | "The controller shall provide a copy of the personal data undergoing processing." | VERIFIED — [gdpr-info.eu](https://gdpr-info.eu/art-15-gdpr/) |
| 2 | GDPR Art. 15(4) | "The right to obtain a copy referred to in paragraph 3 shall not adversely affect the rights and freedoms of others." | VERIFIED — [gdpr-info.eu](https://gdpr-info.eu/art-15-gdpr/) |
| 3 | CJEU C-487/21, 4 May 2023, operative part 1 | the data subject "must be given a faithful and intelligible reproduction of all those data", including "copies of extracts from documents or even entire documents ... if the provision of such a copy is essential ... bearing in mind that account must be taken ... of the rights and freedoms of others" | VERIFIED — [CELEX 62021CJ0487](https://publications.europa.eu/resource/celex/62021CJ0487) |
| 4 | CJEU C-579/21 (Pankki S), 22 June 2023, operative part 2 | Art. 15(1) "does not lay down such a right in respect of information relating to the identity of the employees of that controller who carried out those operations under its authority ..., unless that information is essential ... and provided that the rights and freedoms of those employees are taken into account" | VERIFIED — [CELEX 62021CJ0579](https://publications.europa.eu/resource/celex/62021CJ0579) |
| 5 | CJEU C-307/22 (FT v DW), 26 October 2023, operative part 1 | first copy free of charge "even where the reason for that request is not related to those referred to in the first sentence of recital 63" | VERIFIED — [CELEX 62022CJ0307](https://publications.europa.eu/resource/celex/62022CJ0307) |
| 6 | EDPB Guidelines 01/2022, version 2.1 (adopted 28 March 2023, corrections 30 May 2024), executive summary | "Applying Art. 15(4) should not result in refusing the data subject's request altogether; it would only result in leaving out or rendering illegible those parts that may have negative effects for the rights and freedoms of others." | VERIFIED — [EDPB PDF](https://www.edpb.europa.eu/system/files/2023-04/edpb_guidelines_202201_data_subject_rights_access_v2_en.pdf) |
| 7 | EDPB Guidelines 01/2022, section on Art. 15(4), three-step test (paragraph number not captured, shortly after para. 168) | "information concerning others has to be rendered illegible as far as possible instead of refusing to provide a copy ... the controller has to decide in a next step which of the conflicting rights and freedoms prevails (step 3)" | VERIFIED wording, paragraph number UNVERIFIED — same PDF |
| 8 | EDPB Guidelines 01/2022 (paragraph number not captured) | "controllers should not assess 'why' the data subject is requesting access, but only 'what' the data subject is requesting" | VERIFIED wording — same PDF |
| 9 | CJEU C-203/22, 27 February 2025, operative part 2 | where information "contains data of third parties ... or trade secrets", the controller "is required to provide the allegedly protected information to the competent supervisory authority or court, which must balance the rights and interests at issue" | VERIFIED — [CELEX 62022CJ0203](https://publications.europa.eu/resource/celex/62022CJ0203). Decided on Art. 15(1)(h); extending it to Art. 15(3) copies is my inference. |

- EDPB para. 168 names trade secrets as a limit: "That right should not adversely affect the rights or freedoms of others, including trade secrets or intellectual property" — same PDF, VERIFIED.
- The EDPB guidelines mention whistleblowing as information that may be "inappropriate or even unlawful to share ... within the controller" — same PDF, VERIFIED wording, paragraph number not captured.

**Data categories and necessity**

| Data in a typical file | Necessary? | Treatment |
|---|---|---|
| Requester's own identifiers, HR records, appraisals, managers' opinions about them | Yes, must be delivered | Keep; never drop |
| Requester's own health data (sick notes, occupational health) | Yes, must be delivered (C-307/22 on medical records) | Keep; LOCAL ONLY for processing |
| Colleagues' names and opinions in mixed emails | Needed to decide; not for release | Transform: render illegible in the copy |
| Identity of staff who merely handled the data | No right to it unless essential (C-579/21) | Redact by default; human decides exceptions |
| Identity of a complainant or whistleblower in an investigation file | Not for release | Redact; see Directive 2019/1937 Art. 16(1) under candidate 1 |
| Trade secrets, privileged legal advice in the same documents | Not the requester's data | Redact; human decides |
| Unrelated third-party special-category data | No | Redact; LOCAL ONLY |

**Four measures and human approval**

| Measure | Honest use | Hook |
|---|---|---|
| ALLOW | Non-personal material: Art. 15(1) information text drawn from the processing record, cover letter template, document metadata | No personal data involved |
| PROTECT | Pseudonymise every name before an external model classifies passages as "requester / third party / mixed". The same transform, applied to the output, is the redaction the law requires | Art. 15(4); EDPB "rendering illegible" |
| LOCAL ONLY | Health data, investigation and whistleblowing records, the pseudonym map, final assembly of the copy | Art. 9(1); Directive 2019/1937 Art. 16(1) |
| BLOCK | Outbound: releasing a copy that still contains another person's identifiers. Also block a blanket refusal and any filtering by the requester's motive | Art. 15(4); EDPB executive summary; C-307/22 |
| Human approval | Step 3 of the EDPB balancing test; any reliance on "manifestly unfounded or excessive"; final release | EDPB: "the controller has to decide ... which of the conflicting rights and freedoms prevails" |

**National law, permissibility, AI Act**
- Low national dependence. The core is the GDPR, three CJEU judgments and one EDPB guideline. National Art. 23 restrictions exist (UNVERIFIED which), but a team does not need to pick a country.
- Fundamentally permissible: answering the request is a legal obligation. Not in Annex III as long as the agent does not evaluate the employee.

### Inferences
- The firewall works in two directions here (what goes to the model, what goes to the requester). That gives a measurable test protocol: precision and recall of redaction against a labelled synthetic mailbox.
- A good derived BLOCK rule: once the agent holds a whole mailbox, any request to score or summarise the employee's behaviour is function creep into Annex III 4(b) and should be refused.
- Best demo variant: an access request from an employee who is the subject of an internal report. It adds the whistleblower-confidentiality rule and makes every measure fire on one file.

### Gaps
- ALLOW has a thin honest use: nearly everything in the file is personal data.
- The AI Act contribution is mostly "not high-risk, and here is why". If the jury expects heavy AI Act content, this is lighter than the HR-decision candidates.
- The Commission's 2025 Digital Omnibus proposal included changes to how controllers may treat abusive access requests. I did not check whether any GDPR amendment has been adopted; verify before relying on Art. 12(5) and Art. 15 wording.
- GDPR Art. 12(3) (one-month deadline) and Art. 12(5) were not read today.
- No employee-specific cost figure found.

---

## Candidate 1: whistleblowing report intake and triage (Directive (EU) 2019/1937)

### Takeaway
Original, mandatory for every private employer with 50 or more workers, and the Directive gives quotable rules for every measure. Its weakness is that the confidentiality duty covers indirect identifiers, so an honest policy sends very little outside, and I found no CJEU or regulator source on the confidentiality article itself.

### Cited Findings
**Job and numbers**
- A designated person or department receives reports, acknowledges them, classifies them, follows up and gives feedback. An agent helps classify, check scope, draft the acknowledgement and track deadlines.
- VERIFIED. Deadlines and scope: "acknowledgment of receipt of the report to the reporting person within seven days" (Art. 9(1)(b)); feedback within "a reasonable timeframe ... not exceeding three months" (Art. 9(1)(f)); "Paragraph 1 shall apply to legal entities in the private sector with 50 or more workers" (Art. 8(3)) — [Art. 9](https://www.legislation.gov.uk/eudr/2019/1937/article/9), [Art. 8](https://www.legislation.gov.uk/eudr/2019/1937/article/8)
- SNIPPET. NAVEX 2026: 0.85 reports per 100 employees in Continental Europe against 1.65 globally; 52% of Continental European reports anonymous; European investigation timelines "nearly double" the global figure — [NAVEX Europe snapshot](https://www.navex.com/en-gb/northstar/whistleblowing-compliance-europe/)

**Legal sources** (Directive text read at legislation.gov.uk, as adopted; later amendments I know of only touch the Annex, UNVERIFIED)

| # | Source | Operative words | Status |
|---|---|---|---|
| 1 | Art. 16(1) | "the identity of the reporting person is not disclosed to anyone beyond the authorised staff members competent to receive or follow up on reports, without the explicit consent of that person. This shall also apply to any other information from which the identity of the reporting person may be directly or indirectly deduced." | VERIFIED — [link](https://www.legislation.gov.uk/eudr/2019/1937/article/16) |
| 2 | Art. 16(2) and (3) | disclosure "only where this is a necessary and proportionate obligation imposed by Union or national law in the context of investigations by national authorities or judicial proceedings"; "reporting persons shall be informed before their identity is disclosed" | VERIFIED — same |
| 3 | Art. 17, second paragraph | "Personal data which are manifestly not relevant for the handling of a specific report shall not be collected or, if accidentally collected, shall be deleted without undue delay." | VERIFIED — [link](https://www.legislation.gov.uk/eudr/2019/1937/article/17) |
| 4 | Art. 18(1) | "Reports shall be stored for no longer than it is necessary and proportionate" | VERIFIED — [link](https://www.legislation.gov.uk/eudr/2019/1937/article/18) |
| 5 | Art. 9(1)(a) | channels "operated in a secure manner that ensures that the confidentiality of the identity of the reporting person and any third party mentioned in the report is protected, and prevents access thereto by non-authorised staff members" | VERIFIED — [link](https://www.legislation.gov.uk/eudr/2019/1937/article/9) |
| 6 | Art. 9(1)(c) | "the designation of an impartial person or department competent for following-up on the reports" | VERIFIED — same |
| 7 | Art. 8(5) | channels may be "provided externally by a third party. The safeguards and requirements referred to in Article 9(1) shall also apply to entrusted third parties" | VERIFIED — [link](https://www.legislation.gov.uk/eudr/2019/1937/article/8) |
| 8 | GDPR Art. 10 | criminal-offence data processed "only under the control of official authority or when the processing is authorised by Union or Member State law" | VERIFIED — [gdpr-info.eu](https://gdpr-info.eu/art-10-gdpr/) |

- Regulator guidance: the French CNIL updated its whistleblowing standard on 6 July 2023; commentary says data must be erased or anonymised within two months of closing an investigation that leads to no action — [Hogan Lovells](https://www.hoganlovells.com/en/publications/update-by-the-cnil-of-its-guidelines-on-whistleblowing-systems) (SNIPPET; official PDF at [cnil.fr](https://www.cnil.fr/sites/cnil/files/2023-07/referentiel_alertes_professionnelles.pdf) not read).

**Data categories and necessity**

| Data | Necessary? | Treatment |
|---|---|---|
| Reporter name, contact, role | For follow-up contact, yes; for classification, no | Transform: pseudonymise; map stays local |
| Indirect identifiers in the narrative (team, dates, "the only night-shift nurse") | Narrative is needed; the identifying detail often is not | Transform or keep local |
| Accused person and witnesses | Needed for follow-up | Pseudonymise (Art. 9(1)(a) covers third parties) |
| Alleged offences | Core of the task | Art. 10 data: local |
| Health, union, sexual-harassment detail | Sometimes core | Local |
| Irrelevant personal detail | No | Drop (Art. 17) |

**Four measures and human approval**

| Measure | Honest use | Hook |
|---|---|---|
| ALLOW | Policy text, legal texts, category taxonomy, a fully generalised allegation type | No identifying content |
| PROTECT | Pseudonymised narrative for classification and drafting the acknowledgement | Art. 16(1), Art. 9(1)(a) |
| LOCAL ONLY | Identity map, voice recordings and transcripts, narratives with residual identifiers, offence and special-category data | Art. 16(1) second sentence; GDPR Art. 9, 10 |
| BLOCK | Routing identity to a line manager or the accused; attempts to unmask an anonymous reporter; collecting irrelevant personal data; emotion or credibility inference from a voice report | Art. 16(1); Art. 17; AI Act Art. 5(1)(f) |
| Human approval | Any identity disclosure under Art. 16(2); scope and closure decisions; feedback to the reporter | Art. 9(1)(c) "impartial person or department"; Art. 16(3) |

**National law, permissibility, AI Act**
- Medium national dependence. It is a directive. Member States decide on anonymous reports (Art. 6(2), VERIFIED — [link](https://www.legislation.gov.uk/eudr/2019/1937/article/6)) and on retention periods. Staying at Directive level is defensible, but the first legal question from a jury will be "which transposition?".
- Fundamentally permissible; operating the channel is an obligation. Not listed in Annex III if the agent only triages. If it starts assessing the accused employee's conduct it approaches point 4(b).

### Inferences
- The second sentence of Art. 16(1) is a ready-made definition of the PROTECT / LOCAL ONLY boundary: if identity can be "indirectly deduced" from what remains, pseudonymisation is not enough.
- That same sentence is the risk. Security professionals know free text is hard to de-identify. A strict reading pushes most real reports to LOCAL ONLY, which leaves ALLOW and PROTECT looking thin unless the policy includes a tested re-identification-risk check.
- Whether a cloud model provider counts as within "authorised staff members" or an "entrusted third party" is unsettled; treat the cautious reading as the rule.

### Gaps
- No CJEU judgment or EU-level regulator guidance on Art. 16 found. The only regulator source is national and not read directly.
- Directive Art. 22 (rights of persons concerned) and Art. 23 (penalties) were fetched but not read back.
- Checking whether a report is in material scope means working through the Directive's Annex of Union acts; that is heavy for a 22-hour build.

---

## Candidate 5: contract review / M&A due-diligence summarisation (law firm or legal department)

### Takeaway
The most realistic agent task and directly named in the sponsor brief, but the legal problem is mainly confidentiality and trade-secret law. GDPR is secondary and the AI Act hardly applies. No statute requires a human to decide, so the human-approval stop rests on professional guidance only.

### Cited Findings
**Job and numbers**
- Associates and paralegals read data-room contracts for change-of-control, assignment, exclusivity and liability terms and write a red-flag report. Clause extraction and summarisation are well suited to a language model.
- No time or cost figure retrieved; the search for one failed (see Gaps).

**Legal sources**

| # | Source | Operative words | Status |
|---|---|---|---|
| 1 | Directive (EU) 2016/943 Art. 2(1) | a trade secret "(a) ... is secret ...; (b) it has commercial value because it is secret; (c) it has been subject to reasonable steps under the circumstances, by the person lawfully in control of the information, to keep it secret" | VERIFIED — [legislation.gov.uk](https://www.legislation.gov.uk/eudr/2016/943/article/2) |
| 2 | Directive (EU) 2016/943 Art. 4(3)(b), (c) | use or disclosure is unlawful when in "breach of a confidentiality agreement or any other duty not to disclose the trade secret" or "of a contractual or any other duty to limit the use of the trade secret" | VERIFIED — [legislation.gov.uk](https://www.legislation.gov.uk/eudr/2016/943/article/4) |
| 3 | CCBE guide on the use of generative AI by lawyers, 2 October 2025, confidentiality section | "Lawyers are required to keep confidential their communications with, information received from, and advice given to their clients." | VERIFIED — [copy hosted by the Norwegian Bar Association](https://www.advokatforeningen.no/contentassets/185dd73ac1e14031ac016b1567e4b7a6/ccbe-guide-on-the-use-of-the-use-of-generative-ai-for-lawyers.pdf); the ccbe.eu original was not fetched |
| 4 | Same guide, safeguards list | "setting up relevant technical safeguards or setting up AI systems to run locally or within a secured environment controlled by the law firm"; "analyse terms and conditions of the AI provider to understand how data entered into the tool is used" | VERIFIED — same |
| 5 | Same guide, risks and competence | client information "re-used, or inadvertently incorporated into the system's ongoing training, potentially breaching professional secrecy obligations"; "lawyers should verify the output of a GenAI before it is utilised in their work (where the use case requires)" | VERIFIED — same |
| 6 | CJEU C-694/20 (Grand Chamber), 8 December 2022, operative part | a notification duty on lawyers was "invalid in the light of Article 7 of the Charter" in so far as it applied to a lawyer exempt "on account of the legal professional privilege by which he or she is bound" | VERIFIED — [CELEX 62020CJ0694](https://publications.europa.eu/resource/celex/62020CJ0694) |
| 7 | AI Act Annex III point 8(a) | covers systems "intended to be used by a judicial authority or on their behalf" | VERIFIED via [artificialintelligenceact.eu](https://artificialintelligenceact.eu/annex/3/) (site does not say whether it reflects the 2026 amendment) |

- A CCBE technical guide on AI tools and models dated 27 March 2026 exists — [ccbe.eu PDF](https://www.ccbe.eu/fileadmin/speciality_distribution/public/documents/IT_LAW/ITL_Guides_recommendations/EN_ITL_20260327_CCBE-technical-guide-on-the-use-of-AI-tools-and-models-by-lawyers.pdf) (not read).
- A text search of the CCBE guide found no mention of anonymisation or pseudonymisation and no passage on client consent; treat as probably absent, not confirmed.

**Data categories and necessity**

| Data | Necessary? | Treatment |
|---|---|---|
| Clause wording, boilerplate | Yes | Can go out |
| Party names, deal code name, signatories | Mostly not, for clause extraction | Transform: pseudonymise |
| Prices, volumes, caps | Often yes, for the red-flag report | Mask or bucket for extraction; exact figures local |
| Technical annexes, formulas, customer lists | Only to note that they exist | Local |
| Privileged advice memos in the file | No | Local or block |
| Employee data in employment contracts and key-person lists | Partly | Pseudonymise; special categories local |

**Four measures and human approval**

| Measure | Honest use | Hook |
|---|---|---|
| ALLOW | Standard clauses with no identifying content; public law | — |
| PROTECT | Replace parties, people and amounts with placeholders before extraction | Directive 2016/943 Art. 2(1)(c) "reasonable steps"; GDPR minimisation (wording UNVERIFIED today) |
| LOCAL ONLY | Technical trade secrets, privileged documents | CCBE "run locally or within a secured environment" |
| BLOCK | Documents under a non-disclosure agreement that forbids passing to third parties; export of privileged material | Directive 2016/943 Art. 4(3)(b) |
| Human approval | Lawyer signs off the advice | CCBE guidance only; no statutory human-decision rule |

**National law, permissibility, AI Act**
- Medium to high national dependence for the core duty: professional secrecy and privilege are set by national bar rules and national criminal law. The Trade Secrets Directive gives a harmonised definition.
- Fundamentally permissible. Not high-risk: Annex III point 8 covers judicial authorities, not law firms.

### Inferences
- Honest assessment: this is mostly a confidentiality problem. The trade-secret directive regulates misappropriation, not a firm's own tooling choices; the link "sending to an external model undermines reasonable steps" is an argument, not a quoted rule.
- A deliverable framed as "GDPR and EU AI Act policy" would be thin here. It fits only if the team leans on the brief's own words about confidential contracts and trade secrets.
- Many teams will also think of contract review; it is less original than it looks.

### Gaps
- No verified numbers on review time or cost.
- GDPR Art. 28 and 32 wording not read today.
- No EU-level regulator guidance on law-firm use of cloud models found beyond the CCBE (a professional body, not a regulator).

---

## Candidate 2: workplace investigation or grievance case summarisation

### Takeaway
Rich data and all four measures apply, but it lands on Annex III point 4(b), the sibling of the sponsor's recruiting example, and the procedure is governed by national labour law.

### Cited Findings
- VERIFIED. Annex III 4(b) covers systems used "to monitor and evaluate the performance and behaviour of persons in such relationship[s]" and decisions on "termination" — [CELEX 32024R1689](https://publications.europa.eu/resource/celex/32024R1689)
- VERIFIED. GDPR Art. 9(2)(b): processing of special categories permitted where "necessary for the purposes of carrying out the obligations and exercising specific rights of the controller or of the data subject in the field of employment ... in so far as it is authorised by Union or Member State law or a collective agreement"; Art. 9(2)(f): "necessary for the establishment, exercise or defence of legal claims" — [gdpr-info.eu](https://gdpr-info.eu/art-9-gdpr/)
- VERIFIED. GDPR Art. 88(1): "Member States may, by law or by collective agreements, provide for more specific rules ... in the employment context"; Art. 88(2): those rules "shall include suitable and specific measures to safeguard the data subject's human dignity, legitimate interests and fundamental rights" — [gdpr-info.eu](https://gdpr-info.eu/art-88-gdpr/)
- VERIFIED. CJEU C-34/21, 30 March 2023, operative part 1: "national legislation cannot constitute a 'more specific rule' ... where it does not satisfy the conditions laid down in paragraph 2 of that article" — [CELEX 62021CJ0034](https://publications.europa.eu/resource/celex/62021CJ0034)
- VERIFIED. CJEU C-65/23, 19 December 2024, operative part 1: a national provision adopted under Art. 88(1) must require compliance "not only with the requirements arising from Article 88(2) ..., but also with those arising from Article 5, Article 6(1) and Article 9(1) and (2)" — [CELEX 62023CJ0065](https://publications.europa.eu/resource/celex/62023CJ0065)
- VERIFIED. GDPR Art. 10 on offence data — [gdpr-info.eu](https://gdpr-info.eu/art-10-gdpr/)

**Data and measures (short form)**
- Typical file: complaint, accused's response, witness statements, emails and chat logs, prior disciplinary record, often health, sexual-conduct or union detail, sometimes alleged offences. All of it is necessary; names can be pseudonymised for summarising.
- ALLOW: policy and procedure text. PROTECT: pseudonymised statements. LOCAL ONLY: special-category and offence data, identity map. BLOCK: credibility scoring, emotion inference, recommending a sanction. Human approval: findings and any disciplinary outcome.

### Inferences
- Likely high-risk from 2 December 2027 unless the agent stays inside the Art. 6(3) "preparatory task" exception; summarising evidence about one person's behaviour is close to "evaluate ... behaviour".
- High national dependence (procedure, works-council rights, national employee-data rules whose validity C-34/21 and C-65/23 put in doubt). A team would have to pick a country.
- Legally it is the recruiting example moved one letter along, so it scores lower on originality.

### Gaps
- No volume or cost numbers found. Article 29 Working Party Opinion 2/2017 on data processing at work not retrieved.

---

## Candidate 3: sickness-absence / return-to-work case management

### Takeaway
Health data is the task itself, which makes the necessity reasoning strong, but the legal basis runs almost entirely through national law, and the jury may find health data plus employment decisions too close to high-risk.

### Cited Findings
- VERIFIED. GDPR Art. 9(1): processing of "data concerning health ... shall be prohibited"; Art. 9(2)(h): permitted where "necessary for the purposes of preventive or occupational medicine, for the assessment of the working capacity of the employee"; Art. 9(3): by or under "a professional subject to the obligation of professional secrecy"; Art. 9(4): "Member States may maintain or introduce further conditions, including limitations, with regard to the processing of ... data concerning health" — [gdpr-info.eu](https://gdpr-info.eu/art-9-gdpr/)
- VERIFIED. CJEU C-667/21, 21 December 2023, operative part 1: Art. 9(2)(h) applies where a body processes an employee's health data "not in its capacity as employer, but as a medical service, in order to assess the working capacity of that employee". Part 2: the controller "is not required, under those provisions, to ensure that no colleague of the data subject can access data relating to his or her state of health. However, such an obligation may be imposed ... under rules adopted by a Member State on the basis of Article 9(4) ... or under the principles of integrity and confidentiality set out in Article 5(1)(f)". Part 3: processing under Art. 9(2)(h) "must also satisfy at least one of the conditions of lawfulness set out in Article 6(1)" — [CELEX 62021CJ0667](https://publications.europa.eu/resource/celex/62021CJ0667)
- VERIFIED. Annex III 4(b) (termination decisions) — [CELEX 32024R1689](https://publications.europa.eu/resource/celex/32024R1689)

**Data and measures (short form)**
- Typical file: absence dates, fit notes, sometimes diagnosis, occupational-physician advice, disability status, adjustment needs. Functional limitations are necessary; identity and often the diagnosis are not needed for drafting a return plan.
- ALLOW: generic adjustment guidance, policy text. PROTECT: de-identified functional description. LOCAL ONLY: diagnosis, physician reports. BLOCK: diagnosis to a line manager, absence prediction or scoring, health inference from other data. Human approval: any adjustment refusal or capability dismissal.

### Inferences
- Very high national dependence: what an employer may know, who may read a medical report and the return-to-work procedure are all national. Picking a country is unavoidable.
- Permissible, but predictive absence scoring would be profiling inside Annex III 4(b); the task must be drawn narrowly.

### Gaps
- No numbers on case volumes or handling time. No regulator guidance read.

---

## Candidate 4: drafting employment references or termination letters

### Takeaway
The weakest. Pseudonymise-then-draft works technically, but the content rules are national, EU-level sources are thin, and a termination letter invites the question whether the tool is taking the decision.

### Cited Findings
- VERIFIED. Annex III 4(b): systems used "to make decisions affecting ... the promotion or termination of work-related contractual relationships" — [CELEX 32024R1689](https://publications.europa.eu/resource/celex/32024R1689)
- VERIFIED. Art. 6(3)(b): not high-risk where the system is "intended to improve the result of a previously completed human activity" — same source.
- VERIFIED. GDPR Art. 88(1) lists "the termination of the employment relationship" among the purposes for national rules — [gdpr-info.eu](https://gdpr-info.eu/art-88-gdpr/)

**Data and measures (short form)**
- Typical input: appraisal history, disciplinary record, reasons for leaving, pay, sometimes health. Name and employer are not needed for drafting.
- ALLOW: template wording. PROTECT: placeholders for the person and employer. LOCAL ONLY: sensitive reasons. BLOCK: health, pregnancy or union grounds appearing in the letter. Human approval: signature.

### Inferences
- Drafting after a human has decided fits Art. 6(3)(b), but that argument has to be made and defended.
- Reference-letter and dismissal formalities are national; no CJEU or EDPB source specific to this task was found.
- Low problem relevance: saving a few minutes on a letter is not a strong business case.

### Gaps
- GDPR Art. 22 wording not read today. No numbers found.

---

## Ranking against the judging criteria

1. **Art. 15 access request with redaction (candidate 6)**, ideally on a file that includes an internal report. Best verified EU-level sources (GDPR text, four CJEU operative parts, EDPB guideline), the redaction is both the legal duty and the firewall's PROTECT measure, the test protocol has ground truth, and no country choice is needed. Weak spots: thin ALLOW use and light AI Act content.
2. **Whistleblowing intake and triage (candidate 1).** Most original, mandatory at 50+ workers, every measure has a quotable Directive article. Loses points on case law and regulator guidance (none verified), on transposition variance, and because strict confidentiality pushes most real data to LOCAL ONLY.
3. **Contract review / due diligence (candidate 5).** Most reliable agent task and named in the brief, but the law is confidentiality and trade secrets; a GDPR and AI Act policy would be thin and there is no statutory human-decision hook.
4. **Workplace investigation summarisation (candidate 2).** All measures apply and the sources on Art. 88 are strong, but it is Annex III 4(b), next door to the sponsor's own example, and depends on national labour law.
5. **Sickness-absence case management (candidate 3).** Good necessity story around health data and one strong CJEU case, but almost wholly national and uncomfortable for a jury.
6. **References and termination letters (candidate 4).** Low relevance, national rules, few primary sources.

Whether candidate 6 beats a banking task depends on the banking candidate's sources, which I did not see. What it offers that is hard to match: a per-item necessity decision required by law, an output-side enforcement check, and a legal source set that needed no national law.
