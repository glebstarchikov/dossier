import Reveal from "reveal.js";
import Notes from "reveal.js/plugin/notes";
import "reveal.js/reveal.css";
import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import "./app.css";
import "./deck.css";
import { mountIslands } from "./islands.tsx";
import { openReader, renderReader, fillNotes } from "./reader.js";

mountIslands();

// Numbers that count up when their slide comes on.
function countUp(el) {
  const to = Number(el.dataset.count);
  const t0 = performance.now();
  const dur = 900;
  const delay = Number(el.dataset.delay || 0);
  el.textContent = "0";
  function tick(now) {
    const t = Math.min(1, Math.max(0, (now - t0 - delay) / dur));
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(to * eased).toLocaleString("en-GB");
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// A tall screenshot scrolls slowly inside its frame.
function setPan(slide) {
  slide.querySelectorAll(".shot.pan").forEach((frame) => {
    const img = frame.querySelector("img");
    const set = () => {
      const over = img.offsetHeight - frame.clientHeight;
      frame.style.setProperty("--pan", over > 0 ? `-${over}px` : "0px");
    };
    if (img.complete) set();
    else img.addEventListener("load", set, { once: true });
  });
}

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const printing = /print-pdf/.test(window.location.search);

const deck = new Reveal({
  width: 1920,
  height: 1080,
  margin: 0,
  minScale: 0.1,
  maxScale: 3,
  center: false,
  hash: true,
  controls: false,
  progress: false,
  slideNumber: false,
  transition: "fade",
  transitionSpeed: "fast",
  backgroundTransition: "none",
  help: true,
  // R opens the reader for the two speakers (src/reader.js).
  keyboard: { 82: () => openReader(deck) },
  plugins: [Notes],
});
window.deck = deck;

// The demo clip sits next to the deck as demo.mp4 (or in public/). It plays when its slide
// comes on. If there is no clip, the demo slide is taken out before the deck starts.
const demo = document.querySelector("video[data-demo]");
function findClip() {
  const places = ["demo.mp4", "public/demo.mp4"];
  return new Promise((resolve) => {
    const giveUp = setTimeout(() => resolve(false), 2500);
    const next = () => {
      if (!places.length) {
        clearTimeout(giveUp);
        return resolve(false);
      }
      demo.src = places.shift();
    };
    demo.addEventListener("error", next);
    demo.addEventListener("loadedmetadata", () => {
      clearTimeout(giveUp);
      resolve(true);
    }, { once: true });
    next();
  });
}

// Tell the React pieces which slide is on and how many of its beats were clicked.
function emit() {
  const slide = deck.getCurrentSlide();
  if (!slide) return;
  window.__deck = { slide, beat: slide.querySelectorAll(".fragment.visible").length };
  window.dispatchEvent(new CustomEvent("deck-state"));
}

function onSlide(slide) {
  if (!slide) return;
  setPan(slide);
  if (demo && hasClip) {
    if (demo.closest("section") === slide) {
      demo.currentTime = 0;
      demo.play().catch(() => {});
    } else demo.pause();
  }
  if (reduced || printing) return;
  slide.querySelectorAll("[data-count]").forEach(countUp);
}

const hasClip = demo ? await findClip() : false;
if (demo && !hasClip) demo.closest("section").remove();
document.querySelectorAll(".foot").forEach((foot) => foot.remove());
fillNotes();

deck.initialize().then(() => {
  document.fonts.ready.then(() => deck.layout());
  onSlide(deck.getCurrentSlide());
  emit();
  deck.on("slidechanged", (e) => {
    onSlide(e.currentSlide);
    emit();
    renderReader(deck);
  });
  for (const name of ["fragmentshown", "fragmenthidden"]) {
    deck.on(name, () => {
      emit();
      renderReader(deck);
    });
  }
});
