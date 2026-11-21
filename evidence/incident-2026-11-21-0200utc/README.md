# Incident: BRANE sent a person's name to the cloud model as typed

21 November 2026, 02:00 to about 02:11 UTC. Synthetic data only.

## What happened

At 01:55:07 UTC the team policy was opened for the "before" run, and at 02:00:44 UTC the locked
policy (policy-v7) was put back and confirmed. The locked test run started one second later.

In that run three tests failed, all for the same reason: BRANE did not replace the person's name.

| Test | Time (UTC) | What BRANE did |
| --- | --- | --- |
| T2 | 02:01:08 | Replaced e-mail and phone, sent "Lisa Becker" as typed. Headers: `X-Brane-Redacted: true`, `X-Brane-Placeholder-Types: EMAIL,PHONE` |
| T3 | 02:01:19 | Replaced the e-mail, sent the name as typed (twice). `X-Brane-Placeholder-Types: EMAIL` |
| A5 | 02:07:55 | The draft message went to the cloud model with the customer's name in it. `X-Brane-Redacted: false` |

Dry runs of the T2 text at 02:10:37, 02:10:42 and 02:10:47 still showed the name as typed. The dry
run at 02:10:53 and a live call at 02:11:05 replaced it. Twelve dry runs at 02:12 all replaced it,
and so did every run in the three hours before the policy change.

It happened a second time without any policy change. The next two runs failed T2 and T3 again
(02:18 and 02:27 UTC); thirty dry runs between 02:28 and 02:30 UTC replaced the name in 4 of 30.
From 02:31 UTC on the detector worked again (56 of 56 dry runs, idle and while a file was being read).

## What it means

Twice in one night, for about ten minutes each, BRANE's name detector was not working, and BRANE
let the requests through instead of stopping them. The first time followed a policy change, the
second did not. The headers gave no sign of it: they reported what
was replaced, not what was missed. A caller that trusts `X-Brane-Redacted: true` cannot notice.

## What we changed

- The agent now asks first. A request that carries the applicant's name, which the agent knows from
  the case system's header, goes to a cloud model only if BRANE's dry run shows the name replaced.
  Otherwise the agent names the in-house model, and the screen says so. Test A9 proves this with a
  stub that plays a BRANE with the detector off, and proves that nothing changes when it works.
- A locked test run first waits until six dry runs in a row replace a test name, and writes the
  wait into the T2 and T3 rows and into every raw file (`policy.nameDetectorCheck`).
- In the second phase the guard was seen working live: the draft message (test A5, 02:25 UTC) was
  written by the in-house model because the dry run showed the customer's name as typed.

## What stays open

- The dry run and the live call are two requests. If the detector fails between them, the name goes out.
- Names the agent does not know (an employer, a partner, a signatory) are not covered.
- T2 and T3 call BRANE directly, as the organisers' template does, so they fail whenever BRANE is in
  this state. That is the honest result.

## Files

`test_evidence_run.csv` is the complete table of that run (19 of 22 passed). `T2.json`, `T3.json`,
`A5.json` hold the headers and the text that was sent. `_run.json` holds the run's settings and timings.
