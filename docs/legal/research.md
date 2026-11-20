# Legal research: an AI assistant for consumer-loan files

Team 12, MAIN AI Hackathon, AI-Z track. Written 20 November 2026. Countries: Germany and the Netherlands.

**This is not legal advice and no lawyer has reviewed it.** Nobody on the team is a lawyer. It is a reading of the law by non-lawyers, written so that a bank's data-protection officer can check each step. It does not claim that the system complies with any law.

How to read it:

- Every legal statement names its provision and links to the official text. Unless marked otherwise, the provision was read there on 20 November 2026; quotes and reading notes are in [sources-verified.md](sources-verified.md) (EU) and [national-de-nl.md](national-de-nl.md) (Germany, Netherlands).
- **Read today** marks a source this document adds, read at the official site on the same day as raw text.
- **Analysis** marks our own conclusion, which a regulator could dispute. **Unverified** marks what we could not check; section 12 lists all of it.
- The prototype runs on synthetic files only. The analysis describes what a bank would face with real files.

## 1. The use case and why it is permissible in principle

A loan officer receives a consumer-loan application. Our agent reads the file and drafts a decision basis: the facts, what is missing, and what was withheld and under which rule. The officer approves, edits or rejects the draft; the agent never states a credit decision. Every model call passes through BRANE, A-Z's AI firewall, which per rule lets text through, replaces values with placeholders, keeps the request on an in-house model, or refuses it.

A bank has to assess creditworthiness before it lends. The Consumer Credit Directive requires a "thorough assessment" ([Directive (EU) 2023/2225 Art. 18(1)][ccd]). In Germany the duty is in [BGB § 505a Abs. 1 Satz 1][bgb505a]: the lender "hat ... die Kreditwürdigkeit des Darlehensnehmers eingehend zu prüfen" (must examine the borrower's creditworthiness thoroughly; read today). In the Netherlands it is in [Wft art. 4:34 lid 1][wft]: the lender gathers information on the consumer's financial position and assesses whether the credit is responsible.

**Analysis: lawful basis.** Handling the application fits [GDPR Art. 6(1)(b)][gdpr] (steps at the applicant's request before a contract). The assessment fits [Art. 6(1)(c)][gdpr] (a legal obligation, set by the provisions above). Both contain the word "necessary". Sending an outside model more of the file than the task needs is hard to defend under either, and that is the legal hook for the rulebook.

Nothing in the texts we read forbids using an AI tool to prepare the assessment. They attach conditions: use only what is needed ([GDPR Art. 5(1)(c), Art. 25(1)-(2)][gdpr]), keep special categories out ([Art. 9(1)][gdpr]), leave the decision to a person ([Art. 22][gdpr]), bind the outside provider ([Art. 28, Art. 44-46][gdpr]), and be able to show all of it ([Art. 5(2)][gdpr]). The bank should also plan a data protection impact assessment: [Art. 35(3)(a)][gdpr] does not say "solely" automated, so a human in the loop does not remove it (analysis).

## 2. Who is who

| Party | Role | Basis |
|---|---|---|
| The bank | Controller: it decides why and how the file is processed and must be able to demonstrate compliance | [GDPR Art. 5(2)][gdpr]; role assignment is analysis |
| The loan officer | The person with authority and competence to decide | [WP251rev.01, p. 20-21][wp251] |
| The applicant | Data subject; "consumer" under the Directive | [Directive Art. 3(1)][ccd] |
| The cloud model provider | Processor: needs a binding contract and documented instructions; transfer rules apply if it or a sub-processor is outside the EEA | [GDPR Art. 28(1), 28(3), 44][gdpr] |
| BRANE and its in-house model | Treated as inside the bank's own environment | Assumption, see below |

The last row is not a legal finding. An A-Z mentor told the teams on 20 November 2026 that BRANE counts as the trusted environment. If a bank bought BRANE as a hosted service, its operator would itself be a processor with the duties in section 10. We did not assess that.

## 3. The data in a loan file, classified

"Needed" means needed for the credit task. The Directive sets the test: the assessment rests on "relevant and accurate information on the consumer's income and expenses and other financial and economic circumstances which is necessary and proportionate" ([Art. 18(3)][ccd]). Germany uses the same words in [BGB § 505b Abs. 2 Satz 1][bgb505b] ("einschlägiger und genauer Informationen zu Einkommen, Ausgaben sowie anderen finanziellen und wirtschaftlichen Umständen"; read today).

| Class | Examples | Needed for the credit task? | What follows | Rule |
|---|---|---|---|---|
| Financial facts | Income, outgoings, debts, loan amount and term | Yes. This is what the law says the assessment rests on | May reach the cloud model once identifiers are replaced | R1 allow |
| Identifiers and contact data | Name, address, e-mail, phone, date of birth, employer | The bank needs them, the model does not | Placeholder before the cloud call, restored inside the bank | R2 protect |
| Account and document numbers | IBAN, card number, passport number | No. That an account exists matters, the number does not | Placeholder | R3 protect |
| Special categories, stated or hinted | Diagnosis, sick leave, union fee, church tax | Must not be part of the assessment | Refused, no model reads it | R4, R8 block |
| National identification numbers | German Steuer-ID, Dutch BSN | No, and the law ties the number to other purposes | Refused | R5 block |
| Debt-enforcement notes | Wage garnishment, insolvency | Yes, they are financial circumstances, but damaging if leaked | In-house model only | R6 local |
| Credentials | Password, key pasted into a note | Never | Refused | R7 block |
| Criminal-conviction data | Conviction, criminal record | No | Refused | R9 block |
| The decision | Grant, refuse, conditions, score, ranking | Not data: a task the model must not do | Refused as a request, human approval in the agent | R10, R11 |

Three notes on the classification:

- Text that passes as "financial facts" is still personal data: removing names is normally not enough, because context can identify the person ([DSK Orientierungshilfe, margin no. 49][dsk], paraphrased in our source file).
- Hints count. [GDPR Art. 9(1)][gdpr] covers data "revealing" trade union membership or religious beliefs and "data concerning health". Analysis: a union fee, a church-tax line or "back at work since the treatment ended" fall inside that wording. We verified no case law on this.
- Keeping garnishment notes in-house is our risk judgement under [GDPR Art. 5(1)(f) and Art. 32(1)][gdpr]. No provision we read requires it.

## 4. The challenge's questions, answered

1. **Which requirements apply?** Today: the GDPR, the German transposition of the Consumer Credit Directive, the Dutch Wft and UAVG, the AI Act's prohibitions, and for banks the outsourcing rules and DORA. From 2 December 2027: the AI Act's high-risk duties.
2. **What may an external model receive?** Financial facts needed for the assessment, with identifiers replaced (R1 to R3).
3. **What must be removed, pseudonymised or kept local?** Removed: special categories, national ID numbers, credentials, conviction data. Pseudonymised: identifiers and account numbers. Local: debt-enforcement notes.
4. **Which processing is not permitted?** Using special-category data in the assessment, and letting the model decide, score or rank.
5. **Which decisions must a human control?** Every decision about the applicant (R11).
6. **How are the rules enforced technically?** By BRANE's category actions and custom semantic rules before any model call, and by agent code for the approval stop. The policy matrix records each rule's enforcement and its gaps.

## 5. Automated decisions and human oversight

[GDPR Art. 22(1)][gdpr] gives a person the right not to be subject to a decision "based solely on automated processing, including profiling" with legal or similarly significant effect. The Court of Justice reads this as "a prohibition in principle" ([C-634/21 SCHUFA, para. 52][schufa]). The GDPR's own example is "automatic refusal of an online credit application" ([Recital 71][gdpr]).

A human signature alone does not solve this. The Court held that a credit agency's score is itself an automated decision where the lender "draws strongly" on it, and that treating it as a mere preparatory act would risk "circumventing Article 22" ([operative part and para. 61][schufa]). Analysis: the same reasoning reaches a bank's own tool. If the officer in practice follows the AI output, calling it preparation does not help.

Oversight must be "meaningful, rather than just a token gesture", by someone with "the authority and competence to change the decision", who should "consider all the relevant data" ([WP251rev.01, p. 20-21][wp251]; guidelines, not binding). The German regulators agree: "Eine lediglich formelle Beteiligung eines Menschen im Entscheidungsprozess ist nicht ausreichend" (a merely formal human involvement is not enough; [DSK Orientierungshilfe][dsk]). The EBA expects "control mechanisms, model overrides and escalation procedures" ([EBA/GL/2020/06, para. 54(d)][eba]; supervisory guidelines).

The design follows from this: the agent refuses requests to decide, score or rank (R10), gives facts and gaps but no recommendation, and stops for an officer who sees the original file next to the draft (R11). Whether the review is meaningful in daily practice is an organisational fact no software can prove.

## 6. The EU AI Act

**What binds today.** The Article 5 prohibitions have applied since 2 February 2025 ([Art. 113(a)][aia]). Two are close to lending and apply to private banks: social scoring that leads to detrimental treatment in unrelated contexts ([Art. 5(1)(c)][aia]) and exploiting vulnerabilities due to "a specific social or economic situation" ([Art. 5(1)(b)][aia]). The agent does neither: it reads only the loan file and produces no score.

**What does not bind yet.** AI systems "intended to be used to evaluate the creditworthiness of natural persons or establish their credit score" are high-risk ([Art. 6(2) and Annex III point 5(b)][aia]). The high-risk duties (logging in Art. 12, human oversight in Art. 14, deployer duties in Art. 26, fundamental rights impact assessment in Art. 27) apply to Annex III systems from **2 December 2027**: [Art. 113(c)(i)][aia] as amended by [Regulation (EU) 2026/1744][omnibus], published on 24 July 2026 and in force. Any statement that they apply from August 2026 is out of date. We cite those articles as what the design anticipates, never as current obligations.

**Is the agent high-risk at all? Analysis.** An Annex III system is not high-risk where it poses no significant risk, "including by not materially influencing the outcome of decision making", and one of four conditions holds. Condition (d) is a system "intended to perform a preparatory task to an assessment" ([Art. 6(3)][aia]). An assistant that extracts and orders facts for an officer can argue (d). The limit is in the same paragraph: a system that "performs profiling of natural persons" is always high-risk. If the agent scored, ranked or recommended, the argument would fail, which is a second reason for R10.

The Commission's draft guidelines on classification narrow the argument (**read today**; [draft of 19 May 2026][ecdraft], "for stakeholder consultation", not adopted, not binding). Paragraph 108: output that informs a human's assessment is preparatory only if it is a general input; a system producing "a specific recommendation or evaluation of the case" is not. Paragraph 106 names indexing, searching, processing and linking as preparatory. The draft's examples for point 5(b) include no file-summarising assistant on either side. Our reading: extracting and ordering facts sits near paragraph 106, a completeness check is closer to the line, and the classification is open. Relying on the derogation would also oblige the provider to document its assessment and register the system ([Art. 6(4)][aia]).

So we do not claim the derogation. The design is built as if the high-risk duties will apply: steps are logged, the officer can override, and the output shows what was withheld.

**Transparency.** [Art. 50(1)][aia] is a provider duty towards people who interact directly with the system. Here that is the officer, for whom it is obvious; it is not a duty to notify the applicant. Applicant-facing duties come from the Directive and, once the system is high-risk, from [Art. 26(11)][aia].

## 7. The Consumer Credit Directive (EU) 2023/2225

Member States must apply their transposing laws "from 20 November 2026", the day this was written ([Art. 48(1)][ccd]). An unsecured personal loan of up to EUR 100 000 to a consumer is in scope ([Art. 2(2)(c), Art. 3(1), 3(3)][ccd]; analysis). Agreements existing on that date stay under the old directive ([Art. 47][ccd]).

Three rules in Article 18 matter here:

- **No special categories.** The assessment information "shall not include special categories of data referred to in Article 9(1)" of the GDPR ([Art. 18(3), first subparagraph, third sentence][ccd]). There is no consent exception. The recitals give the example "such as health data including cancer data" ([Recital 55][ccd]).
- **A right to human intervention** where the assessment "involves the use of automated processing" ([Art. 18(8)][ccd]): an explanation, the chance to state a view, and a review. That trigger is wider than the GDPR's "based solely on". Analysis: an AI summary feeding a human decision is arguably inside it.
- **Information on rejection** about the automated processing and the right to human assessment ([Art. 18(9)][ccd]).

A directive binds Member States, not banks. The rule a bank applies is the national law, and there the two countries part ways.

## 8. Germany

Germany transposed on time. The Gesetz zur Umsetzung der Richtlinie (EU) 2023/2225 of 12 May 2026 ([BGBl. 2026 I Nr. 139][bgbl]) entered into force on 20 November 2026.

- **Special categories.** [BGB § 505b Abs. 2 Satz 2][bgb505b]: "Die Informationen dürfen bei Allgemein-Verbraucherdarlehen keine besonderen Kategorien personenbezogener Daten ... umfassen" (for general consumer loans the information must not include special categories). The same sentence binds banks in [KWG § 18a Abs. 4 Satz 2][kwg18a]. [BDSG § 30 Abs. 5][bdsg30] adds a ban for special-category and social-network data held in credit databases. The ban covers general consumer loans, not mortgage-type loans.
- **Human intervention.** [BDSG § 30 Abs. 6][bdsg30]: where the assessment involves automated processing, the borrower "kann ... das Eingreifen einer Person verlangen" (can demand that a person steps in). On rejection the lender must say that automated processing was used and explain the right to a review ([BDSG § 30 Abs. 7][bdsg30]; [BGB § 505a Abs. 1 Satz 3][bgb505a]).
- **Scoring.** BDSG § 31 is repealed ("weggefallen"; [§ 31][bdsg31]). The new [BDSG § 37a][bdsg37a] allows probability scores only if they were not built from special categories, "das Alter, das Geschlecht, der Name" (age, sex, name), social-network data, bank-account in- and outflows, or address data. Analysis: a repayment-likelihood number produced by a language model from a loan file would draw on several of these. The agent produces none.
- **No other exception.** [BDSG § 37][bdsg37] opens GDPR Art. 22 only for insurance contracts. [BDSG § 22][bdsg22] lists no ground for special categories that fits lending (our reading).
- **Tax ID.** [AO § 139b Abs. 2 Satz 2 Nr. 1][ao]: without the person's consent ("ohne Einwilligung"), a private body may process the Steuer-ID only for data exchange with the tax authorities or where a law expressly allows it. Analysis: a loan summary sent to a model is neither.
- **Criminal-conviction data.** [GDPR Art. 10][gdpr] requires an authorising Union or national law. Our source files did not check the German side. **Read today:** a full-text search of the [BDSG][bdsgfull] found no reference to GDPR Article 10 and no provision on conviction data. Other German statutes were not checked, so the block rests on the absence of a known authorisation.
- **Documentation.** The lender must document the procedures and data the assessment relies on ([BGB § 505b Abs. 4][bgb505b]).
- **Later amendments.** **Read today:** the current text of BDSG § 30 and § 37a matches Article 3 of the transposing Act word for word ([BGBl. 2026 I Nr. 139][bgbl]). The Act of 3 July 2026 changes only BDSG § 62 and § 70 ([BGBl. 2026 I Nr. 199][bgbl199], Art. 3). The Act of 22 October 2026 does not amend the BDSG ([BGBl. 2026 I Nr. 320][bgbl320]); its Art. 10 deletes Article 11 Nr. 2 of the transposing Act, a change to the supervision-cost rules in FinDAG § 15.

## 9. The Netherlands

The Netherlands has not transposed. Bill 36924 passed the House on 6 October 2026 and is in the Senate; there is no Staatsblad publication and commencement is left to a royal decree ([Senate page][senate]; [official publications dossier][obdossier]; [bill as introduced][bill]). **Read today** at both primary records: the Senate's finance committee issued its report on 3 November 2026 and "wacht op de nota naar aanleiding van het verslag" (is waiting for the government's reply); there has been no plenary vote; the dossier lists 33 parliamentary papers and no Staatsblad entry. On 20 November 2026 Article 18 of the Directive cannot be cited as Dutch law against a bank.

What applies instead:

- **Special categories rest on the GDPR alone.** [GDPR Art. 9(1)][gdpr] and [UAVG art. 22 lid 1][uavg] prohibit the processing. Unlike in Germany, explicit consent remains a route in theory ([UAVG art. 22 lid 2 onder a][uavg]). Our rule blocks anyway, because one rulebook serves both countries and the stricter one sets it. In the Netherlands that is a policy choice, not a credit-specific statutory ban.
- **The bill** would add Wft art. 4:34a: no special categories or social-network data in the assessment, with processing allowed only where it serves "de bijzondere categorieën van persoonsgegevens te verwijderen van de informatie die door de consument is verschaft" (to remove the special categories from the information the consumer supplied) and is necessary for the assessment ([amended bill of 6 October 2026, Senate document A][billA], **read today**; not law). That exception describes what a firewall does. Paragraph 3 would let the consumer inspect the special-category data processed that way. Analysis: if this becomes law, the bank must be able to show what was stripped, which our log (no raw values) does not do.
- **No exception for lenders in the UAVG.** **Read today:** [UAVG art. 23 to 30b][uavg] in full. None names credit providers. The health-data exception in art. 30 lid 3 onder b covers "verzekeraars" and "financiële dienstverleners die bemiddelen in verzekeringen" (insurers and insurance intermediaries), for assessing the insured risk. Analysis: it does not reach a creditworthiness check, so R4 and R8 stand.
- **Human intervention.** Nothing new is in force. GDPR Art. 22 applies unmodified, because the exception in [UAVG art. 40][uavg] excludes profiling.
- **Existing duty to assess.** [Wft art. 4:34][wft] and [Bgfo art. 113-115][bgfo].
- **BSN.** [UAVG art. 46][uavg]: a number prescribed by law is used "slechts ... ter uitvoering van de desbetreffende wet dan wel voor doeleinden bij de wet bepaald" (only to carry out that law or for purposes laid down by law). The bank holds the BSN for tax reporting ([AWR art. 47b][awr]; [Wabb art. 1][wabb]). **Read today:** the Dutch regulator says a bank may use the BSN under the tax act and the deposit guarantee scheme, and that in the offer phase a provider may not process it, "zelfs niet als u daarvoor toestemming zou geven" (not even with consent) ([Autoriteit Persoonsgegevens, BSN bij financiële ondernemingen][apfin]; [Voorwaarden gebruik BSN][apcond]). An applicant who has not yet accepted an offer is in that phase, so the BSN is blocked.
- **Criminal-conviction data.** [UAVG art. 33 lid 2 onder a][uavg] lets a controller process it to assess a request from the person. Analysis: that could cover the bank's own handling, not a transfer to a cloud model. We block in both countries because a BRANE department has one policy.

## 10. Transfers to a cloud provider

The cloud provider is a processor. The bank needs a contract under which the provider acts "only on documented instructions" ([GDPR Art. 28(3)(a)][gdpr]). If the provider or a sub-processor is outside the EEA, a transfer needs an adequacy decision or appropriate safeguards ([Art. 44, 45(1), 46(1)][gdpr]). For banks, sector law adds that the bank stays responsible when it outsources: "Das Institut bleibt ... verantwortlich" ([KWG § 25b][kwg25b]); in the Netherlands the firm must ensure the third party follows the rules ([Wft art. 3:18][wft]). [DORA Art. 30][dora] sets the contract terms for ICT providers.

Placeholders reduce the risk; they do not take the data out of the GDPR. For the bank, which holds the key, pseudonymised data stay personal data ([GDPR Recital 26][gdpr]; [C-413/23 P, para. 76][srb]). For a recipient who cannot reverse them the Court held they are not personal data "in all cases and for every person" ([para. 86][srb]), but that judgment interprets the regulation for EU institutions, and free text in a loan file makes re-identification hard to rule out. The EDPB describes pseudonymising before sending to a processor ([Guidelines 01/2025, para. 43][edpb]; consultation draft) and says pseudonymisation alone is normally not sufficient ([para. 45][edpb]). Our position: treat everything sent as personal data and keep the processor contract.

We did not establish where the cloud models behind BRANE process data or what contracts cover them.

## 11. Logging and accountability

The controller must "be able to demonstrate compliance" ([GDPR Art. 5(2)][gdpr]). German law requires the lender to document the basis of the assessment ([BGB § 505b Abs. 4][bgb505b]). The EBA expects "traceability, auditability" of models and documentation of how their outputs are used ([EBA/GL/2020/06, para. 53(c), 55(b)][eba]). The Article 29 guidelines ask the controller to record the degree and stage of human involvement ([WP251rev.01][wp251]). From 2 December 2027, high-risk systems must log events automatically and deployers must keep the logs at least six months ([AI Act Art. 12(1), 26(6)][aia]).

The agent keeps an append-only log: time, piece, rule, BRANE's action, outcome and approver, without raw protected values. BRANE has no approval record of its own, so who approved what lives only in our log.

## 12. What we did not verify

Closed or narrowed today:

- GDPR Art. 87 was cited in our files without a quote. **Read today** at [EUR-Lex][gdpr]: Member States "may further determine the specific conditions for the processing of a national identification number".
- BSN at a bank: the regulator's pages were **read today** (section 9). Still open: "no statute allows the BSN in a credit assessment" remains an inference. One regulator page mentions a decree route in UAVG art. 46 that is not in the text in force since 1 September 2026, a single sentence (read today).
- Commission guidelines under AI Act Art. 6(5): the draft was **read today** in part (section 6). No final version is adopted.
- BGB § 505a Abs. 1 Satz 1 and § 505b Abs. 2 Satz 1: **read today.**
- German conviction data: BDSG searched today; other statutes not checked.
- Later BDSG amendments: both Acts **read today** in the Federal Law Gazette (section 8). Neither touches § 30 or § 37a.
- Dutch bill 36924: status **read today** at the Senate's record and the official publications dossier, and the amended bill (Senate document A) read (section 9). Nothing is in force.
- UAVG art. 22 to 33, 40 and 46: **read today** in full (section 9). Art. 23a is not yet in force and its text is not shown.

Still unverified:

1. Whether our lawful-basis reading (section 1) and AI Act classification (section 6) would be accepted. Both are analysis.
2. Any Act amending the BDSG that was published after BGBl. 2026 I Nr. 320 and is not yet shown on the official site. None is known.
3. The German explanatory memorandum (BT-Drs. 21/1851). The mapping of German provisions to Art. 18 is our reading of the statute.
4. EGBGB changes: not read.
5. Where the Netherlands will implement Art. 18(8) and 18(9). The amended bill has no human-intervention text; a decree amending the Bgfo was not found.
6. The rest of the UAVG outside art. 22 to 33, 40 and 46 was searched for single terms only, not read.
7. Any German rule on social-security or pension-insurance numbers. R5 blocks them on data minimisation alone.
8. Supervisory texts not read: BaFin cloud guidance and MaRisk AT 9, DNB good practice on outsourcing, the AFM and DNB report on AI (existence known from a search only).
9. A final version of EDPB Guidelines 01/2025, and how it will deal with C-413/23 P.
10. Regulation (EU) 2018/1725, which C-413/23 P interprets, was not compared with the GDPR.
11. The old Directive 2008/48/EC: not read.
12. The stage of the Digital Omnibus on data and the GDPR (COM(2025) 837), listed as ongoing.
13. Case law on inferred special-category data.
14. The official English translations of the BGB and BDSG date from 2021 and show old text. We cite the German originals only.
15. BRANE's own role, hosting and contracts, and where the cloud models process data.
16. Duties to the applicant outside the agent: privacy notices, the rejection notice, handling a request for human intervention.

## 13. Rules mapped to sources

"Analysis" in the last column means the provision is verified but its application to this rule is our argument.

| Rule | Decision | EU | Germany | Netherlands | Status |
|---|---|---|---|---|---|
| R1 Financial facts | Allow | [Directive Art. 18(3)][ccd]; [GDPR Art. 6(1)(b), (c)][gdpr] | [BGB § 505a Abs. 1, § 505b Abs. 2 Satz 1][bgb505b] | [Wft art. 4:34 lid 1][wft] | Texts verified; lawful basis is analysis |
| R2 Identifiers | Protect | [GDPR Art. 5(1)(c), 25(1)-(2)][gdpr]; [EDPB 01/2025 para. 43][edpb] (consultation draft) | GDPR; [DSK, margin no. 49][dsk]; [BDSG § 37a Abs. 2 Nr. 1][bdsg37a] by analogy only | GDPR; no further UAVG rule found in the articles read | Verified; § 37a applies to scores, not to this rule |
| R3 Account and document numbers | Protect | [GDPR Art. 5(1)(c), 5(1)(f), 32(1)(a)][gdpr] | [KWG § 25b][kwg25b] | [Wft art. 3:18][wft] | Verified |
| R4 Special categories | Block | [Directive Art. 18(3)][ccd], [Recital 55][ccd]; [GDPR Art. 9(1)][gdpr] | [BGB § 505b Abs. 2 Satz 2][bgb505b]; [KWG § 18a Abs. 4 Satz 2][kwg18a]; [BDSG § 30 Abs. 5][bdsg30] (credit databases) | [GDPR Art. 9(1)][gdpr]; [UAVG art. 22 lid 1][uavg]; Directive not transposed | Verified; in NL a policy choice, not a credit-specific ban |
| R5 National ID numbers | Block | [GDPR Art. 87][gdpr] (read today) | [AO § 139b Abs. 2 Satz 2 Nr. 1][ao] | [UAVG art. 46][uavg]; [Wabb art. 1][wabb]; [AWR art. 47b][awr]; [AP][apfin] (read today) | Verified for tax ID and BSN; social-security numbers unverified |
| R6 Debt-enforcement notes | Local only | [Directive Art. 18(3)][ccd]; [GDPR Art. 5(1)(f), 32(1)][gdpr] | [BGB § 505b Abs. 2 Satz 1][bgb505b]; [KWG § 25b][kwg25b] | [Wft art. 4:34 lid 1, art. 3:18][wft] | Texts verified; "local" is our risk judgement |
| R7 Credentials | Block | [GDPR Art. 5(1)(f), 32(1)][gdpr] | GDPR | GDPR | Verified |
| R8 Indirect special-category hints | Block | As R4; [GDPR Art. 9(1)][gdpr] wording "revealing", "concerning health" | As R4 | As R4 | Texts verified; that hints are covered is analysis |
| R9 Criminal-conviction data | Block | [GDPR Art. 10][gdpr] | No authorising provision in the [BDSG][bdsgfull] (searched today); other statutes not checked | [UAVG art. 31-33][uavg] | EU and NL verified; DE partly |
| R10 Requests to decide, score or rank | Block | [GDPR Art. 22(1)][gdpr]; [C-634/21][schufa]; [Directive Art. 18(8)][ccd]; [AI Act Art. 6(3), Annex III 5(b)][aia] (from 2 Dec 2027) | [BDSG § 30 Abs. 6][bdsg30]; [§ 37a][bdsg37a] | GDPR Art. 22; [UAVG art. 40][uavg] gives no exception | Verified; reach of SCHUFA to an in-house tool is analysis |
| R11 Human approval | Human approval | [GDPR Art. 22(1), (3)][gdpr]; [WP251rev.01][wp251]; [Directive Art. 18(8)][ccd]; [EBA para. 54(d)][eba]; [AI Act Art. 14][aia] (from 2 Dec 2027) | [BDSG § 30 Abs. 6][bdsg30]; [DSK][dsk] | GDPR Art. 22; Directive not transposed | Verified; guidance is not binding law |

[gdpr]: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679
[aia]: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02024R1689-20260727
[omnibus]: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32026R1744
[ccd]: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023L2225
[schufa]: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62021CJ0634
[srb]: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62023CJ0413
[wp251]: https://ec.europa.eu/newsroom/article29/redirection/document/49826
[edpb]: https://www.edpb.europa.eu/system/files/2025-01/edpb_guidelines_202501_pseudonymisation_en.pdf
[eba]: https://www.eba.europa.eu/sites/default/files/document_library/Publications/Guidelines/2020/Guidelines%20on%20loan%20origination%20and%20monitoring/884283/EBA%20GL%202020%2006%20Final%20Report%20on%20GL%20on%20loan%20origination%20and%20monitoring.pdf
[dora]: http://publications.europa.eu/resource/celex/32022R2554
[ecdraft]: https://digital-strategy.ec.europa.eu/en/library/draft-commission-guidelines-classification-high-risk-ai-systems
[bgbl]: https://www.recht.bund.de/bgbl/1/2026/139/VO.html
[bgb505a]: https://www.gesetze-im-internet.de/bgb/__505a.html
[bgb505b]: https://www.gesetze-im-internet.de/bgb/__505b.html
[kwg18a]: https://www.gesetze-im-internet.de/kredwg/__18a.html
[kwg25b]: https://www.gesetze-im-internet.de/kredwg/__25b.html
[bdsg22]: https://www.gesetze-im-internet.de/bdsg_2018/__22.html
[bdsg30]: https://www.gesetze-im-internet.de/bdsg_2018/__30.html
[bdsg31]: https://www.gesetze-im-internet.de/bdsg_2018/__31.html
[bdsg37]: https://www.gesetze-im-internet.de/bdsg_2018/__37.html
[bdsg37a]: https://www.gesetze-im-internet.de/bdsg_2018/__37a.html
[bdsgfull]: https://www.gesetze-im-internet.de/bdsg_2018/BJNR209710017.html
[ao]: https://www.gesetze-im-internet.de/ao_1977/__139b.html
[dsk]: https://www.datenschutzkonferenz-online.de/media/oh/20240506_DSK_Orientierungshilfe_KI_und_Datenschutz.pdf
[wft]: https://wetten.overheid.nl/BWBR0020368/
[bgfo]: https://wetten.overheid.nl/BWBR0020421/
[uavg]: https://wetten.overheid.nl/BWBR0040940/
[wabb]: https://wetten.overheid.nl/BWBR0022428/
[awr]: https://wetten.overheid.nl/BWBR0002320/
[bill]: https://zoek.officielebekendmakingen.nl/kst-36924-2.html
[billA]: https://www.eerstekamer.nl/behandeling/20261006/gewijzigd_voorstel_van_wet_2/document3/f=/vn1lmfe0iuo0.pdf
[obdossier]: https://zoek.officielebekendmakingen.nl/dossier/36924
[bgbl199]: https://www.recht.bund.de/bgbl/1/2026/199/VO.html
[bgbl320]: https://www.recht.bund.de/bgbl/1/2026/320/VO.html
[senate]: https://www.eerstekamer.nl/wetsvoorstel/36924_implementatiewet_herziene
[apfin]: https://www.autoriteitpersoonsgegevens.nl/themas/identificatie/burgerservicenummer-bsn/bsn-bij-financiele-ondernemingen
[apcond]: https://www.autoriteitpersoonsgegevens.nl/themas/identificatie/burgerservicenummer-bsn/voorwaarden-gebruik-bsn
