# Taste file

The builder's own corrections, each written as a rule a reviewer can check a screenshot or a motion strip against, with the builder's words and where they said them.

## Whole page and coherence

- The screen must look like a real software product, not a document with markup on it. "they look like Word documents with some AI ingested editing" (20 Nov 19:00, chat, on the three HTML directions)
- A build must visibly carry the references it claims. "This doesn't look anything like the references you build" (20 Nov 19:00, chat)
- One font family set, one type scale, one colour set, followed everywhere. "If we have a font, that we follow it. If we have certain like sizes of font, we follow it. If we have certain colors, we follow it" (20 Nov 19:00, chat)

## Sections and layout

## Type

- Fonts are distinctive but suited to the product, not the usual defaults. "some not really like much used, but really suiting fonts, because that's very important in product design" (20 Nov 19:00, chat)

## Colour

## Pictures

## Motion and interaction

- Motion is a first-class part of the design, built on an established library. "motion design is a very important thing. Also, lots of libraries out there. Just we need to select the right one" (20 Nov 19:00, chat)
- Interactions come from proven libraries first; hand-built only where none fits. "beautiful interactions with elements that should be also library, or ... if there is no library that would fit, then we design this ourselves" (20 Nov 19:00, chat)

## Process

- Previews are built in the real stack (Next.js) with real component libraries, never as static HTML mock-ups. "I would encourage you to build something with Next.js already" (20 Nov 19:00, chat)
- Use well-proven components and icons. "the regular, uh, already many times used great components, icons" (20 Nov 19:00, chat)
- Automated checks guard the look: anti-AI-pattern checks and spacing checks. "we write anti-AI checks, and of course we need spacing checks, and that everything is coherent" (20 Nov 19:00, chat)

## Added 20 Nov, evening

- The screen is for a bank loan officer; it must not read as developer software. "why does it look like developer software? And do you know who will use this?" (20 Nov 19:55, chat, on the first Next.js build)
- Never crowd the screen: one clear focus, the rest one click away. "it's overcrowded, messy ... the layout is not clear at all. You can't understand what's happening here" (20 Nov 20:05, chat)
- The layout must hold at every window size; overlapping text is a failure. "I made the window a bit smaller, and now text overlaps" (20 Nov 20:05, chat)
- It is one product with one screen, not two modes for two audiences. "Why do you think we needed two versions in the first place? It's a product, right?" (20 Nov 20:12, chat)
- Feel: Mercury or Ramp. Hero: what the bank holds next to what the AI saw. Density: one thing at a time. (picked from options, 20 Nov 20:10)

## Added 20 Nov, night

- The agent is the product and must be the main surface; it may never be something you have to find. "it's not clear how to open the agent, and here the agent is not the main product. However, it is the main product." (20 Nov 20:00, chat, on the list-and-side-panel build)
- No invented logo or product name; the logo is made together, later. "what is this fucking logotype? Did I ask you to develop a logotype?" (20 Nov 19:00, chat)
- Nothing may look like it hides a value you could reveal. "You shouldn't show anything, but you designed it this way that it like you wanted to show something." (20 Nov 19:05, chat, on the black bars)
- One control gets one state indicator. "It gets this circle around it, then a dot, then an underline." (20 Nov 19:00, chat, on the tabs)
- Product register only: no editorial page layouts for something used every day. "the editorial style is not what you use in products that you use every day." (20 Nov 19:05, chat)
- Build from existing, human-made parts: components, icons, colour palettes, fonts. "I don't think you should build something yourself ... we go for existing components because they are built by humans" (20 Nov 19:20, chat)
- The design is chosen per project; taste is minimalism and attention to detail. "I like minimalism. I like attention to details" (20 Nov 19:40, chat)
- The product must be personalised, not stock. "we need to personalize that" (20 Nov 20:00, chat)
- Agreed for this project (20 Nov): light theme; Geist; references Mercury live demo, Ramp bill flow, Cursor agent screen, shadcn product examples; agent-first structure; a request box for the agent. (An early idea of showing hidden values as dots was dropped: nothing may look like it hides a value that could be revealed.)

## Added 20 Nov, late evening

Gleb's corrections and decisions after the first working screen, in his words where quoted.

- The top strip held too much: "it just reads like everything is just in one place because we weren't able to find another place for it." Record facts moved into the application pane.
- Panes must be adjustable: "I can't close agent and see the application full size." Application and agent are separate, resizable, each can be hidden.
- "Every element should have a reason behind it, like where it stands"; the layout must not be overwhelming.
- A dedicated "draft a message" feature is "too specific". The agent should be proactive and connected "like all agents now do", and the design should serve that in general.
- The agent must still "just answer simple questions"; whether a request is a question or an action "should be agent's judgment, and it should be clear."
- The sign-off must not "get lost in the flow of conversation". It is the last item in the agent pane.
- The three marks were not clear to him. Renamed to "Details replaced", "Bank's own AI only", "No AI reads this".
- The file looked thin next to the analysis: "the real ones will have much more data points". Sample files gained payslips, account history and a credit bureau entry.
- Name: Dossier (picked over Vorlage and Countersign).
- Accent: "just take the accent colour from their website" (AI-Z's button blue, #007ab5).
- Logo: his own folder mark, made from a prompt.
- Not put to him as a question, shown in passing only: values that BRANE swapped for placeholders are shaded in the passage and stay readable; the BRANE headers appear in the hover card of a mark.
