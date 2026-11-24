// The reader: a second window with the two-speaker script in large type. It follows the deck
// slide by slide and press by press. Press R in the deck to open it; arrow keys in the reader
// move the deck too. The lines come from script.md beside the deck.
import scriptText from "../script.md?raw";

// One colour per person. To swap who speaks, edit the script file, not this.
const COLOURS = { Evgeny: "#007ab5", Gleb: "#c2410c" };

/** "## 3. Title" starts slide 3, "**Name**" names the speaker, "- line" is one line, "(press)" starts the next press. */
function parse(text) {
  const slides = {};
  let slide = null;
  let who = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    let match = line.match(/^## (\d+)\. (.+)$/);
    if (match) {
      slide = slides[match[1]] = { title: match[2], who: null, beats: [[]] };
      who = null;
      continue;
    }
    if (line.startsWith("## ")) {
      slide = null;
      continue;
    }
    if (!slide) continue;
    match = line.match(/^\*\*(.+)\*\*$/);
    if (match) {
      who = slide.who = match[1];
      continue;
    }
    match = line.match(/^- (.+)$/);
    if (match && who) {
      let words = match[1];
      if (words.startsWith("(press) ")) {
        words = words.slice(8);
        slide.beats.push([]);
      }
      slide.beats[slide.beats.length - 1].push(words);
    }
  }
  return slides;
}

export const SCRIPT = parse(scriptText);
const other = (who) => Object.keys(COLOURS).find((name) => name !== who) ?? "";

/** The same lines as speaker notes, so S (reveal's own speaker view) shows them too. */
export function fillNotes() {
  document.querySelectorAll("section[data-script]").forEach((section) => {
    const part = SCRIPT[section.dataset.script];
    if (!part) return;
    let notes = section.querySelector(":scope > aside.notes");
    if (!notes) {
      notes = document.createElement("aside");
      notes.className = "notes";
      section.appendChild(notes);
    }
    notes.innerHTML = part.beats
      .map((beat, at) => `${at ? "<p>(press)</p>" : ""}${beat.map((line) => `<p><b>${part.who}:</b> ${line}</p>`).join("")}`)
      .join("");
  });
}

const STYLE = `
  html, body { margin: 0; background: #fff; color: #0a0a0a; font-family: "Geist Variable", -apple-system, system-ui, sans-serif; }
  body { padding: 32px 48px 160px; }
  header { display: flex; justify-content: space-between; align-items: baseline; gap: 32px; font-size: 28px; color: #666; }
  header b { color: #0a0a0a; font-weight: 650; }
  #clock { font-family: "Geist Mono Variable", ui-monospace, monospace; font-size: 40px; color: #0a0a0a; }
  #clock span { color: #666; font-size: 28px; }
  #who { display: inline-block; margin-top: 28px; padding: 6px 22px; border-radius: 999px; color: #fff; font-size: 40px; font-weight: 700; }
  #keys { margin-left: 16px; font-size: 28px; color: #666; }
  .beat { margin-top: 28px; padding-left: 28px; border-left: 8px solid #ddd; transition: opacity .2s; }
  .beat.now { border-color: var(--c); }
  .beat.done, .beat.later { opacity: .32; }
  .press { margin: 0 0 10px; font-size: 26px; font-weight: 650; color: var(--c); }
  .line { margin: 0 0 18px; font-size: 48px; line-height: 1.22; font-weight: 560; letter-spacing: -0.01em; }
  #next { position: fixed; left: 0; right: 0; bottom: 0; padding: 22px 48px; background: #f4f4f4; font-size: 28px; color: #555; }
  #next b { font-weight: 700; }
  #empty { margin-top: 48px; font-size: 40px; color: #666; }
`;

let reader = null;
let started = 0;
let slideStarted = 0;
let lastSlide = null;
let clock = 0;

const mmss = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function openReader(deck) {
  if (reader && !reader.closed) return reader.focus();
  reader = window.open("", "dossier-reader", "width=1280,height=820");
  if (!reader) return alert("Allow pop-ups for this page, then press R again.");
  const fonts = [...document.styleSheets]
    .flatMap((sheet) => {
      try {
        return [...sheet.cssRules].filter((rule) => rule instanceof CSSFontFaceRule).map((rule) => rule.cssText);
      } catch {
        return [];
      }
    })
    .join("\n");
  const doc = reader.document;
  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>Dossier reader</title><style>${fonts}${STYLE}</style></head>
    <body><header><span id="where"></span><span id="clock" title="Click to restart"></span></header>
    <div><span id="who"></span><span id="keys"></span></div><main id="lines"></main><footer id="next"></footer></body></html>`);
  doc.close();
  doc.addEventListener("keydown", (event) => {
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(event.key)) deck.next();
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(event.key)) deck.prev();
    else return;
    event.preventDefault();
  });
  doc.getElementById("clock").addEventListener("click", () => {
    started = slideStarted = Date.now();
    tick();
  });
  started = slideStarted = Date.now();
  window.clearInterval(clock);
  clock = window.setInterval(tick, 500);
  renderReader(deck);
}

function tick() {
  if (!reader || reader.closed) return window.clearInterval(clock);
  reader.document.getElementById("clock").innerHTML = `${mmss(Date.now() - started)} <span>this slide ${mmss(Date.now() - slideStarted)}</span>`;
}

export function renderReader(deck) {
  if (!reader || reader.closed) return;
  const doc = reader.document;
  const slide = deck.getCurrentSlide();
  if (slide !== lastSlide) {
    lastSlide = slide;
    slideStarted = Date.now();
  }
  const stage = [...document.querySelectorAll(".reveal .slides section[data-script]")];
  const at = stage.indexOf(slide);
  const part = SCRIPT[slide?.dataset.script];
  const beat = slide ? slide.querySelectorAll(".fragment.visible").length : 0;

  doc.getElementById("where").innerHTML = part
    ? `<b>${at + 1} of ${stage.length}</b> · ${part.title}`
    : slide?.hasAttribute("data-backup")
      ? "<b>Backup slide</b> · for questions"
      : "";
  const who = doc.getElementById("who");
  who.textContent = part?.who ?? "";
  who.style.background = COLOURS[part?.who] ?? "transparent";
  doc.getElementById("keys").textContent = part ? `${other(part.who)} presses` : "";

  const lines = doc.getElementById("lines");
  lines.innerHTML = part
    ? part.beats
        .map((lines, index) => {
          const state = index === beat ? "now" : index < beat ? "done" : "later";
          const press = index > 0 ? `<p class="press">Press ${index}</p>` : "";
          return `<section class="beat ${state}" style="--c:${COLOURS[part.who]}">${press}${lines.map((line) => `<p class="line">${line}</p>`).join("")}</section>`;
        })
        .join("")
    : `<p id="empty">No lines on this slide.</p>`;
  lines.querySelector(".beat.now")?.scrollIntoView({ block: "center" });

  const following = at >= 0 ? stage[at + 1] : null;
  const nextPart = following && SCRIPT[following.dataset.script];
  const pending = part && beat < part.beats.length - 1;
  doc.getElementById("next").innerHTML = pending
    ? `Next press: <b style="color:${COLOURS[part.who]}">${part.who}</b> · ${part.beats[beat + 1][0]}`
    : nextPart
      ? `Next slide: <b style="color:${COLOURS[nextPart.who]}">${nextPart.who}</b> · ${nextPart.beats[0][0]}`
      : "End of the pitch. Down arrow opens the backup slides.";
  tick();
}
