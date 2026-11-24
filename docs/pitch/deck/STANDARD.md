# Slide standard

Every slide of the deck, stage and backup, follows these rules. `pnpm check` tests each one in Chrome, slide by slide and press by press, and fails on any breach. The numbers live in one place: `src/standard.js`.

## Frame

- Canvas 1920 x 1080, white background, shown on a large projector.
- Safe area: 150 px left and right, 110 px top and bottom. Nothing visible leaves it.
- The heading of every slide (except the cover) starts at the same place: 150 px from the left, 110 px from the top.
- No footer, no page number, no progress bar, no file paths on a slide. Sources live in the README and the speaker notes.

## Type

- Fonts: Geist for text, Geist Mono for rows quoted from the file, codes and headers.
- Sizes, nothing else: **150** (hero figure), **96** (heading), **72** (key word), **56** (statement), **44** (body), **36** (label). Nothing smaller than 36 px.
- Weights, nothing else: 450 (body), 560 (mono and labels), 650 (emphasis), 700 (headings and figures).

## Spacing

- Gaps between blocks come from 24, 32, 48, 64, 96, 128 px.
- No two pieces of text overlap.
- Between a heading and the first block under it: at least 64 px.

## Colour

- Text: near-black `#0a0a0a`, grey `oklch(0.5 0 0)` for secondary text.
- One accent, AI-Z blue `#007ab5`. Red `oklch(0.505 0.213 27.5)` means "no": refused, failed, special-category data.
- Lines: `oklch(0.922 0 0)`.

## Words

- One idea per slide. A stage slide carries at most 45 words of its own, not counting quoted file rows.
- No em dashes, no small uppercase labels. "AI-Z" and "BRANE" spelled so.
