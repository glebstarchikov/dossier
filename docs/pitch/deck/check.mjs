// Deterministic check of every slide and every press against STANDARD.md (numbers in src/standard.js).
// Usage: pnpm build && pnpm check        Exit code 1 on any breach.
import { chromium } from "playwright-core";
import { STANDARD as S } from "./src/standard.js";

const url = new URL("./dossier-deck.html", import.meta.url).href;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: S.canvas.width, height: S.canvas.height } });
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
await page.goto(url);
await page.waitForFunction(() => window.deck?.isReady?.());
await page.evaluate(() => document.fonts.ready);

const slides = await page.evaluate(() =>
  window.deck.getSlides().map((slide) => ({ ...window.deck.getIndices(slide), beats: slide.querySelectorAll(".fragment").length, flow: !!slide.querySelector("[data-island=flow-scene]") })),
);

let failures = 0;
for (const slide of slides) {
  for (let beat = 0; beat <= slide.beats; beat++) {
    await page.evaluate(({ h, v, beat }) => window.deck.slide(h, v, beat - 1), { h: slide.h, v: slide.v, beat });
    await page.waitForTimeout(beat === 0 ? (slide.flow ? 12000 : 5000) : 2500);
    const breaches = await page.evaluate((S) => {
      const out = [];
      const section = window.deck.getCurrentSlide();
      const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest("aside, .notes, .fragment");
      const palette = new Set(
        S.palette.map((token) => {
          const probe = document.createElement("span");
          probe.style.color = token.startsWith("--") ? `var(${token})` : token;
          section.appendChild(probe);
          const value = getComputedStyle(probe).color;
          probe.remove();
          return value;
        }),
      );
      const name = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""} "${(el.textContent || "").trim().slice(0, 28)}"`;
      const texts = [...section.querySelectorAll("*")].filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
      const safe = { l: S.safe.left - 1, t: S.safe.top - 1, r: S.canvas.width - S.safe.right + 1, b: S.canvas.height - S.safe.bottom + 1 };

      // 1. Type: sizes, weights, colours from the standard.
      for (const el of texts) {
        const style = getComputedStyle(el);
        const size = Math.round(parseFloat(style.fontSize));
        if (!S.sizes.includes(size)) out.push(`size ${size}px not in scale: ${name(el)}`);
        if (!S.weights.includes(style.fontWeight)) out.push(`weight ${style.fontWeight} not allowed: ${name(el)}`);
        if (!palette.has(style.color)) out.push(`colour ${style.color} not in palette: ${name(el)}`);
      }
      // 2. Safe area: every visible box with a size stays inside it.
      for (const el of section.querySelectorAll("*")) {
        if (!visible(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        if (r.left < safe.l || r.top < safe.t || r.right > safe.r || r.bottom > safe.b)
          out.push(`outside safe area (${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)}): ${name(el)}`);
      }
      // 3. No two pieces of text overlap.
      const boxes = texts.flatMap((el) =>
        [...el.childNodes]
          .filter((n) => n.nodeType === 3 && n.textContent.trim())
          .flatMap((n) => {
            const range = document.createRange();
            range.selectNodeContents(n);
            return [...range.getClientRects()].map((r) => ({ el, r }));
          }),
      );
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
          if (a.el.closest(".flipper") && a.el.closest(".flipper") === b.el.closest(".flipper")) continue; // two sides of one card
          const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (w > 3 && h > 3) out.push(`text overlaps: ${name(a.el)} and ${name(b.el)}`);
        }
      // 4. Heading at the same place on every slide, and room under it.
      const h2 = section.querySelector(":scope > h2");
      if (h2) {
        const r = h2.getBoundingClientRect();
        if (Math.abs(r.left - S.safe.left) > 2 || Math.abs(r.top - S.safe.top) > 2) out.push(`heading at ${Math.round(r.left)},${Math.round(r.top)}, not ${S.safe.left},${S.safe.top}`);
        let next = h2.nextElementSibling;
        while (next && (next.matches("aside, .fragment") || next.getBoundingClientRect().height < 1)) next = next.nextElementSibling;
        if (next) {
          const first = [...next.querySelectorAll("*"), next].filter(visible).map((el) => el.getBoundingClientRect()).filter((b) => b.height > 0).reduce((m, b) => Math.min(m, b.top), Infinity);
          if (first !== Infinity && first - r.bottom < S.headingGap - 1) out.push(`only ${Math.round(first - r.bottom)}px under the heading, need ${S.headingGap}`);
        }
      }
      // 5. Words on a stage slide (quoted file rows in mono do not count).
      if (section.dataset.script) {
        const words = texts
          .filter((el) => !getComputedStyle(el).fontFamily.includes("Mono"))
          .flatMap((el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent))
          .join(" ")
          .split(/\s+/)
          .filter((w) => /[A-Za-z0-9]/.test(w)).length;
        if (words > S.stageWords) out.push(`${words} words on a stage slide, limit ${S.stageWords}`);
      }
      // 6. No footer, page number or progress bar.
      if (section.querySelector(".foot")) out.push("footer on the slide");
      if (document.querySelector(".reveal .progress")?.checkVisibility()) out.push("progress bar visible");
      return [...new Set(out)];
    }, S);
    const label = `slide ${slide.h + 1}${slide.v ? "." + slide.v : ""}${slide.beats ? ` press ${beat}` : ""}`;
    if (breaches.length) {
      failures += breaches.length;
      console.log(`FAIL ${label}`);
      breaches.forEach((b) => console.log(`  ${b}`));
    } else console.log(`ok   ${label}`);
  }
}
if (errors.length) {
  failures += errors.length;
  console.log("Page errors:", errors);
}
await browser.close();
console.log(failures ? `\n${failures} breach(es).` : "\nAll slides meet the standard.");
process.exit(failures ? 1 : 0);
