# Legal sources, verified at source

Checked on 20 November 2026. Every quote below was copied from the page named in its "Read at" line on that date, not recalled from memory.

How the texts were read:

- EU legislation and CJEU judgments: EUR-Lex (official), opened in a real browser, because EUR-Lex refuses plain automated fetches. No fallback site (gdpr-info.eu, artificialintelligenceact.eu) was needed.
- GDPR and CCD2 article quotes were read in the Official Journal version and then string-matched against the current EUR-Lex consolidated version. All matched. Recitals exist only in the OJ version.
- AI Act quotes come from the consolidated version dated 27.07.2026, because the Act was amended in July 2026 (see item 11). Consolidated texts are documentation tools with no legal effect; the authentic texts are the two OJ acts, which were also read.
- EDPB, Article 29 Working Party and EBA documents: the PDFs from edpb.europa.eu, ec.europa.eu and eba.europa.eu, converted to text locally.

Status key: VERIFIED means the text was read at an official source on the date above. "Analysis" marks a conclusion drawn from the text, which is an argument and not a quotation.

Canonical citation links:

| Act | CELEX | ELI |
|---|---|---|
| GDPR, Regulation (EU) 2016/679 | 32016R0679 | http://data.europa.eu/eli/reg/2016/679/oj |
| AI Act, Regulation (EU) 2024/1689 | 32024R1689 | http://data.europa.eu/eli/reg/2024/1689/oj |
| Digital Omnibus on AI, Regulation (EU) 2026/1744 | 32026R1744 | http://data.europa.eu/eli/reg/2026/1744/oj (ELI formed from the standard pattern, not copied from the page) |
| CCD2, Directive (EU) 2023/2225 | 32023L2225 | http://data.europa.eu/eli/dir/2023/2225/oj |

---

## Corrections

Things in the brief that turned out wrong or imprecise.

1. **The Digital Omnibus on AI is adopted law, not a proposal (item 11).** Regulation (EU) 2026/1744 of 8 July 2026 was published in the OJ on 24.7.2026 and amends the AI Act. The high-risk obligations for Annex III systems, which include credit scoring, now apply from **2 December 2027**, not 2 August 2026. Any statement that the high-risk regime "applies from 2 August 2026" is out of date.
2. **Several AI Act articles in the brief were amended by that regulation (items 8 and 10).** Article 10 is changed (paragraph 5 deleted and relocated to a new Article 4a; paragraphs 1 and 6 replaced). Article 50(7), Article 27(4)-(5), Article 4 and Article 6 (new paragraphs 1a-1c) are changed. Article 5(1) has two new points, (ba) and (bb). Articles 12, 13, 14 and 26 and Annex III point 5(b) are unchanged.
3. **"Pseudonymised data remains personal data" is too absolute (items 1 and 17).** It is correct for the bank, which holds the re-identification key. But the CJEU held in C-413/23 P (4 September 2025) that pseudonymised data is not personal data "in all cases and for every person": for a recipient who cannot reverse it, it may not be. The EDPB guidelines that state the absolute position are a consultation draft that predates that judgment.
4. **EDPB Guidelines 01/2025 are not final (item 17).** The only version on the EDPB site is v1, "Adopted - version for public consultation". Cite it as a consultation draft.
5. **CCD2 has no credit amount "range" (item 14).** There is no minimum amount. There is only a ceiling: agreements for more than EUR 100 000 are out of scope, with one exception for unsecured home-renovation loans.
6. **The CCD2 dates are right, and the application date is today (item 13).** Article 48(1): adopt and publish by 20 November 2025, apply from 20 November 2026. Two precisions: the Directive binds Member States, so the rule a bank actually applies is the national transposing law; and credit agreements already existing on 20 November 2026 stay under the old directive.
7. **CCD2 Article 18 paragraph numbers (item 12).** The special-categories ban is the third sentence of Article 18(3). The human-intervention right is Article 18(8). The belief was correct. Precision: the right is triggered when the assessment "involves the use of automated processing", which is wider than the GDPR Article 22 test of "based solely on" automated processing.
8. **SCHUFA is narrower than "a credit score is an automated decision" (item 15).** The Court held that producing the score is itself an Article 22(1) decision where the third party that receives it "draws strongly" on it.
9. **AI Act Article 5(1)(g) does not cover every "sensitive attribute" (item 8).** Its list is closed: race, political opinions, trade union membership, religious or philosophical beliefs, sex life or sexual orientation. Health is not on it.
10. **The EBA guidelines do not use the phrase "human oversight" (item 18).** The nearest text is paragraph 54(d): control mechanisms, model overrides and escalation procedures, including expert judgement.
11. **Health data for a credit assessment (item 4).** Under the GDPR alone, explicit consent (Article 9(2)(a)) is a theoretical route. CCD2 Article 18(3) closes it for in-scope consumer credit: the assessment information "shall not include" special categories, with no consent exception.

## Could not verify

1. **National transposition of CCD2.** Not checked in this pass, which covered EU sources only. Germany and the Netherlands were checked afterwards in [national-de-nl.md](national-de-nl.md); every other Member State is still open.
2. **A final version of EDPB Guidelines 01/2025.** None is published on the EDPB page as of the check date. Whether one is pending, or how it will deal with C-413/23 P, is unknown.
3. **Commission guidelines under AI Act Article 6(5)** on what is and is not high-risk (due "no later than 2 February 2026"). Not checked whether they were published or what they say about document-summarising assistants.
4. **Comparison with the old Consumer Credit Directive 2008/48/EC** (its thresholds). Not read at source. Only CCD2's own text was verified.
5. **Regulation (EU) 2018/1725 definitions.** C-413/23 P interprets that regulation (the GDPR's counterpart for EU institutions), not the GDPR itself. The two definitions of "personal data" and "pseudonymisation" were not compared side by side here.
6. **"Which lawful basis fits" (item 3) and "is the assistant high-risk" (item 9)** are legal analysis. The provisions are verified; the conclusions are arguments a jury or regulator could dispute.
7. **Status of the separate Digital Omnibus on data and the GDPR**, COM(2025) 837: EUR-Lex lists the procedure 2025/0360(COD) as "Ongoing". The current negotiating stage beyond that was not established.

---

## GDPR, Regulation (EU) 2016/679

Read at (OJ text): https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679
Cross-checked against (consolidated): https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02016R0679-20160504

EUR-Lex shows the GDPR as "In force", modified only by corrigenda. Two amendments are listed as proposed and not adopted: COM(2025) 501 and COM(2025) 837.

### 1. Personal data, pseudonymisation, Recital 26

**(a) Reference.** Article 4, point (1); Article 4, point (5); Recital 26, second sentence.

**(b) Quotes.**

- Art. 4(1): "'personal data' means any information relating to an identified or identifiable natural person ('data subject')".
- Art. 4(5): "'pseudonymisation' means the processing of personal data in such a manner that the personal data can no longer be attributed to a specific data subject without the use of additional information, provided that such additional information is kept separately and is subject to technical and organisational measures".
- Recital 26: "Personal data which have undergone pseudonymisation, which could be attributed to a natural person by the use of additional information should be considered to be information on an identifiable natural person."

**(c) URL.** As above.

**(d) Status.** VERIFIED.

**(e) Precision.** Recital 26 is conditional: it covers pseudonymised data "which could be attributed" to a person using additional information. The same recital sets the test: "account should be taken of all the means reasonably likely to be used". Read with C-413/23 P (item 17), the accurate statement is: pseudonymised data stays personal data for anyone who has, or can reasonably get, the means to re-identify. That always includes the bank.

### 2. Principles

**(a) Reference.** Article 5(1)(a), 5(1)(c), 5(1)(f), 5(2).

**(b) Quotes.**

- 5(1)(a): "processed lawfully, fairly and in a transparent manner in relation to the data subject ('lawfulness, fairness and transparency')".
- 5(1)(c): "adequate, relevant and limited to what is necessary in relation to the purposes for which they are processed ('data minimisation')".
- 5(1)(f): "processed in a manner that ensures appropriate security of the personal data, including protection against unauthorised or unlawful processing and against accidental loss, destruction or damage, using appropriate technical or organisational measures ('integrity and confidentiality')".
- 5(2): "The controller shall be responsible for, and be able to demonstrate compliance with, paragraph 1 ('accountability')."

**(c) URL.** As above.

**(d) Status.** VERIFIED.

**(e) Precision.** None. Note that 5(1)(a) bundles three principles; "fairness" is one word in it.

### 3. Lawful bases

**(a) Reference.** Article 6(1), points (b), (c), (f).

**(b) Quotes.**

- 6(1)(b): "processing is necessary for the performance of a contract to which the data subject is party or in order to take steps at the request of the data subject prior to entering into a contract".
- 6(1)(c): "processing is necessary for compliance with a legal obligation to which the controller is subject".
- 6(1)(f): "processing is necessary for the purposes of the legitimate interests pursued by the controller or by a third party, except where such interests are overridden by the interests or fundamental rights and freedoms of the data subject".

**(c) URL.** As above.

**(d) Status.** VERIFIED (text). The fit below is analysis.

**(e) Analysis: which fits a loan application.**

- 6(1)(b) fits handling the application itself: the applicant asked for a loan, so these are "steps at the request of the data subject prior to entering into a contract".
- 6(1)(c) fits the creditworthiness assessment, because the law requires it: CCD2 Article 18(1) obliges Member States to require a "thorough assessment" before the agreement is concluded. The legal obligation on the bank sits in the national transposing law.
- 6(1)(f) is the residual basis for things the bank chooses to do, such as fraud prevention or model monitoring. It needs a documented balancing test.
- All three share the word "necessary". Sending more of the file to an external model than the task needs is hard to defend under any of them, which is the legal hook for a route-or-block policy.

### 4. Special categories

**(a) Reference.** Article 9(1); Article 9(2), points (a) to (j).

**(b) Quotes.**

- 9(1): "Processing of personal data revealing racial or ethnic origin, political opinions, religious or philosophical beliefs, or trade union membership, and the processing of genetic data, biometric data for the purpose of uniquely identifying a natural person, data concerning health or data concerning a natural person's sex life or sexual orientation shall be prohibited."
- 9(2)(a): "the data subject has given explicit consent to the processing of those personal data for one or more specified purposes, except where Union or Member State law provide that the prohibition referred to in paragraph 1 may not be lifted by the data subject".

The ten exceptions in Article 9(2), in short:

| Point | Exception |
|---|---|
| (a) | explicit consent, unless Union or national law bars it |
| (b) | employment, social security and social protection law |
| (c) | vital interests, data subject incapable of consenting |
| (d) | not-for-profit bodies with a political, philosophical, religious or trade union aim, for their members |
| (e) | data manifestly made public by the data subject |
| (f) | establishment, exercise or defence of legal claims |
| (g) | substantial public interest, on the basis of Union or Member State law |
| (h) | preventive or occupational medicine, health or social care |
| (i) | public interest in the area of public health |
| (j) | archiving, scientific or historical research, statistics |

**(c) URL.** As above.

**(d) Status.** VERIFIED (text). The answer below is analysis.

**(e) Analysis: can a bank process an applicant's health data for a credit assessment?** In practice, no.

- (b), (c), (d), (h), (i) and (j) are about other activities entirely. (e) would need the applicant to have made the data manifestly public. (f) covers litigation, not assessing an application.
- (g) needs a specific Union or national law. None was identified for credit assessment.
- (a), explicit consent, is the only candidate under the GDPR, and consent tied to getting a loan is unlikely to be freely given. More decisively, CCD2 Article 18(3) says the assessment information "shall not include special categories of data referred to in Article 9(1)" and has no consent exception (item 12). CCD2 Recital 55 names the example: "such as health data including cancer data".
- Article 22(4) GDPR adds that automated decisions may not be based on special categories unless 9(2)(a) or (g) applies.
- Article 9(1) prohibits "processing", and transmitting to a model provider is processing. Blocking health data before it leaves is the policy the text supports.

### 5. Criminal convictions and offences

**(a) Reference.** Article 10.

**(b) Quote.** "Processing of personal data relating to criminal convictions and offences or related security measures based on Article 6(1) shall be carried out only under the control of official authority or when the processing is authorised by Union or Member State law providing for appropriate safeguards for the rights and freedoms of data subjects."

**(c) URL.** As above.

**(d) Status.** VERIFIED.

**(e) Precision.** This is not one of the Article 9 "special categories"; it is a separate regime. A private bank needs a Union or national law authorising the processing. Without one identified, treat this data like special-category data and block it.

### 6. Automated individual decision-making

**(a) Reference.** Article 22(1), (2), (3), (4). Recital 71 for the credit example.

**(b) Quotes.**

- 22(1): "The data subject shall have the right not to be subject to a decision based solely on automated processing, including profiling, which produces legal effects concerning him or her or similarly significantly affects him or her."
- 22(2): paragraph 1 does not apply if the decision "(a) is necessary for entering into, or performance of, a contract between the data subject and a data controller; (b) is authorised by Union or Member State law to which the controller is subject and which also lays down suitable measures to safeguard the data subject's rights and freedoms and legitimate interests; or (c) is based on the data subject's explicit consent."
- 22(3): in cases (a) and (c) the controller must safeguard "at least the right to obtain human intervention on the part of the controller, to express his or her point of view and to contest the decision".
- 22(4): "Decisions referred to in paragraph 2 shall not be based on special categories of personal data referred to in Article 9(1), unless point (a) or (g) of Article 9(2) applies and suitable measures to safeguard the data subject's rights and freedoms and legitimate interests are in place."
- Recital 71 gives as an example "automatic refusal of an online credit application or e-recruiting practices without any human intervention".

**(c) URL.** As above.

**(d) Status.** VERIFIED.

**(e) Precision.** Article 22(1) is worded as a right, but the CJEU reads it as "a prohibition in principle" (C-634/21, paragraph 52; item 15). A design that stops for human approval before any decision about a person only escapes Article 22 if the human review is meaningful (item 16).

### 7. Design, processors, security, DPIA, transfers

**(a) Reference.** Article 25(1) and (2); Article 28(1) and (3); Article 32(1); Article 35(1) and (3)(a); Article 44; Article 45(1); Article 46(1).

**(b) Quotes.**

- 25(1): the controller shall "implement appropriate technical and organisational measures, such as pseudonymisation, which are designed to implement data-protection principles, such as data minimisation, in an effective manner".
- 25(2): measures must ensure that "by default, only personal data which are necessary for each specific purpose of the processing are processed".
- 28(1): "the controller shall use only processors providing sufficient guarantees to implement appropriate technical and organisational measures in such a manner that processing will meet the requirements of this Regulation".
- 28(3): "Processing by a processor shall be governed by a contract or other legal act under Union or Member State law, that is binding on the processor with regard to the controller". Under 28(3)(a) the processor "processes the personal data only on documented instructions from the controller, including with regard to transfers of personal data to a third country or an international organisation".
- 32(1): measures to ensure "a level of security appropriate to the risk", including "(a) the pseudonymisation and encryption of personal data".
- 35(3)(a): a DPIA is required for "a systematic and extensive evaluation of personal aspects relating to natural persons which is based on automated processing, including profiling, and on which decisions are based that produce legal effects concerning the natural person or similarly significantly affect the natural person".
- 44: a transfer to a third country "shall take place only if, subject to the other provisions of this Regulation, the conditions laid down in this Chapter are complied with by the controller and processor".
- 45(1): a transfer "may take place where the Commission has decided that the third country, a territory or one or more specified sectors within that third country, or the international organisation in question ensures an adequate level of protection".
- 46(1): absent an adequacy decision, transfer is allowed "only if the controller or processor has provided appropriate safeguards, and on condition that enforceable data subject rights and effective legal remedies for data subjects are available".

**(c) URL.** As above.

**(d) Status.** VERIFIED.

**(e) Precision.** The description of Articles 44 to 46 is correct: Article 44 is the principle, Article 45 the adequacy route, Article 46 the safeguards route (the list in 46(2) includes binding corporate rules and standard data protection clauses). Article 35(3)(a) does not require the processing to be "solely" automated, so a human-in-the-loop design does not remove the DPIA trigger. An external cloud model provider that receives personal data is a processor: Article 28(3) requires a contract, and Chapter V applies if the provider or its sub-processors are outside the EEA.

---

## EU AI Act, Regulation (EU) 2024/1689, as amended by Regulation (EU) 2026/1744

Read at (consolidated, 27.07.2026): https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02024R1689-20260727
Original OJ text: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32024R1689
Amending act, OJ text: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32026R1744

Provisions marked "M1" in the consolidated text were inserted or replaced by Regulation (EU) 2026/1744.

### 8. Prohibited practices

**(a) Reference.** Article 5(1), first subparagraph: point (b) exploiting vulnerabilities; point (c) social scoring; point (g) biometric categorisation.

**(b) Quotes.**

- 5(1)(b): an AI system that "exploits any of the vulnerabilities of a natural person or a specific group of persons due to their age, disability or a specific social or economic situation, with the objective, or the effect, of materially distorting the behaviour of that person".
- 5(1)(c): AI systems "for the evaluation or classification of natural persons or groups of persons over a certain period of time based on their social behaviour or known, inferred or predicted personal or personality characteristics, with the social score leading to" detrimental treatment "in social contexts that are unrelated to the contexts in which the data was originally generated or collected" (i) or treatment "that is unjustified or disproportionate to their social behaviour or its gravity" (ii).
- 5(1)(g): "biometric categorisation systems that categorise individually natural persons based on their biometric data to deduce or infer their race, political opinions, trade union membership, religious or philosophical beliefs, sex life or sexual orientation".

**(c) URL.** Consolidated text, as above.

**(d) Status.** VERIFIED.

**(e) Precision.**

- The three letters are (b), (c), (g) and are unchanged by the 2026 amendment.
- New points (ba) and (bb) now sit between (b) and (c). They prohibit AI systems generating non-consensual intimate imagery and child sexual abuse material, and apply from 2 December 2026. They are not relevant to a loan assistant, but a full list of Article 5(1) points must now include them.
- (g) covers a closed list of attributes inferred from biometric data. Health is not listed.
- (c) is not limited to public authorities. It applies to a bank. Using an applicant's social behaviour or inferred personality traits to their detriment, from an unrelated context, is the pattern it prohibits.
- (b) names "a specific social or economic situation", which is directly relevant to lending to people in financial difficulty.

### 9. Credit scoring as high-risk

**(a) Reference.** Article 6(2); Annex III, point 5(b). Also Article 6(3) and 6(4).

**(b) Quotes.**

- 6(2): "In addition to the high-risk AI systems referred to in paragraph 1, AI systems referred to in Annex III shall be considered to be high-risk."
- Annex III, 5(b): "AI systems intended to be used to evaluate the creditworthiness of natural persons or establish their credit score, with the exception of AI systems used for the purpose of detecting financial fraud".
- 6(3), last subparagraph: "Notwithstanding the first subparagraph, an AI system referred to in Annex III shall always be considered to be high-risk where the AI system performs profiling of natural persons."

**(c) URL.** Consolidated text, as above.

**(d) Status.** VERIFIED. Annex III point 5(b) and Article 6(2) to (4) are unchanged by the 2026 amendment.

**(e) Precision and analysis.**

- The description is correct, including the fraud exception.
- Point 5 of Annex III is headed "Access to and enjoyment of essential private services and essential public services and benefits".
- The brief omits the Article 6(3) derogation, which matters for this product. An Annex III system is not high-risk where it "does not pose a significant risk of harm", "including by not materially influencing the outcome of decision making", and one of four conditions holds. Condition (d) is that the system "is intended to perform a preparatory task to an assessment relevant for the purposes of the use cases listed in Annex III".
- Analysis: an assistant that only summarises a file for a human officer can argue condition (d). The argument fails if the assistant scores, ranks or recommends, because that is profiling and the last subparagraph of 6(3) then applies.
- Relying on the derogation has a cost under 6(4): the provider "shall document its assessment before that system is placed on the market or put into service" and is subject to registration under Article 49(2).

### 10. Requirements and deployer obligations

**(a) Reference.** Article 10; Article 12(1); Article 13(1); Article 14(1) and (4); Article 26(2), (6), (11); Article 50(1). Also Article 27(1).

**(b) Quotes.**

- 10(1) (M1): high-risk systems using trained models "shall be developed on the basis of training, validation and testing data sets that meet the quality criteria referred to in paragraphs 2, 3 and 4 of this Article and in Article 4a(1) whenever such data sets are used".
- 10(2)(f): data governance must include "examination in view of possible biases that are likely to affect the health and safety of persons, have a negative impact on fundamental rights or lead to discrimination prohibited under Union law".
- 12(1): "High-risk AI systems shall technically allow for the automatic recording of events (logs) over the lifetime of the system."
- 13(1): high-risk systems must be "sufficiently transparent to enable deployers to interpret a system's output and use it appropriately".
- 14(1): high-risk systems must be designed so "that they can be effectively overseen by natural persons during the period in which they are in use".
- 14(4)(b): overseers must be enabled "to remain aware of the possible tendency of automatically relying or over-relying on the output produced by a high-risk AI system (automation bias)".
- 14(4)(d): and "to decide, in any particular situation, not to use the high-risk AI system or to otherwise disregard, override or reverse the output of the high-risk AI system".
- 26(2): "Deployers shall assign human oversight to natural persons who have the necessary competence, training and authority, as well as the necessary support."
- 26(6): deployers "shall keep the logs automatically generated by that high-risk AI system to the extent such logs are under their control, for a period appropriate to the intended purpose of the high-risk AI system, of at least six months, unless provided otherwise in applicable Union or national law".
- 26(11): "deployers of high-risk AI systems referred to in Annex III that make decisions or assist in making decisions related to natural persons shall inform the natural persons that they are subject to the use of the high-risk AI system."
- 50(1): "Providers shall ensure that AI systems intended to interact directly with natural persons are designed and developed in such a way that the natural persons concerned are informed that they are interacting with an AI system, unless this is obvious".

**(c) URL.** Consolidated text, as above.

**(d) Status.** VERIFIED.

**(e) Precision.**

- Article 10 was amended in 2026. Paragraph 5 (processing special categories for bias detection) was deleted and moved, in expanded form, to a new Article 4a. A citation to "Article 10(5)" is now a dead reference. Article 4a(1)(b) requires such data to be subject to "state-of-the-art security and privacy-preserving measures, including pseudonymisation".
- Articles 12, 13, 14 and 26 are unchanged.
- 26(6) has a second subparagraph for banks: financial institutions "shall maintain the logs as part of the documentation kept pursuant to the relevant Union financial service law". 26(5) has a parallel rule deeming the monitoring obligation fulfilled through financial-services governance rules.
- 26(11) covers systems that "assist in making decisions", so a human-in-the-loop design does not remove the duty to inform, if the system is high-risk.
- Article 50 is narrower than the brief suggests. 50(1) is a provider duty about people who interact directly with the system; here that is the loan officer, for whom it is obvious. It is not a duty to notify the applicant. The applicant-facing duties are 26(11) (if high-risk), GDPR Articles 13 and 14, and CCD2 Article 18(8) and (9).
- Article 50(7) was replaced in 2026 (codes of practice on marking generated content).
- Article 27(1), not in the brief, is directly on point: "deployers of high-risk AI systems referred to in points 5 (b) and (c) of Annex III, shall perform an assessment of the impact on fundamental rights". A bank deploying a high-risk credit system owes a fundamental rights impact assessment. Article 27(4), as replaced in 2026, lets it cross-refer to the GDPR DPIA.
- All of Articles 10, 12, 13, 14, 26 and 27 sit in Chapter III, Sections 2 and 3, and so do not apply to Annex III systems until 2 December 2027 (item 11).

### 11. Application dates

**(a) Reference.** Article 113 of Regulation (EU) 2024/1689, as amended by Article 1, point (40), of Regulation (EU) 2026/1744. Article 111(2) and (4) for transitional rules.

**(b) Quotes.** Article 113, current text:

- "It shall apply from 2 August 2026."
- (a): "Chapters I and II shall apply from 2 February 2025, with the exception of Article 5(1), first subparagraph, points (ba) and (bb), and Article 5(1a) and (1b) which shall apply from 2 December 2026".
- (b): "Chapter III Section 4, Chapter V, Chapter VII and Chapter XII and Article 78 shall apply from 2 August 2025, with the exception of Article 101".
- (c): "Chapter III, Sections 1, 2, and 3, with the exception of Article 6(5), shall apply from: (i) 2 December 2027 as regards AI systems classified as high-risk pursuant to Article 6(2) and Annex III; and (ii) 2 August 2028 as regards AI systems classified as high-risk pursuant to Article 6(1) and Annex I".

For comparison, point (c) in the original 2024 text read: "Article 6(1) and the corresponding obligations in this Regulation shall apply from 2 August 2027."

Regulation (EU) 2026/1744, Article 4: "This Regulation shall enter into force on the third day following that of its publication in the Official Journal of the European Union." It was published in OJ L, 2026/1744, on 24.7.2026.

**(c) URL.** Consolidated and OJ texts as above. EUR-Lex record showing "Current consolidated version: 27/07/2026": https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX:32024R1689

**(d) Status.** VERIFIED. The amendment is adopted, published and in force.

**(e) What applies when, as of 20 November 2026.**

| Obligation | Applies from | Applicable today? |
|---|---|---|
| Article 5 prohibitions (b), (c), (g) and Article 4 AI literacy | 2 February 2025 | Yes |
| New Article 5(1)(ba), (bb) | 2 December 2026 | No |
| General-purpose AI model obligations (Chapter V) | 2 August 2025 | Yes |
| Article 50 transparency | 2 August 2026 | Yes |
| High-risk regime for Annex III systems, including credit scoring (Articles 6 to 27) | 2 December 2027 | No |
| High-risk regime for Annex I product systems | 2 August 2028 | No |

- "Digital Omnibus" is two separate files. The Digital Omnibus on AI became Regulation (EU) 2026/1744 and is law (EUR-Lex lists the Commission proposal against the AI Act as COM(2025) 836). The Digital Omnibus on data, which would amend the GDPR (COM(2025) 837, procedure 2025/0360(COD)), is listed on EUR-Lex as "Ongoing". Nothing in it is in force. Procedure page: https://eur-lex.europa.eu/procedure/EN/2025_360
- Recital 40 of Regulation (EU) 2026/1744 gives the reason for the delay: "the delayed availability of standards, common specifications, and alternative guidance and the delayed establishment of national competent authorities".
- Article 111(2), as replaced, gives legacy relief: the Regulation applies to operators of high-risk systems placed on the market before the Chapter III application date "only if, as from that date, those systems are subject to significant changes in their designs".
- Article 111(4), new, gives providers of generative systems placed on the market before 2 August 2026 until 2 December 2026 to comply with Article 50(2).
- A further proposal, COM(2025) 1023, would amend AI Act Annex I in connection with medical devices. It is a proposal and is not relevant to credit.
- Consequence for the analysis: the honest framing is that the high-risk duties are not yet binding on a credit system, and the design anticipates them. The duties that bind today come from the GDPR, the CCD2 transposition and the AI Act's Article 5.

---

## Consumer Credit Directive, Directive (EU) 2023/2225 (CCD2)

Read at (OJ text): https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023L2225
Cross-checked against (consolidated): https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02023L2225-20231030

EUR-Lex shows CCD2 as "In force", modified only by corrigenda. No amending act and no change to its dates.

### 12. Creditworthiness assessment

**(a) Reference.** Article 18(3), first subparagraph, third sentence (special categories); Article 18(8) (human intervention); Article 18(9) (information on rejection). Also Article 18(1), 18(11) and Article 19(5).

**(b) Quotes.**

- 18(3): "That information shall not include special categories of data referred to in Article 9(1) of Regulation (EU) 2016/679." And: "Social networks shall not be considered as an external source for the purpose of this Directive."
- 18(8): "Where the creditworthiness assessment involves the use of automated processing of personal data, Member States shall ensure that the consumer has the right to request and obtain from the creditor human intervention, consisting of the right to:" (a) "request and obtain from the creditor a clear and comprehensible explanation of the assessment of creditworthiness, including on the logic and risks involved in the automated processing of personal data as well as its significance and effects on the decision"; (b) "express the consumer's own point of view to the creditor"; and (c) "request a review of the assessment of the creditworthiness and the decision on the granting of the credit by the creditor".
- 18(9): "Where applicable, the creditor shall be required to inform the consumer of the fact that the assessment of creditworthiness is based on automated processing of data and about the consumer's right to human assessment and the procedure for contesting the decision."
- 19(5): "Creditors and credit intermediaries shall not process special categories of data as referred to in Article 9(1) of Regulation (EU) 2016/679 and personal data processed from social networks that may be contained in databases referred to in paragraph 1 of this Article."

**(c) URL.** As above.

**(d) Status.** VERIFIED.

**(e) Precision.**

- The belief was correct on both points. The paragraph numbers are 18(3) and 18(8).
- The 18(8) trigger is "involves the use of automated processing". That is wider than GDPR Article 22(1), which needs a decision "based solely on" automated processing. An AI summary that feeds a human decision is arguably inside 18(8) even where Article 22 is not engaged.
- 18(8) ends with a duty to tell the consumer: "Member States shall ensure that the consumer is informed of the right as referred to in the first subparagraph."
- 18(3) is a positive rule too: the assessment must rest on "relevant and accurate information on the consumer's income and expenses and other financial and economic circumstances which is necessary and proportionate". That is a sector-specific data minimisation rule and supports a whitelist approach to classification.
- 18(11): "the assessment of creditworthiness shall not be based exclusively on the consumer's credit history."
- Recital 55 gives the example "such as health data including cancer data" and points to the EBA guidelines (item 18). Recital 56 links the human-intervention right to the AI Act's high-risk classification of credit scoring.
- These are obligations on Member States. The binding rule on a bank is the national transposition.

### 13. Transposition

**(a) Reference.** Article 48(1), first and second subparagraphs. Also Article 47 and Article 49.

**(b) Quotes.**

- 48(1): "Member States shall adopt and publish, by 20 November 2025, the laws, regulations and administrative provisions necessary to comply with this Directive." And: "They shall apply those measures from 20 November 2026."
- 47: "Directive 2008/48/EC is repealed with effect from 20 November 2026."

**(c) URL.** As above. The EUR-Lex record lists the same two dates: https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX:32023L2225

**(d) Status.** VERIFIED.

**(e) Precision.**

- Both dates are right and the article is 48, paragraph 1.
- 20 November 2026 is the date of this check. The new regime starts applying today.
- Under Article 2(2)(l) the Directive does not apply to "credit agreements existing on 20 November 2026", save for some provisions on open-end agreements. Under Article 47 the old directive "shall continue to apply to credit agreements existing on 20 November 2026 until their termination".
- National transposition was not checked (see "Could not verify").

### 14. Scope

**(a) Reference.** Article 2(1); Article 2(2), points (a), (b), (c); Article 2(3); Article 3, points (1) and (3).

**(b) Quotes.**

- 2(1): "This Directive applies to credit agreements."
- 2(2)(c): excluded are "credit agreements involving a total amount of credit of more than EUR 100 000".
- 3(3): "'credit agreement' means an agreement whereby a creditor grants or promises to grant to a consumer credit in the form of a deferred payment, loan or other similar financial accommodation".
- 3(1): "'consumer' means a natural person who acts for purposes which are outside his or her trade, business or profession".

**(c) URL.** As above.

**(d) Status.** VERIFIED.

**(e) Precision.**

- There is no lower threshold in Article 2. The scope is defined by exclusions, and the only amount-based one is the EUR 100 000 ceiling. "Range" is the wrong word.
- Article 2(3) brings back in agreements above EUR 100 000 that are unsecured and whose purpose is "the renovation of a residential immovable property".
- Mortgage-secured credit and credit to buy land or buildings are excluded by 2(2)(a) and (b).
- Analysis: an unsecured personal loan of up to EUR 100 000 to a natural person acting outside their trade is a "credit agreement" with a "consumer" and is in scope. None of the exclusions in 2(2) describes an ordinary personal loan.

---

## Case law and guidance

### 15. CJEU, C-634/21, SCHUFA Holding (Scoring)

**(a) Reference.** Judgment of the Court (First Chamber) of 7 December 2023, Case C-634/21, ECLI:EU:C:2023:957. Operative part; paragraphs 50, 52, 61 and 73.

**(b) Quote.** Operative part: Article 22(1) GDPR "must be interpreted as meaning that the automated establishment, by a credit information agency, of a probability value based on personal data relating to a person and concerning his or her ability to meet payment commitments in the future constitutes 'automated individual decision-making' within the meaning of that provision, where a third party, to which that probability value is transmitted, draws strongly on that probability value to establish, implement or terminate a contractual relationship with that person."

**(c) URL.** https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62021CJ0634 (read on EUR-Lex; curia.europa.eu was not used).

**(d) Status.** VERIFIED.

**(e) Precision.**

- The holding is conditional on the recipient drawing "strongly" on the score. Paragraph 50 describes a score that "plays a determining role in the granting of credit".
- Paragraph 52: Article 22(1) "lays down a prohibition in principle, the infringement of which does not need to be invoked individually".
- Paragraph 61 is the anti-circumvention reasoning: treating the score as a mere "preparatory act" would create "a risk of circumventing Article 22".
- Analysis: the same reasoning reaches a bank's own tooling. If an AI output is what the officer in practice follows, calling it preparatory does not take it outside Article 22. The human step must be real.

### 16. Article 29 Working Party, WP251rev.01

**(a) Reference.** Article 29 Data Protection Working Party, "Guidelines on Automated individual decision-making and Profiling for the purposes of Regulation 2016/679", 17/EN WP251rev.01, adopted 3 October 2017, as last revised and adopted 6 February 2018. Chapter IV, Section A, "Decision based solely on automated processing", pages 20 to 21. Endorsed by the EDPB at its first plenary (EDPB page dated 25 May 2018).

**(b) Quote.** "To qualify as human involvement, the controller must ensure that any oversight of the decision is meaningful, rather than just a token gesture. It should be carried out by someone who has the authority and competence to change the decision."

**(c) URL.** PDF: https://ec.europa.eu/newsroom/article29/redirection/document/49826
Landing page: https://ec.europa.eu/newsroom/article29/items/612053
EDPB endorsement page: https://www.edpb.europa.eu/documents/guideline/automated-decision-making-and-profiling_en

**(d) Status.** VERIFIED.

**(e) Precision.**

- The same passage continues: "As part of the analysis, they should consider all the relevant data." So the reviewer needs access to the underlying file, not only the AI summary.
- The sentence before it: "The controller cannot avoid the Article 22 provisions by fabricating human involvement."
- It also ties to the DPIA: the controller "should identify and record the degree of any human involvement in the decision-making process and at what stage this takes place".
- These are guidelines. They are persuasive and not binding law.

### 17. EDPB Guidelines 01/2025 on Pseudonymisation

**(a) Reference.** European Data Protection Board, "Guidelines 01/2025 on Pseudonymisation", adopted on 16 January 2025, version 1, marked "Adopted - version for public consultation". Executive summary; paragraphs 22, 43, 45, 76.

**(b) Quotes.**

- Paragraph 22: "Pseudonymised data, which could be attributed to a natural person by the use of additional information, is to be considered information on an identifiable natural person, and is therefore personal."
- Executive summary, on what it achieves: "pseudonymisation can reduce the risks to the data subjects by preventing the attribution of personal data to natural persons in the course of the processing of the data, and in the event of unauthorised access or use."

**(c) URL.** PDF: https://www.edpb.europa.eu/system/files/2025-01/edpb_guidelines_202501_pseudonymisation_en.pdf
Document page: https://www.edpb.europa.eu/documents/guideline/guidelines-012025-on-pseudonymisation_en
Consultation page: https://www.edpb.europa.eu/public-consultations/guidelines-012025-on-pseudonymisation_en

**(d) Status.** VERIFIED as a consultation draft. The EDPB page shows "Public consultation closed" (feedback period 17 January to 14 March 2025) and offers only "Guidelines 01/2025 v1". No final version was found.

**(e) Precision.**

- Not final. Cite as "version for public consultation".
- As a safeguard, the draft says pseudonymisation helps meet Article 25 (paragraph 45: "in particular data minimisation and confidentiality") and Article 32, and may support reliance on legitimate interests. It also says "pseudonymisation alone will normally not be a sufficient measure for either".
- Paragraph 43 describes this architecture: pseudonymisation "may be performed prior to transmission of the data to a processor or third party that ensures only a level of security that would not be appropriate for the processing of the original data".
- Paragraph 22 goes on: "This statement also holds true if pseudonymised data and additional information are not in the hands of the same person." That sentence is now in tension with the CJEU.
- CJEU, C-413/23 P, EDPS v SRB, judgment of 4 September 2025, ECLI:EU:C:2025:645, paragraph 86: "pseudonymised data must not be regarded as constituting, in all cases and for every person, personal data". Paragraph 76 confirms that for the controller holding the additional information the data are "in spite of pseudonymisation, still personal in nature". Paragraph 111 holds that for the duty to inform, identifiability "must be assessed at the time of collection of the data and from the point of view of the controller". Read at: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62023CJ0413
- That judgment interprets Regulation (EU) 2018/1725, not the GDPR.
- Analysis: the bank keeps the key, so the data stay personal data for the bank and every GDPR duty continues to apply to it. Whether the data are personal data for the model provider depends on whether the provider could re-identify by means reasonably likely to be used (paragraph 77 of the judgment). Free text in a loan file makes that hard to rule out. The safe position is to treat what is sent as personal data, keep the Article 28 contract, and present pseudonymisation as risk reduction, not as an exit from the GDPR.

### 18. EBA Guidelines on loan origination and monitoring

**(a) Reference.** European Banking Authority, "Guidelines on loan origination and monitoring", EBA/GL/2020/06, Final Report, 29 May 2020. Section 4.3.3 "Technology-enabled innovation for credit granting", paragraph 53 (page 25); Section 4.3.4 "Models for creditworthiness assessment and credit decision-making", paragraphs 54 and 55 (page 26). Application date: paragraph 18.

**(b) Quotes.**

- Paragraph 53(c): institutions should "Understand the underlying models used, including their capabilities, assumptions and limitations, along with ensuring their traceability, auditability, and robustness and resilience."
- Paragraph 54(d): institutions should have "control mechanisms, model overrides and escalation procedures within the regular credit decision-making framework, including qualitative approaches, qualitative risk assessment tools (including expert judgement and critical analysis) and quantitative limits."

**(c) URL.** PDF: https://www.eba.europa.eu/sites/default/files/document_library/Publications/Guidelines/2020/Guidelines%20on%20loan%20origination%20and%20monitoring/884283/EBA%20GL%202020%2006%20Final%20Report%20on%20GL%20on%20loan%20origination%20and%20monitoring.pdf
EBA page (status "In force", application date 30/06/2021): https://www.eba.europa.eu/activities/single-rulebook/regulatory-activities/credit-risk/guidelines-loan-origination-and-monitoring

**(d) Status.** VERIFIED.

**(e) Precision.**

- The phrase "human oversight" does not appear in the guidelines. Paragraph 54(d) is the nearest equivalent and is the one to cite for a human override.
- Paragraph 53(d): "If explanations are required during the models' use, then consideration should be given to developing an interpretable model."
- Paragraph 53(e): institutions should "detect and prevent bias in the credit decision-making process, ensuring that appropriate safeguards are in place to provide confidentiality, integrity and availability of information and systems".
- Paragraph 55(b) requires documentation of "the use of model outputs in the decision-making process and the monitoring of these automated decisions".
- Paragraph 18: "These guidelines apply from 30 June 2021."
- These are supervisory guidelines, not legislation. Their own status section says: "competent authorities and financial institutions must make every effort to comply with the guidelines" (citing Article 16(3) of Regulation (EU) No 1093/2010). CCD2 Recital 55 expressly refers to them for the categories of data that may be used.
- The guidelines predate the AI Act and say nothing specific about generative AI or language models.
