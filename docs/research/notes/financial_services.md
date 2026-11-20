# EU financial services: candidate AI-agent tasks where a cloud LLM is a legal problem

Research date: 20 November 2026. Status tags: **VERIFIED** = operative words read today in the text itself; **UNVERIFIED** = from memory or from a search summary only, re-check before citing to the jury.

How the texts were read: EUR-Lex refused automated fetches (HTTP 202, empty body), so EU acts and judgments were read from the EU Publications Office endpoint `https://publications.europa.eu/resource/celex/<CELEX>` (official; needs headers `Accept: application/xhtml+xml` and `Accept-Language: eng`; it returned 404 on a second batch, so some items below stayed UNVERIFIED). GDPR articles were read at gdpr-info.eu (reliable mirror, not official). EDPB guidelines were read from the edpb.europa.eu PDFs.

## Cross-cutting facts that change the comparison

### Takeaway
Two dates decide a lot: the AI Act high-risk regime for Annex III now starts 2 December 2027, and the new AML Regulation does not apply until 10 July 2027, so AML rules cited "as in force today" must rest on Directive (EU) 2015/849 as transposed nationally.

### Cited Findings
- **VERIFIED.** Regulation (EU) 2026/1744 replaces Art. 113, third paragraph, point (c) of the AI Act: Chapter III, Sections 1 to 3 "shall apply from: (i) 2 December 2027 as regards AI systems classified as high-risk pursuant to Article 6(2) and Annex III; and (ii) 2 August 2028" for Annex I systems — [Publications Office, CELEX 32026R1744](https://publications.europa.eu/resource/celex/32026R1744); canonical [EUR-Lex ELI](https://eur-lex.europa.eu/eli/reg/2026/1744/oj). Law-firm summaries agree (adopted 8 July 2026, OJ 24 July 2026) — [White & Case](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act), [Steptoe](https://www.steptoe.com/en/news-publications/steptechtoe-blog/eu-ai-act-amendments-enter-into-force.html).
- **VERIFIED.** The same amendment inserts new prohibited practices, Art. 5(1) points (ba) and (bb) (non-consensual intimate imagery), applying from 2 December 2026. Not relevant to any candidate here — [CELEX 32026R1744](https://publications.europa.eu/resource/celex/32026R1744).
- **VERIFIED (fragments, mirror).** AI Act Annex III point 5(b): "AI systems intended to be used to evaluate the creditworthiness of natural persons or establish their credit score", "with the exception of AI systems used for the purpose of detecting financial fraud". Point 5(c): "risk assessment and pricing in relation to natural persons" "in the case of life and health insurance" — [artificialintelligenceact.eu Annex III](https://artificialintelligenceact.eu/annex/3/).
- **VERIFIED.** Regulation (EU) 2024/1624 (AMLR) Art. 90: "It shall apply from 10 July 2027" — [CELEX 32024R1624](https://publications.europa.eu/resource/celex/32024R1624); canonical [EUR-Lex ELI](https://eur-lex.europa.eu/eli/reg/2024/1624/oj).
- **VERIFIED.** GDPR Art. 9(1): processing of data "revealing racial or ethnic origin, political opinions, religious or philosophical beliefs, or trade union membership" and "data concerning health" "shall be prohibited" — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/). Art. 10: criminal-offence data only "under the control of official authority or when the processing is authorised by Union or Member State law" — [Art. 10](https://gdpr-info.eu/art-10-gdpr/). Art. 5(1)(c): "adequate, relevant and limited to what is necessary" — [Art. 5](https://gdpr-info.eu/art-5-gdpr/).
- **VERIFIED.** CJEU C-184/20 (Grand Chamber, 1 August 2022), operative part 2: publication "of personal data that are liable to disclose indirectly the sexual orientation of a natural person constitutes processing of special categories of personal data" — [CELEX 62020CJ0184](https://publications.europa.eu/resource/celex/62020CJ0184).

### Inferences
- Only the baseline and candidate 5 sit inside Annex III (point 5(b)). Claims handling, AML, complaints, DSARs and collections are not listed. Until 2 December 2027 even the listed ones carry no high-risk obligations, but a bank's model-risk team will plan for them now.
- Every candidate needs the classification step itself to run locally: you cannot decide ALLOW vs PROTECT by first sending raw text to the cloud model. State this once as a design rule.

### Gaps
- AI Act Art. 6(3) (the "narrow procedural / preparatory task" carve-out from high-risk) wording not read today: UNVERIFIED. The amending regulation's recitals confirm Art. 6(3) survives and that the provider must document its assessment.
- I did not check whether a GDPR-amending "digital omnibus" has been adopted by November 2026 (an industry paper mentions a proposed Art. 9(2)(k)). GDPR quotes are from gdpr-info.eu as displayed today.
- CJEU C-413/23 P (EDPS v SRB, 2025) on whether pseudonymised data is personal data for a recipient who cannot re-identify is directly relevant to the PROTECT measure. UNVERIFIED, from memory; worth one check.

## Baseline (already researched, for comparison only)

### Takeaway
The consumer-loan-file summariser has a strong human-decision hook (CCD2 Art. 18, SCHUFA) and is inside Annex III 5(b); its weakness is that most sensitive data can simply be dropped, so PROTECT and BLOCK risk looking like deletion, and "would a bank deploy it" is the hardest to answer yes because it touches a high-risk credit decision.

### Cited Findings
- Not re-researched, per brief. Annex III 5(b) wording above is the only new check.

### Inferences
- Its sunk research is worth several hours of a 22-hour budget. A switch must beat it by a clear margin.

### Gaps
- None new.

## Candidate 4: answering a GDPR Art. 15 access request (DSAR) at a bank

### Takeaway
Best fit for the firewall: redaction is the task, all four measures have an honest use, every core source is applicable today and verified, there is a CJEU case about a bank, and it is not an AI Act high-risk use. Its one soft spot is that human approval is good governance, not an explicit statutory human-decision rule.

### Cited Findings
- **Job and numbers.** Privacy/DSAR operations staff collect a customer's data across core banking, CRM, call notes, emails and logs, redact others' data, and reply within a month. **VERIFIED:** GDPR Art. 12(3): "without undue delay and in any event within one month of receipt of the request" — [gdpr-info.eu Art. 12](https://gdpr-info.eu/art-12-gdpr/). Numbers (UNVERIFIED, search summaries, not opened): an EY Law survey of 500+ financial-services professionals found 60% saw DSARs rise, and one FS DPO reported about 1,000 DSARs a month with a team of up to 20 — [EY Law](https://ey.com/en_gl/financial-services-technical-resources/data-subject-access-requests-dsars-2023-ey-law-survey); a 2020 UK survey put a DSAR at £4,884.53 and 66 working hours — [Statista](https://www.statista.com/statistics/1177135/average-cost-of-a-data-subject-access-request-uk); Gartner-attributed manual cost about $1,524 per request — [DataGrail](https://www.datagrail.io/blog/data-privacy/the-1-5m-dsr-problem-what-datagrails-research-found/).
- **VERIFIED.** GDPR Art. 15(3): "The controller shall provide a copy of the personal data undergoing processing." Art. 15(4): "The right to obtain a copy referred to in paragraph 3 shall not adversely affect the rights and freedoms of others." — [gdpr-info.eu Art. 15](https://gdpr-info.eu/art-15-gdpr/).
- **VERIFIED.** CJEU C-579/21, J.M. v Pankki S (22 June 2023), operative part 2: the data subject is entitled to "the dates and purposes of those operations" but not "the identity of the employees of that controller who carried out those operations under its authority", "unless that information is essential". Operative part 3: that "the controller is engaged in the business of banking" has "in principle, no effect on the scope of the right of access" — [CELEX 62021CJ0579](https://publications.europa.eu/resource/celex/62021CJ0579).
- **VERIFIED.** EDPB Guidelines 01/2022 (v2.1, 28 March 2023), executive summary: applying Art. 15(4) "should not result in refusing the data subject's request altogether; it would only result in leaving out or rendering illegible those parts that may have negative effects for the rights and freedoms of others." Section on Art. 15(4), three-step test: "The controller should try to reconcile the conflicting rights (step 2)"; "information concerning others has to be rendered illegible as far as possible instead of refusing to provide a copy". Paragraph numbers not captured — [EDPB PDF](https://www.edpb.europa.eu/system/files/2023-04/edpb_guidelines_202201_data_subject_rights_access_v2_en.pdf).
- **VERIFIED.** Same guidelines list as in-scope personal data: "Data inferred from other data ... (e.g. to assign a credit score or comply with anti-money laundering rules, algorithmic results ...)" — same PDF.
- **VERIFIED.** Directive (EU) 2015/849 Art. 41(4) (still in the 2024 consolidated text): "Member States shall adopt legislative measures restricting, in whole or in part, the data subject's right of access to personal data relating to him or her" in applying the Art. 39(1) prohibition of disclosure — [CELEX 32015L0849](https://publications.europa.eu/resource/celex/32015L0849). GDPR Art. 23(1) is the enabling clause: Union or Member State law "may restrict by way of a legislative measure the scope of the obligations and rights provided for in Articles 12 to 22" — [gdpr-info.eu Art. 23](https://gdpr-info.eu/art-23-gdpr/).

### Inferences
- **Data categories and necessity.** (a) Requester's identity, accounts, transactions, product data, call notes: necessary, they are the deliverable. (b) Counterparty names and IBANs, joint-account holder data, other people named in notes: necessary to detect and decide, then rendered illegible. (c) Staff names in access logs and notes: withhold by default (C-579/21). (d) Internal scores and inferred data: must be disclosed (EDPB list). (e) AML flags, SAR records, FIU correspondence: must be withheld under national law implementing Art. 41(4), and the reply must not reveal that something was withheld. (f) Health, union, religion data in notes or transaction lines: belongs to the requester, so it is disclosed to them, but it is Art. 9 data and should not go to an external model.
- **Measures.** ALLOW: request text stripped of identifiers, bank templates, the Art. 15(1) information (purposes, recipients, retention). PROTECT: tokenise requester and third-party identifiers before any cloud call, re-insert locally; this is transformation, not deletion. LOCAL ONLY: free-text notes and transaction lines carrying Art. 9 data; the classifier itself. BLOCK: any AML/SAR-tagged record entering a prompt or the outgoing packet. HUMAN APPROVAL: privacy officer signs off the withholding decisions and the final packet (EDPB: controller "must be able to demonstrate" the adverse effect; step 3 balancing is a judgment).
- **Permissibility and AI Act.** Lawful: Art. 6(1)(c) GDPR, the bank is fulfilling a legal obligation. Not in Annex III, nowhere near Art. 5. No Art. 22 decision.
- **Why it tests well.** Two objective failure modes, both countable on synthetic files: over-disclosure (third-party or AML data leaks into a prompt or the packet) and under-disclosure (requester's data missing). Seed canary values per category and assert where they may appear.
- **Risks.** The AML access restriction is national law (Art. 41(4) is an instruction to Member States); name one Member State's transposition. EDPB says AML-inferred data is personal data in scope while the AML directive orders restriction: present this as the reason BLOCK exists, not as a contradiction. Human approval is not a statutory human-decision requirement here; say so rather than overclaim. The firewall governs agent-to-model traffic, so output redaction must be shown as a separate tested control or routed through the firewall as a final check.

### Gaps
- C-487/21 (what "copy" means) and C-307/22 (first copy free, purpose irrelevant) would strengthen the completeness side: UNVERIFIED, not read today.
- No EU-wide count of DSARs received by banks found.

## Candidate 2: AML/KYC, drafting a suspicious activity report or summarising a KYC file

### Takeaway
Richest and most AI-specific law of all candidates (a dedicated article on AI decisions with "meaningful human intervention", a no-outsourcing rule for filing, a tipping-off prohibition), and the biggest business problem, but the regulation carrying those rules only applies from 10 July 2027 and a jury may doubt a bank would let SAR content near any external model.

### Cited Findings
- **Numbers.** Germany's FIU received 374,693 SARs in 2025, about 41% above 265,708 in 2024 — [PayTechLaw on FIU annual report 2025](https://paytechlaw.com/en/fiu-annual-report-2025/). Italy's UIF received 162,059 reports in 2025, up 11.5% — [Il Sole 24 Ore](https://en.ilsole24ore.com/art/money-laundering-virtual-cryptocurrencies-and-ibans-are-increasingly-being-used-AIaC6JhD). Annual EMEA financial-crime compliance cost put at $85 billion — [LexisNexis Risk Solutions, 2024](https://risk.lexisnexis.com/global/en/about-us/press-room/press-release/20240306-true-cost-of-compliance-emea). All from search summaries.
- **VERIFIED, applicable today.** Directive (EU) 2015/849 Art. 39(1): obliged entities "shall not disclose to the customer concerned or to other third persons the fact that information is being, will be or has been transmitted in accordance with Article 33 or 34 or that a money laundering or terrorist financing analysis is being, or may be, carried out." Art. 41(2): processing "for any other purposes, such as commercial purposes, shall be prohibited." — [CELEX 02015L0849-20240709 (consolidated)](https://publications.europa.eu/resource/celex/02015L0849-20240709).
- **VERIFIED, applies from 10 July 2027.** AMLR Art. 73(1): "shall not disclose to the customer concerned or to other third persons the fact that transactions or activities are being or have been assessed in accordance with Article 69". Art. 76(1): "To the extent that it is strictly necessary for the purposes of preventing money laundering and terrorist financing, obliged entities may process special categories of personal data ... and personal data relating to criminal convictions and offences". Art. 76(3)(b): procedures "that allow the distinction ... between allegations, investigations, proceedings and convictions". Art. 76(5): decisions "from processes involving AI systems" allowed provided "(b) any decision to enter or refuse to enter into or maintain a business relationship ... is subject to meaningful human intervention". Art. 18(3): "shall not be outsourced under any circumstances: ... (e) the reporting to FIU of suspicious activities pursuant to Article 69". Art. 18(2): "service providers shall be regarded as part of the obliged entity" — [CELEX 32024R1624](https://publications.europa.eu/resource/celex/32024R1624).
- **VERIFIED.** GDPR Art. 10 (quoted above).

### Inferences
- **Data and necessity.** Customer identity, beneficial owners, transactions, counterparties: necessary. Adverse-media and criminal-allegation data: necessary, Art. 10 data, must keep the allegation/conviction distinction, so it is transformed (labelled), not deleted. PEP status can reveal political opinion (Art. 9). The fact that a SAR exists: the most sensitive item in the file.
- **Measures.** ALLOW: public typologies, FIU guidance, de-identified transaction patterns. PROTECT: tokenise customer and counterparties so a cloud model drafts the narrative skeleton; re-hydrate locally. LOCAL ONLY: criminal-offence data, adverse media, anything linking a named person to a suspicion. BLOCK: any flow of SAR status toward customer-facing channels or agents; any attempt to auto-file. HUMAN APPROVAL: the compliance officer decides to file (Art. 18(3)(e) and Art. 76(5)(b) are the cleanest statutory human-in-the-loop hooks in this whole comparison).
- **Permissibility and AI Act.** Lawful (legal obligation). Not in Annex III for a private obliged entity; 5(b) even carves out fraud detection.
- **Risks.** Legal basis on 20 November 2026 is the directive as transposed, so tipping-off wording and penalties are national. Whether a cloud model provider is a "third person" is open under the directive; AMLR Art. 18(2) answers it only from 2027. ALLOW is thin: an honest reading sends very little outside. Narrative quality is subjective, which weakens the reliability score. The KYC-file-summary variant is safer than SAR drafting and keeps most of the law.

### Gaps
- No sourced figure for analyst hours per SAR or per KYC review.
- The OJ text of Art. 76(5) still shows a placeholder for the AI Act number ("Regulation (EU) 2024/xxx"); check for a corrigendum before quoting it on a slide.

## Candidate 5: bank-statement analysis for affordability

### Takeaway
Not a separate task but the best upgrade to the baseline: transaction lines are necessary for affordability yet reveal Art. 9 data by inference, so the data must be transformed rather than dropped, and the EDPB has said so in terms that read like a firewall specification.

### Cited Findings
- **VERIFIED.** EDPB Guidelines 06/2020 (v2.0, 15 December 2020), section 5.1: "financial transactions can reveal sensitive information about an individual data subject"; "political opinions and religious beliefs may be revealed by donations made to political parties or organisations, churches or parishes. Trade union membership may be revealed by the deduction of an annual membership fee"; health data "from analysing medical bills"; "even single transactions can contain special categories of personal data." Section 5.5: "technical measures could be put in place to prevent the processing of special categories of personal data, for instance by preventing the processing of certain data points." Section 4.2 (silent parties): "technical measures to ensure that silent party data are not processed for a purpose other than the purpose for which the personal data were originally collected" — [EDPB PDF](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_202006_psd2_afterpublicconsultation_en.pdf). Paragraph numbers not captured (from memory about 51 and 57, UNVERIFIED).
- **VERIFIED.** C-184/20 operative part 2 (quoted above): indirectly revealing data is special-category data.
- **VERIFIED.** PSD2 Art. 94(2): providers "shall only access, process and retain personal data necessary for the provision of their payment services, with the explicit consent of the payment service" user — [CELEX 32015L2366](https://publications.europa.eu/resource/celex/32015L2366).
- **VERIFIED.** GDPR Art. 22(4): decisions "shall not be based on special categories of personal data referred to in Article 9(1), unless point (a) or (g) of Article 9(2) applies" — [gdpr-info.eu Art. 22](https://gdpr-info.eu/art-22-gdpr/).

### Inferences
- **Measures.** LOCAL ONLY: raw transaction lines and merchant names. PROTECT: local categorisation into neutral affordability buckets (income, housing, essential spend, debt service), counterparties tokenised. ALLOW: bucket totals and ratios. BLOCK: union fees, religious or political donations, medical payees and any derived label reaching the model or the summary. HUMAN APPROVAL: the credit decision, reusing the baseline's CCD2 Art. 18 research.
- **AI Act.** Inside Annex III 5(b) if it feeds creditworthiness; obligations from 2 December 2027.
- **Risks.** A bucket such as "health spend" is itself Art. 9 data under the C-184/20 logic, so the bucket design must be defended. PSD2 may have been superseded or supplemented by a Payment Services Regulation by now: status not checked.

### Gaps
- C-21/23 (Lindenapotheke, health data inferred from pharmacy orders) and C-252/21 (Meta, mixed datasets) would add case law: UNVERIFIED, download failed.

## Candidate 1: insurance claims handling (personal-injury or health claims)

### Takeaway
Health data is the task itself, which makes the necessity story strong, but the lawful basis for insurers to process health data is national-law dependent and no EU text was found that gives a crisp, quotable rule for claims.

### Cited Findings
- **VERIFIED.** GDPR Art. 9(2)(f): "processing is necessary for the establishment, exercise or defence of legal claims" — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/). Art. 22(4) (quoted above) bars solely automated claim decisions on health data without explicit consent or a public-interest law.
- **VERIFIED (fragments).** Annex III 5(c) covers "risk assessment and pricing" for "life and health insurance", not claims — [artificialintelligenceact.eu](https://artificialintelligenceact.eu/annex/3/).
- **UNVERIFIED (search summary).** EIOPA Opinion on AI governance and risk management, 6 August 2025, covers AI across the value chain including claims management and fraud, excludes AI Act high-risk systems, and sets no new requirements — [EIOPA](https://www.eiopa.europa.eu/eiopa-publishes-opinion-ai-governance-and-risk-management-2025-08-06_en).
- **UNVERIFIED (search summary, industry source).** GDPR has no insurance-specific Art. 9(2) condition; "in the absence of a derogation at national level, explicit consent is the only legal basis" — [Insurance Europe](https://insuranceeurope.eu/publications/1838/contribution-to-the-article-29-working-party-consultation-on-draft-guidelines-on-consent); national fixes differ (Ireland, Luxembourg) — [MLGTS paper](https://www.mlgts.pt/xms/files/site_2018/publicacoes/2019/ILO_Insurance_Processing_personal_health_data_for_insurance_purposes_under_GDPR.pdf).

### Inferences
- **Data and necessity.** Medical reports, diagnoses, invoices, accident description, police report (possible Art. 10 data), third-party claimant and witness data, bank details. Injury data is necessary; unrelated medical history is not and should be blocked.
- **Measures.** ALLOW: policy wording, tariff tables. PROTECT: pseudonymised claim facts. LOCAL ONLY: medical reports. BLOCK: unrelated medical history, genetic data. HUMAN APPROVAL: refusal or reduction of a claim (Art. 22). All four are honest.
- **AI Act.** Claims handling is outside 5(c) on its wording. Not near Art. 5.
- **Risks.** Legal basis varies by Member State, so "quality and verifiability of sources" suffers. The sponsor asks about a bank, not an insurer. Realistic synthetic medical files take time to build.

### Gaps
- No claims-volume or handling-time numbers found. C-667/21 (health data, Art. 9(2)(h) with Art. 6) UNVERIFIED. Insurance Distribution Directive Art. 17 UNVERIFIED.

## Candidate 3: customer complaints and payment disputes at a bank

### Takeaway
A real deadline-driven job with one good sector rule, but the data-protection problem is generic GDPR and BLOCK and human approval have only thin legal hooks.

### Cited Findings
- **VERIFIED.** PSD2 Art. 101(2): reply "shall address all points raised, within an adequate timeframe and at the latest within 15 business days of receipt of the complaint"; final reply "shall not exceed 35 business days". Art. 73(1): refund of an unauthorised transaction "immediately, and in any event no later than by the end of the following business day", except where there are "reasonable grounds for suspecting fraud" — [CELEX 32015L2366](https://publications.europa.eu/resource/celex/32015L2366).
- **UNVERIFIED (search summary).** Joint Committee Guidelines on complaints-handling (JC 2018 35) apply to credit, payment and e-money institutions — [EBA](https://www.eba.europa.eu/node/911).

### Inferences
- **Data.** Free-text complaints contain anything: hardship, health, third parties, transaction data. Most identifiers can be tokenised without loss.
- **Measures.** PROTECT and ALLOW are natural. LOCAL ONLY for volunteered health or hardship data. BLOCK has one honest use: when an account is frozen for AML reasons, the reply must not reveal it (Art. 39(1) of Directive 2015/849, quoted above). Human approval is policy, not law, unless the reply refuses a refund.
- **AI Act.** Not listed. **Risks.** Looks like a customer-service bot; the legal research would be shallow next to the others; PSD2 successor status not checked.

### Gaps
- No complaint-volume figures found.

## Candidate 6: debt collection and arrears letters

### Takeaway
Weakest candidate: the only EU conduct rule found is a directive addressed to buyers and servicers of non-performing loans, the rest is national, and BLOCK has no honest use beyond conduct limits.

### Cited Findings
- **VERIFIED.** Directive (EU) 2021/2167 Art. 10(1): credit purchasers and servicers must "(c) respect and protect the personal information and privacy of borrowers; (d) communicate with borrowers in a way that does not constitute harassment, coercion or undue influence" — [CELEX 32021L2167](https://publications.europa.eu/resource/celex/32021L2167).

### Inferences
- **Data.** Arrears amounts, contact history, volunteered hardship reasons (health, job loss). Hardship data is useful for forbearance but not needed for a letter.
- **Measures.** PROTECT natural; LOCAL ONLY for hardship notes; ALLOW templates; BLOCK only as a tone or content filter, which is a stretch. Human approval has no clear statutory basis.
- **AI Act.** Not listed, but a jury may raise Art. 5(1)(b) (exploiting vulnerability from social or economic situation): wording UNVERIFIED.

### Gaps
- Consumer Credit Directive forbearance article not re-read (belongs to the baseline's research).

## Ranking against the judging criteria

### Takeaway
Switch to the bank DSAR only if the team accepts losing some sunk research; otherwise keep the baseline and bolt on the bank-statement transformation. AML has the highest ceiling and the highest risk.

### Cited Findings
- See the candidate sections; no new facts here.

### Inferences
1. **Bank DSAR (candidate 4), with a joint-account case and an AML-flagged case in the test set.** All four measures honest, redaction is the task, sources applicable today and verified including a CJEU bank case and EDPB guidance, not high-risk, binary testable failure modes, most plausible "yes" to production.
2. **Baseline plus bank-statement analysis (candidate 5 merged in).** Reuses existing research, fixes the baseline's "just delete it" weakness with verified EDPB wording, keeps the strongest statutory human-decision hook; costs: Annex III 5(b) exposure and the bucket-design argument.
3. **AML/KYC (candidate 2), KYC-summary variant.** Best law-to-policy mapping and biggest problem, but the regulation applies only from 10 July 2027, today's rules are national transpositions, ALLOW is thin and a security jury may not believe the deployment.
4. **Insurance claims (candidate 1).** Sensitive data is the task and all measures fit, but the legal basis is national and sources found are mostly secondary; off-target for a bank-framed question.
5. **Complaints and disputes (candidate 3).** One good verified deadline rule, otherwise generic GDPR; reads as a support bot.
6. **Debt collection (candidate 6).** Thin EU law, BLOCK and human approval lack honest hooks, vulnerability optics.

### Gaps
- No better seventh candidate surfaced within the timebox. The strongest configuration found is a hybrid: the DSAR task with an AML-flagged customer, which imports the tipping-off rule as a BLOCK case.
- Items to re-check before the pitch: EDPB paragraph numbers, C-487/21, C-413/23 P, AI Act Art. 6(3), and whether GDPR or PSD2 were amended in 2026.
