# Brief: the short demo clip for the pitch deck

Copy everything below the line into the other session.

---

Make a short, silent screen recording of the Dossier app for the pitch deck. Gleb talks over it live on stage, so it has no voice and almost no text. The whole pitch is three minutes; this clip gets 45 to 50 seconds of it.

## What to hand over

One file: `/Users/glebstarcikov/main-hackathon/docs/pitch/deck/public/demo.mp4`

- 1920 x 1080, 30 fps, H.264 (yuv420p), no audio track, 45 to 50 seconds, under 25 MB.
- Optional: `docs/pitch/deck/public/demo-poster.jpg`, the first frame, same size.

The deck plays the file by itself when its slide comes on (it looks in `docs/pitch/deck/demo.mp4` first, then in `public/`; no rebuild is needed). You do not touch the deck. Write only inside `docs/pitch/deck/public/` and your own scratch folder. Do not commit, push or switch branches; other sessions work in this repo.

## What it shows

The real app at http://localhost:3210, on the synthetic file of Lisa Becker (KA-2026-11873). A real read through BRANE, recorded today. Never a mock-up, never a redrawn screen.

| Seconds | On screen | What Gleb says over it (from `docs/pitch/deck/script.md`, section 4) |
|---|---|---|
| 0 to 5 | Lisa Becker's file, status "New". Slow move down the file: self-disclosure, payslip, statement | (silence, or a breath before the click) |
| 5 to 20 | Click "Read this application". The marks land row by row: "Details replaced", "No AI reads this", "Bank's own AI only". A real read takes 36 to 42 seconds, so speed this part up about 2.5 times | "The marks land as BRANE answers each row." |
| 20 to 28 | Hover the red mark on the pharmacy row ("Rosen-Apotheke"). Hold on the card with BRANE's own headers | (pause on the card) |
| 28 to 35 | The Analysis in the agent pane: the sums, then the first two contradictions | "The sums are plain code: 1,437 euros left each month." "It finds contradictions between the documents." |
| 35 to 42 | Click the chip "Reject?". The reply: refused by BRANE, rule R10 | "We ask it to reject her. BRANE refuses." |
| 42 to 50 | Click "Approve basis". The status changes | "It stays a draft until a person signs." |

## Rules

- Text in the app must be readable from the back of a room: about 22 px or more in the final 1920 x 1080 frame. The app's own text is 14 px, so record a 1280 x 720 viewport at 1.5 times, or zoom into the part that matters. Check by pulling frames out of the finished file and looking at them.
- While any part is sped up, keep a small label in a corner: "Recorded 21 Nov 2026 · read sped up". The clip must never suggest the read takes 15 seconds.
- Captions: none, or at most five words per beat, bottom left, Geist, dark grey on white. No small uppercase labels, no em dashes. The sponsor is "AI-Z", the product "BRANE".
- No frozen frame longer than two seconds. No cropped headings or half-cut buttons. The cursor is visible and moves calmly.
- One take without reloading the page: a reload clears the read and puts the file back under "New".
- Name only what is on screen. The earlier video said "two contradictions" while three were listed; if you add a caption, do not count.
- Do not click "Send to the customer": it writes to the server's outbox. "Approve basis" is fine; it lives in the page and is gone on reload.
- Do not start, stop or restart the server on port 3210. Do not read `.env`. If the app is down, stop and tell Gleb.
- Nothing private in the frame: no bookmarks bar, tabs, notifications, terminal or keys. Synthetic data only.

## What works on this machine

- Headless Chrome through `playwright-core` with `channel: "chrome"` drives the app fine, but Chrome cannot start inside the command sandbox; that one command has to run outside it.
- `ffmpeg` is at `/opt/homebrew/bin/ffmpeg`.
- The rows are `li` elements; a mark is `button[data-slot="hover-card-trigger"]` inside its row; the card is `[data-slot="hover-card-content"]`. The read is finished when the button "Approve basis" appears.
- The existing videos in `docs/pitch/video/` and the review in `docs/pitch/video-review-v6.md` show what went wrong last time (silent stretches, cropped text, a continuity break).

## Done means

The file is at the path above, you have looked at one frame from each beat and the text is readable, and you tell Gleb the exact length and which seconds are sped up.
