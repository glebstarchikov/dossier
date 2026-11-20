# Keep the loan agent, add bank statements

**Build the consumer-loan-file agent you already researched, and add bank-statement lines to its input.** Of 18 candidate tasks across banking, HR, legal work and healthcare, one rival is as strong: answering a bank customer's request for a copy of their own data (an "access request"). It is not better by enough to drop the only legal research you have checked at the official source. The add-on fixes the baseline's real weakness: most sensitive data in a loan file can simply be deleted, so the firewall looks like a filter. Statement lines must be read to judge affordability, yet they reveal health, religion and union membership, so they stay local and leave only as neutral totals, which gives all four firewall measures an honest job. Two caveats: the binding credit rule is national law that nobody checked, and credit scoring is on the AI Act's high-risk list, so the agent must never score, rank or recommend.

## One sentence of credit law yields both ALLOW and BLOCK

The Consumer Credit Directive (CCD2), which started applying on **20 November 2026**, the hackathon's first day, says a credit check must rest on "income and expenses" that are "necessary and proportionate", and that this information **"shall not include special categories of data"**, the GDPR's protected list: health, religion, politics, union membership ([CCD2 Art. 18(3) and 48](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023L2225)). EU data-protection regulators warn that "even single transactions can contain special categories", such as a union fee or a church donation, and suggest "technical measures ... preventing the processing of certain data points" ([EDPB Guidelines 06/2020](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_202006_psd2_afterpublicconsultation_en.pdf)). The EU's top court agrees that data revealing a protected trait only indirectly still counts ([C-184/20](https://publications.europa.eu/resource/celex/62020CJ0184)).

The proposed policy follows. Raw statement lines stay **local only**. Plain code sorts them into buckets (income, housing, essentials, debt payments) and the totals are **allowed** out. Names and IBANs are **protected** (pseudonymised). Union, religious, political and medical payees are **blocked**. Human approval has the strongest hook found: where a credit check "involves the use of automated processing", the consumer can demand human intervention ([CCD2 Art. 18(8)](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023L2225)), and a score a lender "draws strongly" on is itself an automated decision ([C-634/21, SCHUFA](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:62021CJ0634)).

Would a bank allow it into production? As a summariser, yes. The AI Act lists AI used "to evaluate the creditworthiness of natural persons" as high-risk, but those duties start on **2 December 2027**, and a system that only performs "a preparatory task" is exempt unless it profiles people ([AI Act, consolidated](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02024R1689-20260727)). The sponsor's recruiting agent sits on the same list, so the loan agent is its banking twin.

## Eighteen candidates, two worth a bank jury's time

Verdicts are judgement, not measured scores.

| Task | Legal problem with a cloud model | Weak spot | Verdict |
|---|---|---|---|
| Loan file plus statement lines | Credit checks may not include protected data, yet statements reveal it ([CCD2](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023L2225)) | High-risk list; national law unchecked | **Build** |
| Loan file alone (baseline) | Same | Sensitive data just gets deleted | Fallback |
| Bank access-request reply | Other people's, staff and money-laundering data must not leak ([GDPR Art. 15](https://gdpr-info.eu/art-15-gdpr/)) | Redaction sits outside the firewall | Runner-up |
| Money-laundering file summary | Revealing that a report exists is forbidden ([Dir. 2015/849 Art. 39](https://publications.europa.eu/resource/celex/02015L0849-20240709)) | AI-specific rules start 10 July 2027 ([Reg. 2024/1624](https://publications.europa.eu/resource/celex/32024R1624)); almost nothing may leave | Third |
| Insurance claims | Health data is the task ([GDPR Art. 9](https://gdpr-info.eu/art-9-gdpr/)) | Legal basis differs per country; not a bank | No |
| Bank complaints and disputes | Free text holds anything; 15-day reply rule ([PSD2 Art. 101](https://publications.europa.eu/resource/celex/32015L2366)) | Generic GDPR; looks like a support bot | No |
| Debt-collection letters | Hardship and health notes ([Dir. 2021/2167 Art. 10](https://publications.europa.eu/resource/celex/32021L2167)) | Thin EU law; BLOCK is forced | No |
| Employee access request | Colleagues' and whistleblowers' identities ([C-487/21](https://publications.europa.eu/resource/celex/62021CJ0487)) | Same task without the bank | Merge into runner-up |
| Whistleblowing intake | Reporter identity must stay with authorised staff ([Dir. 2019/1937 Art. 16](https://www.legislation.gov.uk/eudr/2019/1937/article/16)) | Most data ends up local only; no case law | No |
| Contract review, due diligence | Trade secrets and lawyer secrecy ([Dir. 2016/943 Art. 4](https://www.legislation.gov.uk/eudr/2016/943/article/4)) | Confidentiality law, not data protection | No |
| Workplace investigation summary | Health, conduct and offence data ([GDPR Art. 88](https://gdpr-info.eu/art-88-gdpr/)) | High-risk list, next to recruiting; national labour law | No |
| Sickness-absence cases | Health data is the task ([C-667/21](https://publications.europa.eu/resource/celex/62021CJ0667)) | Almost all national law | No |
| Reference and dismissal letters | Appraisal and dismissal reasons ([AI Act Annex III](https://publications.europa.eu/resource/celex/32024R1689)) | Low value; national rules | No |
| Hospital discharge or referral letter | Patient secrecy ([s. 203 German Criminal Code](https://www.gesetze-im-internet.de/englisch_stgb/englisch_stgb.html)) | Needs one country; clinical notes are hard to mask | Best non-bank |
| Drug side-effect case narrative | EU guideline itself prescribes pseudonyms ([EMA GVP VI](https://www.ema.europa.eu/en/documents/regulatory-procedural-guideline/guideline-good-pharmacovigilance-practices-gvp-module-vi-collection-management-and-submission-reports-suspected-adverse-reactions-medicinal-products-rev-2_en.pdf)) | Pharma, not a bank | Strong law, wrong audience |
| Clinical coding and billing | Full episode notes; identity not needed ([GDPR Art. 9](https://gdpr-info.eu/art-9-gdpr/)) | National billing law, not in English | No |
| Pre-appointment record summary | Whole patient record goes to the model | Possibly an uncertified medical device ([MDCG 2019-11](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=mdcg_2019_11_en.pdf)) | No |
| Patient-message triage | Patient-facing health advice | Beside the AI Act's triage entry ([Annex III](https://artificialintelligenceact.eu/annex/3/)) | No |

## The access-request agent does its best work outside the firewall

Two researchers, working separately, each ranked this task first. The bank "shall provide a copy" of the customer's data without harming "the rights and freedoms of others" ([GDPR Art. 15](https://gdpr-info.eu/art-15-gdpr/)), which regulators read as rendering other people's data "illegible", not refusing ([EDPB Guidelines 01/2022](https://www.edpb.europa.eu/system/files/2023-04/edpb_guidelines_202201_data_subject_rights_access_v2_en.pdf)). In a bank's case, the court held that customers have no general right to the names of staff who viewed their account ([C-579/21](https://publications.europa.eu/resource/celex/62021CJ0579)). It is off the high-risk list and its core law binds directly, with no national text to find.

It still loses on three counts. Its showpiece, the redacted reply, is assembled after the model call, so the firewall does not enforce it; you would write the redaction code your design rules out. Restoring the requester's name while others stay masked needs the firewall to hand back its pseudonym map, and nobody knows whether it does. Its human sign-off is good practice, not law. Switch only if the sponsor confirms the map is available and "local only" runs a usable local model.

## What nobody has verified

**No national law was read.** CCD2 binds Member States, so the rule a bank follows is a national act. Say so in the pitch.

The add-on's sources were read once today, not at EUR-Lex like the baseline's. Links to gdpr-info.eu, legislation.gov.uk and artificialintelligenceact.eu are copies, not the official EU text. The EDPB guideline was written for payment-service providers, so applying it to a lender's credit check is an analogy. Whether a bucket label such as "health spend" is itself protected data is an open argument, so do not create one.

That "preparatory task" covers a loan-file summariser is your reading, not a quote; Commission guidance on the point was not checked. The firewall is also unknown: what "local only" does, what it shows of forwarded text, whether it has an approval feature. No business-case figure is verified for any candidate, so none appears here.

## Conclusion

Strong tasks share one pattern: the law forces sensitive data to be used but changed, not dropped, and names a human who must decide. National law sank most HR and hospital options: a team without a lawyer cannot source it in English overnight. The same logic sends a near-tie to the baseline: your scarce resource is checked law, not code. Tonight, ask the sponsor what "local only" actually does, then re-read the add-on's sources at EUR-Lex.
