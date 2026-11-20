# EU healthcare and life-sciences agent use cases behind an AI interaction firewall (law as of 20 November 2026)

Method note. 23 tool calls, about 10 minutes. EUR-Lex returned an empty body to automated fetches (tried twice, not retried). Substitutes used and named per source: gdpr-info.eu (GDPR), ringholm.com (EHDS transcription), artificialintelligenceact.eu (AI Act as amended), legislation.gov.uk (EU-origin text as at 31 Dec 2020), and the official PDFs at health.ec.europa.eu, edpb.europa.eu, ema.europa.eu and gesetze-im-internet.de. Status labels: VERIFIED = operative words read today at the URL given; VERIFIED-SECONDARY = read today, but only as quoted by a secondary source; UNVERIFIED = from memory or a search snippet, not read. The team should open the EUR-Lex ELI links by hand in a browser before citing them to the jury.

## 1. Cross-cutting: can pseudonymised clinical content lawfully go to an external cloud LLM, and under what conditions?

### Takeaway
Yes in principle, but pseudonymisation alone does not make it lawful: for the hospital the data stay special-category personal data, so the cloud model must be a contractually bound processor (Art. 28), in the EEA or under a Chapter V tool, with a DPIA, and (in Germany) inside the section 203(3) StGB "involved person" carve-out. Free-text clinical notes are hard to de-identify, so the honest policy is "PROTECT reduces risk, it does not anonymise"; anything that cannot be reliably masked goes LOCAL ONLY.

### Cited Findings (primary sources, with status)
- GDPR Art. 9(1), VERIFIED: "Processing of personal data revealing ... data concerning health ... shall be prohibited." — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/) (quote assembled from consecutive segments returned by the fetch tool)
- GDPR Art. 9(2)(h), VERIFIED: "processing is necessary for the purposes of preventive or occupational medicine, ... medical diagnosis, the provision of health or social care or treatment or the management of health or social care systems and services on the basis of Union or Member State law or pursuant to contract with a health professional and subject to the conditions and safeguards referred to in paragraph 3" — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/)
- GDPR Art. 9(3), VERIFIED: data "may be processed for the purposes referred to in point (h) of paragraph 2 when those data are processed by or under the responsibility of a professional subject to the obligation of professional secrecy under Union or Member State law or rules established by national competent bodies or by another person also subject to an obligation of secrecy" — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/)
- GDPR Art. 9(4), VERIFIED: "Member States may maintain or introduce further conditions, including limitations, with regard to the processing of genetic data, biometric data or data concerning health." This is the hook for national fragmentation. — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/)
- GDPR Art. 9(2)(i), VERIFIED (relevant to pharmacovigilance): "processing is necessary for reasons of public interest in the area of public health, such as ... ensuring high standards of quality and safety of health care and of medicinal products or medical devices, on the basis of Union or Member State law which provides for suitable and specific measures ... in particular professional secrecy" — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/)
- GDPR Art. 28(1), VERIFIED: "the controller shall use only processors providing sufficient guarantees to implement appropriate technical and organisational measures" — [gdpr-info.eu Art. 28](https://gdpr-info.eu/art-28-gdpr/)
- GDPR Art. 28(3), VERIFIED: "Processing by a processor shall be governed by a contract or other legal act ... that is binding on the processor"; the processor "processes the personal data only on documented instructions from the controller, including with regard to transfers of personal data to a third country" (point a) and "ensures that persons authorised to process the personal data have committed themselves to confidentiality or are under an appropriate statutory obligation of confidentiality" (point b). — [gdpr-info.eu Art. 28](https://gdpr-info.eu/art-28-gdpr/)
- GDPR Art. 32(1), VERIFIED: controller and processor "shall implement appropriate technical and organisational measures to ensure a level of security appropriate to the risk, including inter alia as appropriate: the pseudonymisation and encryption of personal data" (point a). — [gdpr-info.eu Art. 32](https://gdpr-info.eu/art-32-gdpr/)
- GDPR Art. 35(1) and 35(3)(b), VERIFIED: "Where a type of processing in particular using new technologies ... is likely to result in a high risk ... the controller shall, prior to the processing, carry out an assessment of the impact"; required in particular for "processing on a large scale of special categories of data referred to in Article 9(1)". — [gdpr-info.eu Art. 35](https://gdpr-info.eu/art-35-gdpr/)
- GDPR Art. 44, VERIFIED: "Any transfer of personal data ... to a third country ... shall take place only if ... the conditions laid down in this Chapter are complied with by the controller and processor, including for onward transfers". — [gdpr-info.eu Art. 44](https://gdpr-info.eu/art-44-gdpr/)
- GDPR Art. 4(5), VERIFIED: "'pseudonymisation' means the processing of personal data in such a manner that the personal data can no longer be attributed to a specific data subject without the use of additional information, provided that such additional information is kept separately". — [gdpr-info.eu Art. 4](https://gdpr-info.eu/art-4-gdpr/)
- GDPR Recital 26, VERIFIED: "Personal data which have undergone pseudonymisation, which could be attributed to a natural person by the use of additional information should be considered to be information on an identifiable natural person"; identifiability turns on "all the means reasonably likely to be used ... either by the controller or by another person". — [gdpr-info.eu Recital 26](https://gdpr-info.eu/recitals/no-26/)
- CJEU C-413/23 P, EDPS v SRB, 4 September 2025, VERIFIED-SECONDARY (paragraph quotes read in a Covington summary, judgment text itself not read): pseudonymised data "must not be regarded as constituting, in all cases and for every person, personal data" (para 86); pseudonymisation may "effectively prevent persons other than the controller from identifying the data subject" (para 87); identifiability for the information duty is assessed "at the time of collection" from the controller's point of view (para 111), and the duty to inform about recipients applies "prior to the transfer" regardless of whether the data are personal for the recipient (para 112). The judgment concerns Regulation 2018/1725, the EU-institutions twin of the GDPR. — [Covington Inside Privacy](https://www.insideprivacy.com/eu-data-protection/eu-court-of-justice-clarifies-the-concept-of-personal-data-in-the-context-of-a-transfer-of-pseudonymized-data-to-third-parties/); official notice (not machine-readable today): [EUR-Lex OJ C/2025/5551](https://eur-lex.europa.eu/eli/C/2025/5551/oj/eng)
- EDPB Guidelines 01/2025 on Pseudonymisation, VERIFIED but only the public-consultation version ("Adopted on 16 January 2025 ... version for public consultation"; the EDPB page lists only v1): "Pseudonymised data, which could be attributed to a natural person by the use of additional information, is to be considered information on an identifiable natural person, and is therefore personal. This statement also holds true if pseudonymised data and additional information are not in the hands of the same person." — [EDPB PDF](https://www.edpb.europa.eu/system/files/2025-01/edpb_guidelines_202501_pseudonymisation_en.pdf); status page: [EDPB consultation page](https://www.edpb.europa.eu/our-work-tools/documents/public-consultations/2025/guidelines-012025-pseudonymisation_en)
- Same guidelines, para 63, VERIFIED: "Pseudonymisation may constitute a so-called 'supplementary measure' to ensure compliance with Art. 44 and 46(1) GDPR." Para 70: when transmitting to a third party "as a minimum the means available to the recipient for attribution of the data need to be identified and taken into account." They also define the "pseudonymisation domain" as the set of recipients from whom attribution must be prevented. — [EDPB PDF](https://www.edpb.europa.eu/system/files/2025-01/edpb_guidelines_202501_pseudonymisation_en.pdf)
- EHDS Regulation (EU) 2025/327 Art. 105, VERIFIED at an unofficial transcription: "This Regulation shall apply from 26 March 2027." Primary-use articles apply "from 26 March 2029 to priority categories ... Article 14(1), points (a), (b) and (c)" and "from 26 March 2031 to ... points (d), (e) and (f)". — [Ringholm Art. 105](https://www.ringholm.com/ehds/article-105.htm)
- EHDS Art. 14(1), VERIFIED at the same transcription: priority categories are "(a) patient summaries; (b) electronic prescriptions; (c) electronic dispensations; (d) medical imaging studies and related imaging reports; (e) medical test results ...; and (f) discharge reports." — [Ringholm Art. 14](https://www.ringholm.com/ehds/article-14.htm)
- MDR definition of medical device (Art. 2(1)), VERIFIED as quoted in the official MDCG PDF: "any instrument, apparatus, appliance, software ... intended by the manufacturer to be used ... for human beings for one or more of the following specific medical purposes: diagnosis, prevention, monitoring, prediction, prognosis, treatment or alleviation of disease". — [MDCG 2019-11 rev.1 PDF](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf)
- MDR Annex VIII Rule 11, VERIFIED as quoted in the same PDF: "Software intended to provide information which is used to take decisions with diagnosis or therapeutic purposes is classified as class IIa, except if such decisions have an impact that may cause: death or an irreversible deterioration of a person's state of health, in which case it is in class III; or a serious deterioration ... class IIb." — [MDCG 2019-11 rev.1 PDF](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf)
- MDCG 2019-11 rev.1 (June 2025), VERIFIED: "Decision step 3: if the software does perform an action on data, or performs an action beyond storage, archival, communication, simple search, lossless compression ... then it may be a MDSW"; "Decision step 4: is the action for the benefit of individual patients?"; and EHR systems "when used solely to replace traditional paper-based patient files, do not meet the definition of a medical device ... However, modules integrated into or operating alongside EHR systems may qualify as MDSW if they fulfil a medical purpose." The guidance says its criteria cover "Medical Device Artificial Intelligence (MDAI)". — [MDCG 2019-11 rev.1 PDF](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf)
- AI Act Art. 113 as amended, VERIFIED at an unofficial consolidated site (marked "amended"/"new" there): high-risk rules apply from "(i) 2 December 2027 as regards AI systems classified as high-risk pursuant to Article 6(2) and Annex III; and (ii) 2 August 2028 as regards AI systems classified as high-risk pursuant to Article 6(1) and Annex I". — [artificialintelligenceact.eu Art. 113](https://artificialintelligenceact.eu/article/113/)
- Regulation (EU) 2026/1744 was adopted 8 July 2026, published 24 July 2026, in force 27 July 2026 (VERIFIED-SECONDARY, law-firm alerts agree; official text not read). — [White & Case](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act); [Steptoe](https://www.steptoe.com/en/news-publications/steptechtoe-blog/eu-ai-act-amendments-enter-into-force.html); official: [EUR-Lex 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj?locale=en)
- AI Act Annex III point 5, VERIFIED at the unofficial site: "(a) AI systems intended to be used by public authorities ... to evaluate the eligibility of natural persons for essential public assistance benefits and services, including healthcare services" and "(d) AI systems intended to evaluate and classify emergency calls ... as well as of emergency healthcare patient triage systems." No Annex III entry covers clinical documentation. — [artificialintelligenceact.eu Annex III](https://artificialintelligenceact.eu/annex/3/)
- AI Act Art. 6(3), VERIFIED (opening words only): "By derogation from paragraph 2, an AI system referred to in Annex III shall not be considered to be high-risk where it does not pose a significant risk of harm to the health, safety or fundamental rights". — [artificialintelligenceact.eu Art. 6](https://artificialintelligenceact.eu/article/6/)
- Germany, section 203 StGB, VERIFIED in the official English translation: (1) "Whoever unlawfully discloses another's secret ... made known to them in their capacity as 1. a physician, dentist, veterinarian, pharmacist or member of another healthcare profession ... incurs a penalty of imprisonment for a term not exceeding one year or a fine." (3) "The persons referred to in subsections (1) and (2) may reveal another's secrets to other persons who are involved in their work or official duties to the extent that this is necessary in order to be able to use the service rendered by this other involved person". (4) penalises the professional who "has not taken the necessary precautions to ensure that another involved person ... has been formally put under an obligation to maintain secrecy". — [gesetze-im-internet.de, German Criminal Code in English](https://www.gesetze-im-internet.de/englisch_stgb/englisch_stgb.html)
- Dutch regulator (AP), August 2024, VERIFIED-SECONDARY (Dutch press quoting the AP): a GP-practice employee entered patients' medical data into an AI chatbot against internal rules, and the AP treated it as a data breach; the AP added that where chatbot use is organisational policy it "is not a data breach, but often not legally permitted". — [NOS](https://nos.nl/l/2532234)
- France: a joint HAS-CNIL guide dated 16 February 2026 addresses healthcare professionals as AI Act "deployers", says generative AI use "must be limited to reasoned use", and tells deployers to verify HDS (health data hosting) certification and EEA storage before contracting (VERIFIED-SECONDARY). — [Charles Russell Speechlys](https://www.charlesrussellspeechlys.com/en/insights/expert-insights/ai/ai-in-healthcare-in-france-cnil-and-has-guidance-on-best-practices-from-development-to-use/)
- Italy: the Garante issued a statement on 30 July 2025 on AI interpreting medical data, stressing qualified human oversight and checking whether uploaded medical data is deleted or used for training (UNVERIFIED beyond search snippet). — [Covington](https://www.insideprivacy.com/artificial-intelligence/italian-garante-adopts-statement-on-health-data-and-ai/)

### Inferences
- Rule chain a team can defend: (1) Art. 9(2)(h)+(3) gives the hospital a basis for care-related processing under a secrecy-bound professional; (2) the LLM vendor is an Art. 28 processor on documented instructions, with confidentiality and no training reuse; (3) Art. 32 names pseudonymisation, so PROTECT is a legally named measure, not an invention; (4) Art. 35(3)(b) makes a DPIA a precondition; (5) Art. 44 gates any non-EEA endpoint; (6) section 203(3)/(4) StGB adds "only as far as necessary" plus a formal secrecy undertaking.
- EDPS v SRB cuts both ways. It supports the argument that well-pseudonymised data may not be personal data for the model provider. It does not relieve the hospital: for the controller the data remain personal and the transparency duty applies before the transfer. A firewall policy should therefore never label masked text "anonymous".
- The EDPB consultation text (January 2025) says pseudonymised data stay personal even when the key is in other hands; the CJEU (September 2025) is more nuanced. A jury member who knows both will ask which the team follows. Safe answer: treat as personal data for all controller duties, use the CJEU only as support for lower residual risk.
- EHDS is not a source of binding rules today: general application starts 26 March 2027 and discharge reports are category (f), applying from 26 March 2031. Use it only to show the EU treats discharge reports as a priority data category.
- A documentation assistant is not listed in Annex III, and even if it were a medical device the Annex I high-risk regime only applies from 2 August 2028. So the AI Act high-risk regime is not a live constraint on 20 November 2026 for any candidate here.
- Medical-device status is the real classification risk. Under MDCG step 3, an LLM that summarises or drafts does "more than storage, archival, communication or simple search". It then turns on intended purpose: drafting a letter for a physician to sign is documentation; surfacing "what matters" for a treatment decision moves towards Rule 11 class IIa.

### Gaps
- Final (post-consultation) version of EDPB Guidelines 01/2025, and whether it was revised after C-413/23 P: not found; only v1 is listed on the page read.
- The CJEU judgment text was not read directly (EUR-Lex blocked, CURIA not attempted for lack of a document ID).
- GDPR Art. 46 (transfer tools), Art. 45 adequacy and the EU-US Data Privacy Framework status in November 2026: not checked. UNVERIFIED.
- AI Act Art. 50 (transparency to people interacting with an AI system), Art. 4 (AI literacy, reportedly softened by the 2026 omnibus), Art. 14 and Art. 26: not read. UNVERIFIED.
- EHDS provisions on storage location and third-country transfer of health data (recalled as Art. 86 to 88) and the patient's right to restrict access: not read. UNVERIFIED.
- MDR Art. 2(1) and Rule 11 were read only as reproduced inside the MDCG guidance, not at EUR-Lex; Rule 11's last sentence (all other software class I) was cut off in the extract.
- Germany section 393 SGB V (cloud use for health and social data: recalled as requiring processing in Germany/EU/EEA or an adequacy country plus a BSI C5 attestation), the Länder hospital acts, and the medical professional code: German-only, not read. UNVERIFIED but likely highly relevant if Germany is chosen.
- German DSK or Dutch AP guidance specific to generative AI in healthcare: none found in one search each.

## 2. Candidate 1: drafting a hospital discharge letter or referral letter from clinical notes

### Takeaway
Best overall healthcare candidate: sponsor-invited, all four measures plus a human stop apply honestly, and the EU-level sources are verified. Its weak points are the national secrecy layer and the claim that free-text clinical notes can be reliably pseudonymised.

### Cited Findings
- Job and burden: in the MB-Monitor 2024 survey (9,649 employed physicians in Germany, 27 September to 27 October 2024) physicians reported on average three hours of daily working time on administrative and organisational tasks such as data entry and documentation. — [Deutsches Ärzteblatt jobs portal](https://aerztestellen.aerzteblatt.de/de/redaktion/mb-monitor-2024-arbeitsbelastung-von-aerztinnen-und-aerzten-auf-neuem-hoechststand) (via search summary)
- Sinsky et al. 2016 (direct observation, 57 US ambulatory physicians): 49.2% of the office day on EHR and desk work versus 27.0% on direct clinical face time, plus 1 to 2 hours of after-hours clerical work. US data, self-selected practices. — [PubMed 27595430](https://pubmed.ncbi.nlm.nih.gov/27595430/)
- Dutch controlled comparison on 50 patient records: physicians averaged 7 minutes per discharge summary, the LLM 15.7 seconds, with similar quality but less concise output (via search summary; exact paper link not individually confirmed, most likely the Scientific Reports May 2025 article). — [DOAJ record](https://doaj.org/article/a6a59f36308a4cce80dd9e035643227e)
- Dutch academic hospital pilot (2026 preprint): 379 LLM-generated discharge summaries over 9 weeks by 21 residents and 4 physician assistants; 86.9% self-reported less documentation time; authors say measuring time accurately "remains challenging" (via search summary). — [arXiv 2604.19774](https://arxiv.org/abs/2604.19774)
- Dutch EHR-integrated evaluation: physician-written summaries were trusted in 95.5% of cases versus 85.3% for LLM summaries (via search summary). — [Amsterdam UMC](https://pure.amsterdamumc.nl/en/publications/assessing-the-quality-of-ai-generated-and-physician-written-disch/)
- A German hospital pilot runs discharge-summary drafting fully on-premises with physician editing, citing GDPR constraints (via search summary). This is real-world evidence that LOCAL ONLY is a used pattern. — [ACL Anthology, EACL 2026 industry track](https://aclanthology.org/2026.eacl-industry.34.pdf)
- Discharge reports are an EHDS priority category (Art. 14(1)(f)), applying from 26 March 2031. — [Ringholm Art. 14](https://www.ringholm.com/ehds/article-14.htm); [Ringholm Art. 105](https://www.ringholm.com/ehds/article-105.htm)
- Legal basis and conditions: see section 1 (Art. 9(2)(h), 9(3), 28(3), 32(1)(a), 35(3)(b), 44 GDPR; section 203(3)/(4) StGB). — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/); [German Criminal Code](https://www.gesetze-im-internet.de/englisch_stgb/englisch_stgb.html)

### Inferences
Data categories in a typical file, and necessity for the drafting step (my analysis, to be tested on synthetic data):

| Category | Necessary for the model to draft? | Measure |
|---|---|---|
| Name, address, date of birth, patient/case/insurance number, phone | No. Needed in the final letter, not for drafting | PROTECT: replace with tokens, re-insert locally after generation |
| Names of treating staff, GP, relatives; hospital ward and site | No | PROTECT (tokens) |
| Diagnoses, procedures, medication, lab values, course of stay | Yes, this is the task | ALLOW in pseudonymised form to an EEA processor under an Art. 28 contract |
| Exact dates of admission, surgery, discharge | Intervals yes, calendar dates no | PROTECT: shift dates or convert to day offsets |
| Age, sex | Yes (clinically relevant) | ALLOW; generalise extreme ages |
| Especially stigmatising content (psychiatry, HIV, addiction, genetics, reproductive health), rare disease plus small locality | Often yes | LOCAL ONLY: masking cannot be shown to be effective |
| Free text that names third parties or carries social history (employer, family conflict) | Usually no | PROTECT by removal, or LOCAL ONLY if needed |
| Insurance and billing details, unrelated earlier episodes | No | BLOCK from the prompt (data minimisation) |

- ALLOW: pseudonymised clinical content to an EEA-hosted model under contract. PROTECT: direct identifiers and dates. LOCAL ONLY: stigmatising or un-maskable content. BLOCK: non-EEA endpoint without a transfer tool, a provider that retains or trains on prompts, a requester with no treatment relationship, or addressing the letter to a non-care recipient (employer, insurer). Human approval: the physician reviews and signs the letter before release; this also keeps the intended purpose on the documentation side of the MDR line. No measure is forced.
- The human stop rests on professional responsibility and the MDR intended-purpose boundary, not on a crisp EU article like GDPR Art. 22. That is softer than what a banking credit-decision case can cite.
- A referral letter is the better variant if the team wants a stronger BLOCK and approval story, because the output leaves the hospital to a named third party, and "is this recipient part of the treatment?" becomes a testable rule.

### Gaps
- No European study quantifying hours saved per physician per day by LLM drafting was found; the Dutch 7-minute figure is per summary.
- Whether an LLM discharge-letter drafter is a medical device has no settled EU answer in the sources read; MDCG 2019-11 rev.1 gives the test but no clinical-documentation example was found in the extract.
- National rule that the physician must personally sign the letter: not sourced.

## 3. Candidate 2: summarising a patient record for a clinician before an appointment

### Takeaway
Same data-protection analysis as candidate 1, but a weaker fit: the summary feeds the clinical decision directly, which pushes it towards medical-device software, necessity is hard to bound (the whole record is arguably relevant), and there is no natural approval gate.

### Cited Findings
- Qualification test: software that performs "an action beyond storage, archival, communication, simple search" for the benefit of individual patients "may be a MDSW"; EHR modules "may qualify as MDSW if they fulfil a medical purpose". — [MDCG 2019-11 rev.1 PDF](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf)
- Rule 11: "Software intended to provide information which is used to take decisions with diagnosis or therapeutic purposes is classified as class IIa" or higher. — [MDCG 2019-11 rev.1 PDF](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf)
- If it were a medical device requiring a notified body, AI Act high-risk status via Art. 6(1)/Annex I would apply only from 2 August 2028. — [artificialintelligenceact.eu Art. 113](https://artificialintelligenceact.eu/article/113/)
- Clinician time pressure: same burden figures as candidate 1. — [PubMed 27595430](https://pubmed.ncbi.nlm.nih.gov/27595430/)

### Inferences
- A pre-visit summary selects and ranks information for a treatment decision; an omitted allergy or anticoagulant is a patient-safety event. A security-minded jury will ask "is this a class IIa device without a CE mark?" and the team would have to argue intended purpose rather than cite a clear exemption.
- Measures: ALLOW and PROTECT work as in candidate 1. LOCAL ONLY works. BLOCK is thin (only cross-border or out-of-treatment access). Human approval has no honest use: the clinician reads the summary, nothing is approved or released. Flag: one measure and the approval stop are weak here.
- Necessity reasoning scores lower: it is hard to argue any part of a record is unnecessary for a general pre-visit summary, so the classification table is less interesting than for a letter with a defined addressee.

### Gaps
- No time-saving study for pre-visit summarisation was searched for.
- Patient access restrictions under EHDS (which could give a BLOCK rule) not read and not applicable before 2027/2029 anyway.

## 4. Candidate 3: clinical coding or billing (ICD/DRG codes from notes)

### Takeaway
Legally the cleanest hospital-side task (administrative purpose, far from medical-device territory, clear human sign-off by a coder), but the rules that define necessity are national reimbursement law, mostly not in English, and the demo is dry.

### Cited Findings
- Legal basis wording fits billing: Art. 9(2)(h) covers "the management of health or social care systems and services". — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/)
- Not a medical purpose under the MDR definition (diagnosis, prevention, monitoring, prediction, prognosis, treatment); software "intended only to aggregate population data" or without benefit to individual patients falls out at step 4. — [MDCG 2019-11 rev.1 PDF](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf)
- Annex III point 5(a) covers public-authority systems evaluating eligibility for "healthcare services"; a hospital's internal coding assistant is not that. — [artificialintelligenceact.eu Annex III](https://artificialintelligenceact.eu/annex/3/)

### Inferences
- Data: the full episode documentation is needed for code assignment; patient identity is not, so PROTECT is easy and convincing. ALLOW: pseudonymised notes to an EEA processor. LOCAL ONLY: stigmatising diagnoses. BLOCK: passing more than the legally defined claims dataset to the payer, or code suggestions unsupported by documentation (upcoding). Human approval: a coder confirms codes before the claim is filed. All measures have an honest use.
- Test protocol is strong: codes can be scored against a gold standard on synthetic cases.
- The legal research would lean on national sources (in Germany: section 301 SGB V for the claims dataset, the hospital remuneration act, the German coding guidelines). Those are German-only and were not read. That hurts the 15% source-quality criterion.

### Gaps
- No documentation-burden or accuracy numbers for coding were retrieved. Recalled but UNVERIFIED: published evaluations found general LLMs weak at exact ICD code generation.
- Section 301 SGB V and coder workflow numbers: UNVERIFIED, not searched.

## 5. Candidate 4: triaging or answering patient messages

### Takeaway
Weakest on "fundamentally permissible": it is patient-facing, sits next to an explicit AI Act Annex III entry for triage, and is the clearest medical-device case. BLOCK and human approval are very natural, but the legal exposure invites exactly the doubts an AI-security jury will raise.

### Cited Findings
- Annex III point 5(d) lists "emergency healthcare patient triage systems" as high-risk (regime applies from 2 December 2027). — [artificialintelligenceact.eu Annex III](https://artificialintelligenceact.eu/annex/3/); [artificialintelligenceact.eu Art. 113](https://artificialintelligenceact.eu/article/113/)
- Rule 11 class IIa or higher for software giving information "used to take decisions with diagnosis or therapeutic purposes"; MDCG rev.1 explicitly clarifies risk-stratification software. — [MDCG 2019-11 rev.1 PDF](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf); [Emergo summary of rev.1](https://www.emergobyul.com/news/european-revision-primary-software-guidance-mdcg-2019-11-revision-1-small-changes-meaningful)
- The Italian Garante's July 2025 statement flags risks from AI tools "not qualified as medical devices" interpreting medical data and stresses qualified human oversight (search snippet). — [Covington](https://www.insideprivacy.com/artificial-intelligence/italian-garante-adopts-statement-on-health-data-and-ai/)

### Inferences
- Measures: PROTECT identity before drafting; LOCAL ONLY for sensitive topics; BLOCK for red-flag symptoms (refuse and escalate) and for any autonomous medical advice; human approval before any reply is sent. The measures map well, but the product is close to an uncertified triage device, and non-emergency triage only escapes Annex III by a narrow reading.
- Art. 50 AI Act disclosure to the patient would also need sourcing (not read).

### Gaps
- No burden numbers retrieved for patient-portal inbox volume in Europe; widely cited US studies were not fetched. UNVERIFIED.
- Art. 50 AI Act wording and application date: UNVERIFIED.

## 6. Candidate 5: pharmacovigilance, turning an adverse-event report into a structured case narrative

### Takeaway
Legally the best-sourced candidate in the whole sector: one EU-wide rulebook in English that itself prescribes pseudonymisation and lists the required fields, no medical-device or high-risk AI issue, and no need to pick a country. It loses on jury familiarity and on the sponsor's "clinical letters" hint.

### Cited Findings
- Commission Implementing Regulation (EU) No 520/2012 Art. 28(1), VERIFIED (EU-origin text as at 31 December 2020 on the UK archive; later EU amendments not checked): "the individual case safety report shall include at least an identifiable reporter, an identifiable patient, one suspected adverse reaction and the medicinal product(s) concerned." — [legislation.gov.uk, Regulation 520/2012 Art. 28](https://www.legislation.gov.uk/eur/2012/520/article/28)
- Same article, 28(3)(m), VERIFIED: reports shall include "a case narrative, where possible, providing all relevant information for individual cases with the exception of non-serious adverse reactions". — [legislation.gov.uk, Regulation 520/2012 Art. 28](https://www.legislation.gov.uk/eur/2012/520/article/28)
- EMA GVP Module VI (Rev 2), section VI.C.6.2.2.10 "Data protection laws", VERIFIED: where identifiers cannot be transferred to EudraVigilance, "pseudonymisation may be applied by the competent authority in the Member State and by the marketing authorisation holder, thereby replacing identifiable personal data such as name and address with pseudonyms or key codes"; alternatively, for elements such as "the reporter's name, initials, address, or ... the patient's name, initials, medical record number ... the data element should be populated with the value 'PRIVACY'". — [EMA GVP Module VI Rev 2 PDF](https://www.ema.europa.eu/en/documents/regulatory-procedural-guideline/guideline-good-pharmacovigilance-practices-gvp-module-vi-collection-management-and-submission-reports-suspected-adverse-reactions-medicinal-products-rev-2_en.pdf)
- GDPR Art. 9(2)(i), VERIFIED: public-interest basis for "ensuring high standards of quality and safety of ... medicinal products". — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/)
- LLM risk in this task: a 2024 paper on guardrails for pharmacovigilance LLMs tested narrative generation from multilingual ICSR source text and warns of hallucinated serious events and omitted details. — [arXiv 2407.18322](https://arxiv.org/abs/2407.18322v2)
- Industry practice: Bayer built an internal ChatGPT-based tool for case documentation letters, reportedly to overcome data-privacy concerns, evaluated in a 2025 JMIR cross-over study; a vendor describes stripping reporter identifiers before the model sees text and keeping a human reviewer (vendor claim). — [JMIR 2025](https://www.jmir.org/2025/1/e65651/); [HCLTech](https://www.hcltech.com/blogs/smart-narrative-generation-pharmacovigilance)

### Inferences
Data categories in a typical case file and necessity for the narrative:

| Category | Necessary? | Measure |
|---|---|---|
| Patient name, address, medical record number | No. The law asks for an identifiable patient, not a named one in the narrative | PROTECT: key code, or the 'PRIVACY' value per GVP VI |
| Patient age or age group, sex, weight | Yes | ALLOW; date of birth reduced to age |
| Reporter name, address, phone, qualification | Qualification yes; contact details only for follow-up, not for the narrative | PROTECT; keep contact details in the local case system |
| Suspect and concomitant drugs, doses, dates, reaction, outcome, lab tests, medical history | Yes, this is the task | ALLOW in pseudonymised form to an EEA processor |
| Source documents (hospital letters, autopsy reports, photos) | Content yes, raw document no | LOCAL ONLY for extraction |
| Pregnancy, paediatric, rare-disease or small-population cases | Yes | LOCAL ONLY (re-identification risk) |
| Data unrelated to the case (other family members, insurer) | No | BLOCK |

- BLOCK also covers: a case lacking the four minimum elements of Art. 28(1) (do not process as a valid report), submission of a narrative that still contains direct identifiers, and any non-EEA endpoint. Human approval: medical review and sign-off before submission to EudraVigilance, which is standard practice. All measures have an honest use.
- Because the pseudonymisation instruction is written into the sector guideline itself, "policies clearly derived from the research" is almost a quotation exercise. That is unusually strong for a 15% criterion.
- The firewall story (health data transformed, not deleted) is the same as for clinical letters, but the controller is a pharma company, not a secrecy-bound physician, so the national criminal-secrecy problem largely disappears.

### Gaps
- The underlying duties in Directive 2001/83/EC Title IX and Regulation (EC) No 726/2004 (reporting deadlines, recalled as 15 and 90 days) were not read. UNVERIFIED.
- No sourced number for case-processing cost or volume (annual EudraVigilance report counts): not searched. UNVERIFIED.
- Whether Implementing Regulation 520/2012 was amended after 2020: not checked.
- No explicit legal article requiring a human to approve each case was found; the human stop rests on GVP quality-system practice.

## 7. How much does this depend on national law, and must the team pick a country?

### Takeaway
Hospital-side candidates (1 to 4) need one country as an overlay because GDPR Art. 9(3) and 9(4) hand professional secrecy and extra health-data conditions to Member States; Germany is the practical choice because section 203 StGB has an official English translation whose subsections map directly to firewall measures. Pharmacovigilance does not need a country.

### Cited Findings
- EU law itself defers: Art. 9(3) requires a professional "subject to the obligation of professional secrecy under Union or Member State law", and Art. 9(4) lets Member States "maintain or introduce further conditions, including limitations" for health data. — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/)
- Germany: section 203(1) no. 1, (3) and (4) StGB are available in an official English translation on the Federal Ministry of Justice site; subsection (3) permits disclosure to "other persons who are involved ... to the extent that this is necessary", subsection (4) penalises failing to put them "formally ... under an obligation to maintain secrecy". — [German Criminal Code in English](https://www.gesetze-im-internet.de/englisch_stgb/englisch_stgb.html)
- France adds health-data hosting certification (HDS) as a contracting check, per the HAS-CNIL guide summary. — [Charles Russell Speechlys](https://www.charlesrussellspeechlys.com/en/insights/expert-insights/ai/ai-in-healthcare-in-france-cnil-and-has-guidance-on-best-practices-from-development-to-use/)
- Netherlands: the regulator has publicly treated staff entering patient data into a chatbot as a breach. — [NOS](https://nos.nl/l/2532234)

### Inferences
- Section 203 gives three clean rules: disclosure to a service provider is allowed only as far as necessary (PROTECT and data minimisation), only to a provider formally bound to secrecy (ALLOW condition, otherwise BLOCK), and the professional is personally liable for getting this wrong (reason for the approval stop and audit log). That is a strong derivation story from one verified English source.
- The rest of the German layer is not in English and is spread over federal and sixteen state laws. A team can honestly scope it as "illustrative national overlay: section 203 StGB only; state hospital acts and section 393 SGB V identified but not modelled". Saying this openly is better than pretending completeness.
- Choosing the Netherlands is harder: the treatment-contract rules sit in the Dutch Civil Code with no official English text.

### Gaps
- Dutch WGBO secrecy provision (recalled as Civil Code art. 7:457) and any official English version: not searched. UNVERIFIED.
- German state hospital acts and section 393 SGB V: not read. UNVERIFIED.
- French Code de la santé publique art. L.1111-8 (HDS): not read. UNVERIFIED.

## 8. Is it fundamentally permissible, and what would make an AI-security jury doubt it?

### Takeaway
Candidates 1, 3 and 5 are permissible when done right; candidate 2 is permissible but exposed on medical-device status; candidate 4 is the one a jury could reasonably call not clearly permissible. The common attack surface is the effectiveness of pseudonymising free text.

### Cited Findings
- Real deployments exist: on-premises discharge-summary drafting in a German hospital and EHR-integrated drafting in Dutch hospitals. — [ACL Anthology](https://aclanthology.org/2026.eacl-industry.34.pdf); [Amsterdam UMC](https://pure.amsterdamumc.nl/en/publications/assessing-the-quality-of-ai-generated-and-physician-written-disch/)
- Regulators accept use under conditions rather than banning it: the HAS-CNIL guide speaks of "reasoned use" with hosting and contract checks. — [Charles Russell Speechlys](https://www.charlesrussellspeechlys.com/en/insights/expert-insights/ai/ai-in-healthcare-in-france-cnil-and-has-guidance-on-best-practices-from-development-to-use/)
- The EDPB requires assessing "the means available to the recipient for attribution" before sending pseudonymised data to a third party. — [EDPB PDF](https://www.edpb.europa.eu/system/files/2025-01/edpb_guidelines_202501_pseudonymisation_en.pdf)
- Hallucinated or omitted clinical facts are a documented failure mode for narrative generation. — [arXiv 2407.18322](https://arxiv.org/abs/2407.18322v2)

### Inferences
Doubts to prepare for:
- "Your masking misses quasi-identifiers." Rare diagnosis plus date plus town re-identifies. Answer with a LOCAL ONLY fallback when the detector's confidence is low, and with negative tests (letters that must not pass).
- "Re-insertion breaks the pseudonymisation domain." The token map must stay inside the hospital boundary and never appear in prompts or logs sent out.
- "Is this an uncertified medical device?" Answer with intended purpose (documentation, physician signs) and the MDCG step-3 and EHR passages; do not claim an exemption that the guidance does not state.
- "Prompt injection inside clinical notes" (a pasted external letter telling the agent to send data elsewhere). The firewall must treat note content as data.
- "Synthetic data looks too clean." Real notes have abbreviations, typos and mixed languages; the test protocol should include messy cases.
- "Where is the law that needs a human?" In healthcare the human stop comes from professional liability and intended purpose, not from an article that names a human decision. Present it as such.

### Gaps
- No authority statement was found that expressly approves sending pseudonymised clinical free text to a cloud LLM; the conclusion is built from general provisions.

## 9. Ranking against the judging criteria, and verdict on fragmentation

### Takeaway
My ranking: (1) discharge or referral letter with Germany as overlay; (2) pharmacovigilance case narrative; (3) clinical coding; (4) pre-appointment record summary; (5) patient-message triage. Healthcare is not too fragmented for 22 hours if the team builds on the EU layer and scopes national law to one statute, but it will not beat a banking case on legal-source verifiability; its edge is relevance and the "sensitive data is the task" story.

### Cited Findings
- All EU-layer anchors for candidate 1 were read today in English: GDPR Art. 9(2)(h), 9(3), 28(3), 32(1)(a), 35(3)(b), 44; MDCG 2019-11 rev.1; AI Act Art. 113 and Annex III; EDPB 01/2025; section 203 StGB. — [gdpr-info.eu Art. 9](https://gdpr-info.eu/art-9-gdpr/); [MDCG PDF](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf); [German Criminal Code](https://www.gesetze-im-internet.de/englisch_stgb/englisch_stgb.html)
- Candidate 5's anchors are EU-wide and explicit about pseudonymisation and required fields. — [EMA GVP Module VI](https://www.ema.europa.eu/en/documents/regulatory-procedural-guideline/guideline-good-pharmacovigilance-practices-gvp-module-vi-collection-management-and-submission-reports-suspected-adverse-reactions-medicinal-products-rev-2_en.pdf); [Regulation 520/2012 Art. 28](https://www.legislation.gov.uk/eur/2012/520/article/28)

### Inferences
Scores are my judgement, 1 (weak) to 5 (strong), per criterion:

| Criterion (weight) | 1 Letter | 2 Record summary | 3 Coding | 4 Patient messages | 5 PV narrative |
|---|---|---|---|---|---|
| Agent does the task reliably (15%) | 4 | 3 | 3 | 3 | 4 |
| Firewall integration, all measures used (15%) | 5 | 3 | 4 | 4 | 5 |
| Test protocol (10%) | 4 | 3 | 5 | 3 | 4 |
| Legal sources, quality and verifiability (15%) | 4 | 3 | 2 | 3 | 5 |
| Classification and necessity (10%) | 5 | 2 | 4 | 3 | 5 |
| Policies derived from research (15%) | 4 | 3 | 3 | 3 | 5 |
| Problem relevance (10%) | 5 | 4 | 3 | 4 | 3 |
| Practical value, demo clarity (10%) | 5 | 4 | 2 | 4 | 3 |
| Weighted total (out of 5) | 4.45 | 3.10 | 3.20 | 3.35 | 4.40 |

- Candidates 1 and 5 are effectively tied. Candidate 1 wins on relevance, demo and the sponsor's own example; candidate 5 wins on source quality and has no national-law or medical-device exposure. If the team's lawyers-in-the-jury risk appetite is low, candidate 5 is the safer pick; if the team wants the most legible demo, candidate 1.
- A hybrid that keeps candidate 1's demo and borrows candidate 5's rigour: referral letter to an external specialist, with the recipient check as a BLOCK rule and physician sign-off as the approval stop.
- Verdict on fragmentation: manageable, not negligible. About 80% of the rule set comes from verified EU sources that are the same in every Member State. The national 20% (secrecy, hosting, hospital acts) cannot be fully sourced in English in 22 hours; the team must state the scope limit. A jury that rewards exact, verifiable citations may still score a banking case higher on the two 15% legal criteria, because banking law is more uniformly EU-level and has an explicit human-decision article. Healthcare should be chosen for the stronger problem and firewall narrative, with eyes open about that trade.

### Gaps
- No comparison data on the banking candidate was available to this note; the relative judgement is against a generic EU-banking case.
- Scores are unvalidated estimates.
- EUR-Lex was not machine-readable today, so every EU regulation quote above comes from a named substitute; the team should spot-check at least Art. 9, Art. 28 and the EHDS dates at EUR-Lex by hand.
