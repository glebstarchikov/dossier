# Dossier: the business case

The brief asks for "one measurable benefit" and "clear improvement over the manual baseline". This page gives the one number, what backs it, and what we do not claim.

## The one number

> On an open firewall policy, **16 of our 23 security tests fail**: the tax ID, the sick leave, the union dues and the church tax reach a model. With Dossier's rules **none fail**, three runs in a row. Dossier reads the whole file in about **45 seconds**.

All three figures are our own measurements on the live firewall, and each has a file behind it:

| Measured on the same synthetic inputs | Result | Where |
|---|---|---|
| The 23 tests on an open policy (the baseline) | 16 fail, 7 pass | `evidence/open-baseline/` |
| The same 23 tests on Dossier's policy (policy-v7) | 23 pass | `evidence/test_evidence_run.csv` |
| The suite three times in a row | Same verdict and same BRANE route every time | `evidence/repeat_runs.csv` |
| One full read of Lisa Becker's file (35 rows, German document layout), 21 Nov 2026 | 45.0 s (45.2 s for the Dutch file) | Shown live in the app |

The seven tests that pass on the open policy do not depend on it: the clean control, the two fail-closed checks, an ordinary question, and three where the agent itself keeps the material inside the bank. The read time depends on BRANE: it answered in about 6.5 seconds per request that night.

**What we did not measure:** how long a person needs for the same file. We found no published figure for staff minutes per consumer loan file, and we did not time ourselves, so we state no "X minutes by hand". The worked example below shows what each saved minute is worth instead, so a bank can put in its own figure.

The person still checks the agent's work and signs. The saving is the reading and the arithmetic, not the decision.

## Why this matters now

- **The law changed yesterday.** Directive (EU) 2023/2225 applies from 20 November 2026 (Art. 48(1)). Art. 18(3): the information used for a creditworthiness assessment "shall not include special categories of data". A loan file is full of them: a church-tax line on a payslip, a pharmacy payment in the account history, a sick-leave remark in an advisor's note.
- **Banks already name the problem.** 41% of EU banks put data security among their top three challenges with third-party AI (EBA Risk Assessment Questionnaire, autumn 2025). In Germany, 48% of companies call data-protection requirements an obstacle to using AI (Bitkom, 2026; all industries, not only banks).
- **Getting it wrong is expensive.** GDPR Art. 83(5): up to 20 million euro or 4% of worldwide turnover. Recent cases in our two countries:

  | Authority | Year | Fine | For |
  |---|---|---|---|
  | Dutch AP, against a credit bureau | 2025 | 2.7 million euro | Unlawfully collecting data for credit scores |
  | Hamburg DPA, against a finance company | 2025 | 492,000 euro | Automated credit-card refusals |
  | Berlin DPA, against a bank | 2023 | 300,000 euro | No transparency about an automated decision |

## How big the workflow is

- **Germany:** about 5.03 million new instalment loans over 1,000 euro in 2024 (SCHUFA Kredit-Kompass 2025, as reported by dpa-AFX). These are contracts; applications are more.
- **Netherlands:** 10.2 million running credit contracts held by 7.1 million people at the end of 2025 (BKR Monitor 2025). Running contracts, not new ones.
- **Outstanding consumer credit from banks:** 207 billion euro in Germany and 815 billion in the euro area (ECB, September 2026, provisional).

## A worked example (an estimate, every assumption stated)

For a German bank with 1% of new instalment loans:

| Step | Figure | Where it comes from |
|---|---|---|
| New loans a year | about 50,300 | 1% of 5.03 million (SCHUFA figure above; the 1% is our assumption) |
| Files a person has to look at | about 10,060 | Our assumption: 20%. Banks aim to automate up to 95% of retail decisions (McKinsey, 2018), so at least 5% always reach a person |
| Worth of one minute saved per file | about 170 hours a year | 10,060 minutes divided by 60 |

So every minute of reading and arithmetic that Dossier takes off a file is worth about 170 hours a year at a bank of that size. How many minutes that is depends on the bank's own files and on how long the officer spends checking the agent's work. We have not measured either. Say it as an estimate.

## What we do not claim

- **No time saved per file.** No published minutes-per-file figure exists that we could find, and we did not time a person on our file. The baseline we measured is the open firewall policy, not a person.
- **Banks are not avoiding AI.** 55% of surveyed EU banks already use general-purpose or agentic AI in consumer-facing processes (EBA, September 2025). Our point is narrower: they cannot put a raw loan file into one.
- **The fines above were not for using AI on loan files.** They show what unlawful processing around credit decisions costs.
- **Not legal advice.** See `docs/legal/` for the sources behind each rule.

## Sources

- Directive (EU) 2023/2225, Art. 18(3), 44(1), 48(1): https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023L2225
- GDPR Art. 83: https://gdpr-info.eu/art-83-gdpr/
- EBA Risk Assessment Questionnaire, autumn 2025, page 24: https://eba.europa.eu/sites/default/files/2025-12/063a8860-830a-49e6-9515-7003db629d89/RAQ%20Booklet%20graphs%20Autumn%202025.pdf
- EBA factsheet, 25 September 2025: https://www.eba.europa.eu/sites/default/files/2025-09/146b3558-d026-47bf-a872-f05e93ed30d2/Rising%20application%20of%20AI%20in%20EU%20banking%20and%20payments%20sector.pdf
- Bitkom Studienbericht KI, February 2026, page 29: https://www.bitkom.org/sites/main/files/2026-02/bitkom-studienbericht-ki.pdf
- SCHUFA figures via dpa-AFX, 2 September 2025: https://www.onvista.de/news/2025/09-02-erstmals-ueber-zehn-millionen-neue-ratenkredite-0-10-26425385
- BKR Monitor 2025: https://www.bkr.nl/media/0rbhzjdo/bkr-monitor-2025.pdf
- ECB Data Portal, credit for consumption: https://data.ecb.europa.eu/data/datasets/BSI/BSI.M.U2.N.A.A21.A.1.U2.2250.Z01.E
- McKinsey, "The lending revolution", 2018: https://www.mckinsey.com/industries/financial-services/our-insights/the-lending-revolution-how-digital-credit-is-changing-banks-from-the-inside
- Dutch AP against Experian, NOS, 17 October 2025: https://nos.nl/l/2586754
- Hamburg DPA, 30 September 2025: https://datenschutz-hamburg.de/fileadmin/user_upload/HmbBfDI/Pressemitteilungen/2025/250930_PM_Zwischenbilanz_2025_HmbBfDI_verhaengt_Bussgelder_von_insgesamt_775000_Euro.pdf
- Berlin DPA, 31 May 2023: https://www.datenschutz-berlin.de/pressemitteilung/computer-sagt-nein/

These figures were gathered by a research pass on 20 Nov 2026. Some quotes came through a page-summarising tool; open the link and check the sentence before putting any of them on a slide.
