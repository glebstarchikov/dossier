# Dossier: the business case

The brief asks for "one measurable benefit" and "clear improvement over the manual baseline". This page gives the one number, what backs it, and what we do not claim.

## The one number

> Dossier reads a consumer loan file in **25 seconds**. A person took **X minutes** on the same file. No health, religion, union or tax-ID data reached a model.

**X is ours to measure, tonight.** We found no published figure for staff minutes per consumer loan file, so we do not borrow one. One of us reads Lisa Becker's file by hand with a stopwatch and writes down: the monthly sums, what contradicts what, and which documents are missing. That is what the agent produces. Write the result here before the pitch:

| Measured on the same synthetic file (28 passages) | Time |
|---|---|
| A person, by hand | **X min** (fill in) |
| Dossier, measured on the live firewall on 20 Nov 2026 | 25 s (26.8 s and 24.1 s on the two open files) |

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
| Reading and sums by hand, per file | X min | Our stopwatch measurement |
| With Dossier, per file | 0.5 min of agent time plus 5 min of checking | Our measurement plus our assumption |
| Saved per file | X minus 5.5 min | |
| Saved per year | 10,060 times (X minus 5.5) minutes | |

If X turns out to be 15 minutes, that is about 1,600 hours a year, roughly one full-time person, for a bank of that size. Say it as an estimate.

## What we do not claim

- **No published minutes-per-file figure exists that we could find.** The only baseline we use is our own measurement on our own synthetic file.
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
