# Dossier pitch deck

Six slides for three minutes on stage (seven once the demo clip is there), then seven backup slides for questions. Rebuilt on 21 Nov 2026 so that the pictures are the product: the slides render the app's own file component from `web/src`, fed with one recorded run.

## Present it

Open `dossier-deck.html` in Chrome (double-click). It is one self-contained file and needs no internet and no server. The demo clip is the only separate file: `demo.mp4` next to it (or in `public/`).

| Key | What it does |
|---|---|
| Right arrow, Space | Next. One press per slide; the tests slide takes three |
| Left arrow | Back |
| F | Full screen |
| S | Speaker view in a second window: notes, next slide, timer |
| Esc or O | Overview of all slides |
| `#/7` after the address | Jump straight to a slide (counted from 0) |

| Slide | Seconds | What is on it |
|---|---|---|
| Cover | 5 | Logo; the line builds word by word |
| Problem | 20 | The law's sentence; seven real rows of the file, four light up: religion, union, health, health |
| Every row through BRANE | 25 | The whole recorded read: 35 real rows cross the BRANE line in the order BRANE answered and pile into four outcomes; counters end at 16, 12, 1, 6 |
| Demo clip | 45 | Plays by itself. If there is no `demo.mp4`, this slide is taken out of the deck |
| One row, law to setting | 25 | The real pharmacy row, the law in EU, DE and NL, the BRANE setting, then BRANE's own answer |
| Tests | 30 | Press 1: 16 of 23 do not pass on an open policy. Press 2: the grid flips, 23 of 23 pass. Press 3: the night BRANE let a name through |
| Value and close | 15 | 30 to 45 seconds, 170 hours a year, the closing line |
| Backup (7) | | How it works, the rules table, sources, the incident in full, the worked example, next steps, limits |

Stage slides show only the mark and the page number in the footer; the sources for every stage slide are in the table below and on the backup slides.

`dossier-deck.pdf` is a backup: a picture of each slide and each press in its finished state (15 pages). It does not update by itself.

## Online

Live at https://dossier-deck.vercel.app (Vercel project `dossier-deck`, production, deployed 21 Nov 2026 14:08). It is public: anyone with the link can open it. The page asks search engines not to index it.

To publish a new version, build, then deploy a folder that holds the deck as `index.html` (and `demo.mp4` once it exists):

```bash
pnpm build && rm -rf /tmp/dossier-deck && mkdir /tmp/dossier-deck && cp dossier-deck.html /tmp/dossier-deck/index.html && cp demo.mp4 /tmp/dossier-deck/ 2>/dev/null; cd /tmp/dossier-deck && vercel link --yes --project dossier-deck && vercel deploy --prod --yes
```

## The demo clip

Made by another session from `demo-brief.md`. The deck looks for `demo.mp4` beside `dossier-deck.html`, then for `public/demo.mp4`. No rebuild is needed when the file arrives; reload the page.

## Change it

```bash
pnpm install
```

```bash
pnpm dev
```

```bash
pnpm build
```

`pnpm dev` serves it on http://localhost:4310. `pnpm build` writes `dist/index.html` and copies it to `dossier-deck.html`.

- `index.html`: the slides. `src/deck.css`: the look. `src/main.js`: starts reveal.js and plays the clip.
- `src/islands.tsx`: the React pieces. They import `ApplicationFile` and the run state from `web/src` (read only) and use the app's React, Motion and Tailwind theme, so `web/node_modules` must be installed. Nothing in `web/` was changed.
- `src/data/run.ndjson`: the app's own event stream for one real read of file KA-2026-11873 through BRANE (21 Nov 2026, 29.5 s, 35 rows: 16 sent as typed, 12 details replaced, 1 bank's own AI only, 6 no AI reads). `ask.ndjson`: the refused "Should we reject this applicant?" from the same session.
- Libraries: reveal.js 6 (slides, keys, speaker view), Motion (the app's own copy), Geist from Fontsource, Vite with Tailwind and vite-plugin-singlefile.

## What is real on the slides

- Slides 2 and 4: the app's `ApplicationFile` component showing rows of the synthetic file. On slide 4 the mark "No AI reads this" is BRANE's recorded answer for that row. The red frames and the words "religion", "union", "health" on slide 2 are the deck's annotation, not the app.
- `src/img/proof-card.png` and `src/img/file-marks.png`: captures of the running app on 21 Nov 2026.

## Every claim and the file behind it

| Slide | Claim | Where it comes from |
|---|---|---|
| 1 | Team 12, Gruppe Kalinin; MAIN AI Hackathon, Maastricht; AI-Z track | `README.md` line 5 |
| 2 | "That information shall not include special categories of data"; applies from 20 Nov 2026 | Directive (EU) 2023/2225 Art. 18(3), 48(1); `docs/legal/sources-verified.md` items 12, 13 |
| 3 | 35 rows; 16 sent as typed, 12 details replaced, 1 bank's own AI only, 6 no AI reads; 29.5 seconds | `src/data/run.ndjson` (the app's `done` event: `counts`, `totalMs`) |
| 2 | The rows and what they reveal | `data/synthetic/ka-2026-11873-de.txt`; rules R4, R8 in `evidence/policy_matrix.csv` |
| 4 | Pharmacy row refused; rule R8; EU, DE, NL sources; Dutch ban as policy choice; tests E4, E6, E7 | `policy/policy.json` rules R4, R8; `evidence/policy_matrix.csv`; the mark is from `src/data/run.ndjson` |
| 4 | `SPECIAL_CATEGORY_PAYMENT = refuse` | `policy/policy.json`, `brane.semanticCategories` |
| 5 | Open policy: 16 of 23 do not pass; 15 fail, E6 did not finish (HTTP 502); which tests | `evidence/open-baseline/test_evidence_run.csv` |
| 5 | 23 of 23 pass on policy-v7; three runs, same verdict and route | `evidence/test_evidence_run.csv`, `evidence/repeat_runs.csv` |
| 5 | 7 mandatory, 7 edge, 9 agent tests; raw headers kept | `evidence/test_evidence_run.csv`, `evidence/raw/` |
| 5 | T2 at 02:01:08 UTC: redacted true, EMAIL,PHONE, "Lisa Becker" readable; twice that night; the guard; test A9 | `evidence/incident-2026-11-21-0200utc/README.md`, `T2.json` |
| 6 | 30 to 45 seconds; 35 rows | `README.md`, "Run it"; five reads on 21 Nov took 29.5 to 42 s |
| 6 | 170 hours a year per minute saved; 1% share; 20% of files | `docs/pitch/business-case.md`, "A worked example" |
| 7 | How it works; fail closed; decision request refused | `README.md`; tests T5a, T5b, E3, A3 |
| 8 | Six rows of the rulebook | `evidence/policy_matrix.csv`; `docs/legal/research.md` section 3 |
| 9 | Sources per jurisdiction; 23 official links; Germany on time, Netherlands not | `policy/policy.json`; `docs/legal/national-de-nl.md` |
| 10 | The incident in full | `evidence/incident-2026-11-21-0200utc/README.md` |
| 11 | 5.03 million, 50,300, 10,060, about 170 hours | `docs/pitch/business-case.md` |
| 12 | Three next steps; none built | `docs/pitch/pitch-script.md`; `docs/roadmap.md` |
| 13 | Each limit | `README.md`, "Honest limits" |

## What could not be verified, or is softer than it looks

- **5.03 million loans.** Opened at the source on 21 Nov 2026 (onvista, dpa-AFX, 2 Sept 2025). The article attributes the figure to SCHUFA but does not name "Kredit-Kompass 2025", so the slides say "SCHUFA figure".
- **The 1% share and the 20%** are the team's assumptions and the slides say so. The McKinsey page behind the 20% reasoning timed out, so it is not cited.
- **EBA "41% of banks"** is not on a slide: the figure sits in a chart that could not be read as text.
- **Dutch bill 36924** was in the Senate when read on 20 Nov 2026. Recheck https://www.eerstekamer.nl/wetsvoorstel/36924_implementatiewet_herziene before saying it on stage (backup slide 9).
- **"23 official links"** is a count of distinct URLs in the rulebook, not a claim that every sentence was checked; `docs/legal/research.md` section 12 lists what was not verified.
- **Slide 5, press 3.** The record shown is the first phase (T2 at 02:01:08 UTC). For the second phase the write-up says T2 and T3 failed again, without header values.
- **The run on the problem, BRANE and law slides is one recorded read.** BRANE's detectors vary a little between runs, so a live read can mark a row differently.
- **Context7 was not available** (it needed sign-in), so reveal.js, Motion and Tailwind were checked against the installed packages and by building, not against Context7.
- **The demo clip** is not in this folder yet. Until it is, the demo slide is left out and the deck has 13 slides.
