# Design system

How the app looks and behaves, as built on 20 Nov 2026 and running on the real agent (every model call through BRANE). It records decisions Gleb made; it does not invent new ones. Strategy is in [PRODUCT.md](PRODUCT.md); Gleb's own corrections are in [docs/design/taste.md](docs/design/taste.md) and win over anything here.

## Rule zero

Assemble from existing, human-made parts. Components come from shadcn/ui and AI Elements, icons from Lucide, colours from shadcn's theme, fonts from Vercel. Nothing is hand-drawn where a component exists.

## Structure

Three parts, each with one job:

| Part | What it holds | Why it is there |
|---|---|---|
| Applications log (sidebar) | Applications from the portal, grouped: waiting for you, new, signed off. Rules and Activity at the bottom. | Where work arrives and where it stands |
| Application pane | The record's reference, date and country, then the file in sections, one row per passage the agent sends, then the documents on file. Marks on passages the AI could not use as typed. | The source, with the proof on the text itself |
| Agent pane | Steps, analysis, decision basis, a suggested next step, the questions asked and their replies, and last the sign-off; the ask field is pinned below. | Everything the agent produced or can do. The sign-off is last so it never scrolls away above the conversation |

The top strip holds only the applicant's name and the status. The two panes are resizable and each can be hidden; a "Show" button appears in the top strip while one is hidden. Below 768px the panes stack, agent first.

## Components

- Layout: `sidebar` (inset variant), `resizable`, `separator`.
- Content: `card` (size sm inside the agent pane), `table` (Rules, Activity), `badge`, `avatar`, `skeleton`, `tooltip`, `textarea`, `button`, `sonner`.
- Agent: AI Elements `chain-of-thought` (steps), `confirmation` (sign-off), `message`, `prompt-input`, `suggestion`, `shimmer`.

Components are used unmodified. One vendored file was touched: stale type annotations were removed from `confirmation.tsx`.

## Colour

shadcn "neutral" theme, light only, exactly as shipped (`web/src/app/globals.css`). No accent colour has been chosen yet. Colour carries meaning in one place only: the "Not sent" mark uses the theme's destructive tone.

## Type

Geist for everything; Geist Mono only for placeholder names such as `PERSON_REF_1`.

| Use | Class | Size |
|---|---|---|
| Applicant name, screen title | `text-base font-semibold` | 16 |
| Body, values, buttons | `text-sm` | 14 |
| Meta, marks, citations | `text-xs` | 12 |

## Spacing and shape

Tailwind's spacing scale and shadcn's radii, untouched. Pane padding is 16 (24 from `md`); cards in the agent pane sit 16 apart.

## What the marks say

| Outcome | Words on the mark | Badge variant |
|---|---|---|
| Sent as typed | no mark | none |
| Replaced by a placeholder | Hidden from the AI | secondary |
| Read by the in-house model only | In-house only | outline |
| Never sent | Not sent | destructive |

Hovering a mark gives the rule and the law for the application's country. In a passage marked "Hidden from the AI", the values BRANE swapped for placeholders are shaded with the same grey as the mark and stay fully readable; the hover names the placeholders. Nothing may look like it hides a value that could be revealed.

## Motion

One moment is choreographed: the agent reading a file. Everything else is the components' own defaults.

| Move | What happens | Duration |
|---|---|---|
| Status | The status badge crossfades when it changes | 150ms |
| Reading | The passage BRANE answered for last is lit, then fades | 100ms in, 300ms out |
| Mark | A mark appears on a passage the AI could not use as typed | 180ms |
| Results | Analysis, then decision basis, rise into place | 220ms each, 70ms apart |
| Regroup | The application glides to its new group in the log | 250ms |

All moves ease out, change only transform and opacity, and are switched off when the system asks for reduced motion.

## Voice

Plain words for a loan officer. Outcomes are "hidden from the AI", "not sent", "in-house only". No model names, rule codes or timings on the surface; rule and law appear on hover and on the Rules screen. The agent calculates and points things out; it never rates or recommends. Every reply to a typed request starts with how the agent read it ("Read as a question", "Read as a request to write to the customer", "Read as a request to act"); an action is only offered, and nothing is drafted or sent without a click.

## Not decided yet

Product name, accent colour and logo.
