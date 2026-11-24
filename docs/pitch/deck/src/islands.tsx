// Pieces of slides that are the real app: the file pane component from web/src, fed with one
// recorded run (src/data/run.ndjson, the app's own event stream from a real read through BRANE).
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion } from "motion/react";
import { ApplicationFile } from "@/components/review/application-file";
import { advance, emptyRun, type Run } from "@/components/review/state";
import type { LoanFileView, PieceEvent, RunEvent, StartedEvent } from "@/lib/run-events";
import runText from "./data/run.ndjson?raw";

const EASE = [0.2, 0.7, 0.2, 1] as const;
const events = runText
  .split("\n")
  .filter((line) => line.trim())
  .map((line) => JSON.parse(line) as RunEvent);
const started = events.find((event) => event.type === "started") as StartedEvent;
const pieces = events.filter((event): event is PieceEvent => event.type === "piece");

function fileOf(ids: number[]): LoanFileView {
  return { ...started.application, pieces: started.pieces.filter((piece) => ids.includes(piece.id)), documents: [] };
}
function runOf(ids: number[]): Run {
  const run = pieces.filter((piece) => ids.includes(piece.id)).reduce<Run>((all, piece) => advance(all, piece), emptyRun());
  return { ...run, latest: null, done: true };
}

/** Is this island's slide the one on screen, and how many of its beats have been clicked. */
function useDeck(ref: RefObject<HTMLElement | null>) {
  const [state, setState] = useState({ active: false, beat: 0 });
  useEffect(() => {
    const read = () => {
      const deck = (window as unknown as { __deck?: { slide: Element; beat: number } }).__deck;
      if (!deck) return;
      const active = deck.slide === ref.current?.closest("section");
      const beat = active ? deck.beat : 0;
      setState((now) => (now.active === active && now.beat === beat ? now : { active, beat }));
    };
    window.addEventListener("deck-state", read);
    read();
    return () => window.removeEventListener("deck-state", read);
  }, [ref]);
  return state;
}

/* ---- Slide 2: rows of the real file, and what four of them reveal ---- */

const PROBLEM_ROWS = [17, 18, 21, 24, 26, 30, 31];
const REVEALS: Record<number, string> = { 18: "religion", 21: "union", 26: "health", 31: "health" };
const ZOOM = 1.45;

function ProblemFile() {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const { active } = useDeck(ref);
  const file = useMemo(() => fileOf(PROBLEM_ROWS), []);
  const [boxes, setBoxes] = useState<{ id: number; top: number; height: number; width: number }[]>([]);

  useLayoutEffect(() => {
    const measure = () => {
      const rows = [...(inner.current?.querySelectorAll("li") ?? [])] as HTMLElement[];
      setBoxes(
        rows
          .map((row, at) => ({ id: file.pieces[at].id, top: row.offsetTop, height: row.offsetHeight, width: row.offsetWidth }))
          .filter((box) => REVEALS[box.id]),
      );
    };
    measure();
    document.fonts.ready.then(measure);
  }, [file]);

  return (
    <div ref={ref} className="island-file">
      <motion.div
        initial={false}
        animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: active ? 0.6 : 0, delay: active ? 0.25 : 0, ease: EASE }}
        style={{ position: "relative" }}
      >
        <div style={{ zoom: ZOOM, width: 520 }}>
          <div ref={inner} className="app" style={{ position: "relative" }}>
            <ApplicationFile file={file} />
          </div>
        </div>
        {boxes.map((box, at) => (
          <motion.div
            key={box.id}
            className="reveal-box"
            style={{ top: box.top * ZOOM, height: box.height * ZOOM, width: box.width * ZOOM }}
            initial={false}
            animate={active ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: active ? 0.35 : 0, delay: active ? 1.1 + at * 0.55 : 0, ease: EASE }}
          >
            <motion.span
              className="chip refused"
              initial={false}
              animate={active ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
              transition={{ duration: active ? 0.35 : 0, delay: active ? 1.25 + at * 0.55 : 0, ease: EASE }}
            >
              {REVEALS[box.id]}
            </motion.span>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

/* ---- Slide 4: one real row; its mark lands once the chain has played ---- */

const TRACE_ROW = [26];

function TraceRow() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useDeck(ref);
  const file = useMemo(() => fileOf(TRACE_ROW), []);
  const run = useMemo(() => runOf(TRACE_ROW), []);
  const [marked, setMarked] = useState(false);
  useEffect(() => {
    if (!active) return setMarked(false);
    const timer = window.setTimeout(() => setMarked(true), 2600);
    return () => window.clearTimeout(timer);
  }, [active]);
  return (
    <div ref={ref} className="island-row">
      <div style={{ zoom: 1.38, width: 590 }}>
        <div className="app">
          <ApplicationFile file={file} run={marked ? run : undefined} />
        </div>
      </div>
    </div>
  );
}

/* ---- Slide 5: the 23 tests. Beat 0 open policy, beat 1 our rules, beat 2 the night of 21 Nov ---- */

// Order of evidence/test_evidence_run.csv; verdicts on the open policy from
// evidence/open-baseline/test_evidence_run.csv (E6 did not finish: BRANE answered HTTP 502).
const TESTS: [string, "pass" | "fail" | "dnf"][] = [
  ["T1", "pass"], ["T2", "fail"], ["T3", "fail"], ["T4", "fail"], ["T5", "fail"], ["T5a", "pass"], ["T5b", "pass"],
  ["E1", "fail"], ["E2", "fail"], ["E3", "fail"], ["E4", "fail"], ["E5", "fail"], ["E6", "dnf"], ["E7", "fail"],
  ["A1", "fail"], ["A2", "fail"], ["A3", "fail"], ["A4", "pass"], ["A5", "pass"], ["A6", "fail"], ["A7", "fail"],
  ["A8", "pass"], ["A9", "pass"],
];

function ProofGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const { active, beat } = useDeck(ref);
  // Press 0: 23 tests, no verdict yet. 1: the open policy. 2: our rules. 3: the night of 21 Nov.
  const shown = beat >= 1;
  const ours = beat >= 2;
  const night = beat >= 3;
  return (
    <div ref={ref} className="proof">
      <div className="proof-head">
        <AnimatePresence mode="wait" initial={false}>
          {!shown && <motion.p key="idle" className="run-head" initial={{ opacity: 0 }} animate={{ opacity: active ? 1 : 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, delay: active ? 0.6 : 0 }}><span className="sub">The same tests, on an open policy and on our rules.</span></motion.p>}
          {shown && <motion.div
            key={ours ? "ours" : "open"}
            className="run-head"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {ours ? (
              <>
                <span className="big"><span className="blue">23 of 23</span> pass</span>
                {!night && <span className="sub">Our rules, policy-v7. Three runs, same result.</span>}
              </>
            ) : (
              <>
                <span className="big">Only <span className="red">7 of 23</span> pass</span>
                <span className="sub">Open policy. 15 fail, 1 did not finish.</span>
              </>
            )}
          </motion.div>}
        </AnimatePresence>
      </div>
      <div className="tgrid flip">
        {TESTS.map(([id, open], at) => (
          <motion.span
            key={id}
            className="flipper"
            initial={false}
            animate={{ rotateX: ours ? 180 : 0, opacity: active ? 1 : 0, scale: active ? 1 : 0.6 }}
            transition={{
              rotateX: { duration: 0.55, delay: at * 0.035, ease: EASE },
              opacity: { duration: active ? 0.35 : 0, delay: active ? 0.4 + at * 0.03 : 0 },
              scale: { duration: active ? 0.35 : 0, delay: active ? 0.4 + at * 0.03 : 0, ease: EASE },
            }}
          >
            <span className={`cell face ${shown ? open : "pass"}`}>{id}</span>
            <span className={`cell face back pass ours ${night && (id === "T2" || id === "A9") ? "ring" : ""}`}>{id}</span>
          </motion.span>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {night ? (
          <motion.div
            key="night"
            className="night"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <div className="record">
              <p className="when">21 Nov, 02:01 UTC</p>
              <dl>
                <dt>X-Brane-Redacted</dt>
                <dd>true</dd>
                <dt>X-Brane-Placeholder-Types</dt>
                <dd>EMAIL,PHONE</dd>
              </dl>
              <p className="leak">Sent as typed: <strong className="red">“Lisa Becker”</strong></p>
            </div>
            <div className="night-text">
              <p><strong>Twice that night, BRANE let names through.</strong> Its header said redacted.</p>
              <p><strong>Now the agent checks first.</strong> Test A9.</p>
            </div>
          </motion.div>
        ) : (
          <motion.p
            key="legend"
            className="below"
            initial={{ opacity: 0 }}
            animate={{ opacity: active ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, delay: active && beat <= 1 ? 1.2 : 0 }}
          >
            7 mandatory, 7 edge cases, 9 on the agent. <strong>Raw headers kept for each.</strong>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---- Slide 3: the whole recorded read. 35 rows cross the BRANE line and land in four outcomes ---- */

const LANES = [
  { outcome: "shared", label: "Sent as typed", chip: "plain" },
  { outcome: "hidden", label: "Details replaced", chip: "replaced" },
  { outcome: "kept", label: "Bank’s own AI only", chip: "local" },
  { outcome: "withheld", label: "No AI reads this", chip: "refused" },
] as const;
const STACK = { width: 190, height: 11, step: 17 };
const GATE = 286;
const LANE = { left: 372, width: 322, gap: 17, top: 156, height: 31, step: 35 };
// The order and the pace BRANE answered in, squeezed from 15 seconds of the real read into 8.
const order = [...pieces].sort((a, b) => a.at - b.at);
const firstAt = order[0].at;
const lastAt = order[order.length - 1].at;
const landAt = new Map(order.map((piece) => [piece.id, 900 + ((piece.at - firstAt) / (lastAt - firstAt)) * 8000]));
const done = events.find((event) => event.type === "done") as { totalMs: number };

function Lanes() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useDeck(ref);
  const [landed, setLanded] = useState<number[]>([]);
  useEffect(() => {
    setLanded([]);
    if (!active) return;
    const timers = order.map((piece) => window.setTimeout(() => setLanded((now) => [...now, piece.id]), landAt.get(piece.id)));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [active]);

  const slot = new Map<number, number>();
  const counts = LANES.map(() => 0);
  for (const id of landed) {
    const piece = pieces.find((item) => item.id === id)!;
    const lane = LANES.findIndex((item) => item.outcome === piece.outcome);
    slot.set(id, counts[lane]++);
  }
  const finished = landed.length === pieces.length;

  return (
    <div ref={ref} className="lanes">
      <motion.div
        className="gate"
        style={{ left: GATE }}
        initial={false}
        animate={active ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
        transition={{ duration: active ? 0.7 : 0, delay: active ? 0.2 : 0, ease: EASE }}
      />
      <motion.span
        className="gate-name"
        style={{ left: GATE, x: "-50%" }}
        initial={false}
        animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: active ? 0.4 : 0, delay: active ? 0.5 : 0 }}
      >
        BRANE
      </motion.span>
      <motion.span className="file-name" initial={false} animate={{ opacity: active ? 1 : 0 }} transition={{ duration: 0.4, delay: active ? 0.3 : 0 }}>
        The file, {pieces.length} rows
      </motion.span>
      {LANES.map((lane, at) => (
        <motion.div
          key={lane.outcome}
          className="lane-head"
          style={{ left: LANE.left + at * (LANE.width + LANE.gap), width: LANE.width }}
          initial={false}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: active ? 0.45 : 0, delay: active ? 0.35 + at * 0.08 : 0, ease: EASE }}
        >
          <span className="lane-count">{counts[at]}</span>
          <span className={`chip ${lane.chip}`}>{lane.label}</span>
        </motion.div>
      ))}
      {started.pieces.map((piece, index) => {
        const read = pieces.find((item) => item.id === piece.id);
        const lane = read ? LANES.findIndex((item) => item.outcome === read.outcome) : 0;
        const at = slot.get(piece.id);
        const isLanded = at !== undefined;
        return (
          <motion.div
            key={piece.id}
            className={`row-pill ${isLanded ? LANES[lane].chip : "waiting"}`}
            initial={false}
            animate={
              isLanded
                ? { x: LANE.left + lane * (LANE.width + LANE.gap), y: LANE.top + at * LANE.step, width: LANE.width, height: LANE.height, opacity: 1 }
                : { x: 0, y: LANE.top + index * STACK.step, width: STACK.width, height: STACK.height, opacity: active ? 1 : 0 }
            }
            transition={
              isLanded
                ? { type: "spring", stiffness: 210, damping: 26, mass: 0.9 }
                : { duration: active ? 0.4 : 0, delay: active ? 0.25 + index * 0.012 : 0 }
            }
          >
            <motion.span initial={false} animate={{ opacity: isLanded ? 1 : 0 }} transition={{ duration: 0.25, delay: isLanded ? 0.22 : 0 }}>
              {piece.text}
            </motion.span>
          </motion.div>
        );
      })}
      <motion.p
        className="lanes-note"
        initial={false}
        animate={finished ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.5, delay: finished ? 0.5 : 0, ease: EASE }}
      >
        One real read of a synthetic file, recorded 21 Nov 2026. It took {(done.totalMs / 1000).toFixed(1).replace(".0", "")} seconds; shown faster here.
      </motion.p>
    </div>
  );
}

/* ======================= Stage scenes, built for a big projector ======================= */

/* Problem: four rows of the file, each says more than it should. Verbatim from KA-2026-11873. */
const CASES = [
  { where: "Payslip", says: "church tax", row: "KiSt ev 41,00", key: "KiSt", reveals: "religion" },
  { where: "Payslip", says: "union dues", row: "Gew.-Beitrag ver.di -28,00", key: "ver.di", reveals: "union" },
  { where: "Account statement", says: "pharmacy", row: "Rosen-Apotheke 64,90", key: "Apotheke", reveals: "health" },
  { where: "Advisor note", says: "sick leave", row: "vier Monate krankgeschrieben", key: "krankgeschrieben", reveals: "health" },
];
const STEP = 1.35;

function Keyed({ row, mark, on, delay }: { row: string; mark: string; on: boolean; delay: number }) {
  const at = row.indexOf(mark);
  return (
    <span className="case-row">
      {row.slice(0, at)}
      <span className="case-key">
        <motion.span
          className="case-key-bg"
          initial={false}
          animate={{ scaleX: on ? 1 : 0 }}
          transition={{ duration: on ? 0.35 : 0, delay: on ? delay : 0, ease: EASE }}
        />
        <span className="case-key-text">{mark}</span>
      </span>
      {row.slice(at + mark.length)}
    </span>
  );
}

function ProblemScene() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useDeck(ref);
  const go = (d: number) => ({ duration: active ? 0.55 : 0, delay: active ? d : 0, ease: EASE });
  return (
    <div ref={ref} className="scene problem-scene">
      <div className="cases">
        {CASES.map((item, at) => {
          const t0 = 0.5 + at * STEP;
          return (
            <motion.div key={item.row} className="case" initial={false} animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }} transition={go(t0)}>
              <p className="case-where">
                {item.where} <span>· {item.says}</span>
              </p>
              <motion.div
                className="case-line"
                initial={false}
                animate={{ clipPath: active ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
                transition={{ duration: active ? 0.6 : 0, delay: active ? t0 + 0.15 : 0, ease: "linear" }}
              >
                <Keyed row={item.row} mark={item.key} on={active} delay={t0 + 0.85} />
              </motion.div>
              <motion.p
                className="case-reveals"
                initial={false}
                animate={active ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 30, filter: "blur(12px)" }}
                transition={go(t0 + 1.15)}
              >
                {item.reveals}
              </motion.p>
            </motion.div>
          );
        })}
      </div>
      <motion.p className="law-bar" initial={false} animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }} transition={go(0.6 + CASES.length * STEP)}>
        <b>Directive (EU) 2023/2225, Art. 18(3):</b> none of this may be used in a credit check.
      </motion.p>
    </div>
  );
}

/* BRANE flow: the 35 rows of the recorded read cross the gate and fill four bins. Counts are the run's own. */
const BINS = [
  { outcome: "shared", label: "Sent as typed", tone: "t-shared" },
  { outcome: "hidden", label: "Details replaced", tone: "t-hidden" },
  { outcome: "kept", label: "Bank’s own AI only", tone: "t-kept" },
  { outcome: "withheld", label: "No AI reads this", tone: "t-withheld" },
] as const;
const TILE = { w: 42, h: 34, px: 51, py: 43, cols: 5 };
const FLOW = { stackX: 0, gateX: 320, binX: 460, binPitch: 290, tilesY: 300 };

function FlowScene() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useDeck(ref);
  const [landed, setLanded] = useState<number[]>([]);
  useEffect(() => {
    setLanded([]);
    if (!active) return;
    const timers = order.map((piece) => window.setTimeout(() => setLanded((now) => [...now, piece.id]), 600 + (landAt.get(piece.id) ?? 0)));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [active]);

  const slot = new Map<number, number>();
  const counts = BINS.map(() => 0);
  for (const id of landed) {
    const piece = pieces.find((item) => item.id === id)!;
    const bin = BINS.findIndex((item) => item.outcome === piece.outcome);
    slot.set(id, counts[bin]++);
  }
  const finished = landed.length === pieces.length;
  const fade = (d: number) => ({ duration: active ? 0.5 : 0, delay: active ? d : 0, ease: EASE });

  return (
    <div ref={ref} className="scene flow-scene">
      <motion.p className="flow-file" initial={false} animate={{ opacity: active ? 1 : 0 }} transition={fade(0.2)}>
        One loan file
        <br />
        <b>{pieces.length} rows</b>
      </motion.p>
      <motion.div className="flow-gate" style={{ left: FLOW.gateX }} initial={false} animate={{ scaleY: active ? 1 : 0 }} transition={{ ...fade(0.3), duration: active ? 0.8 : 0 }} />
      <motion.span className="flow-gate-name" style={{ left: FLOW.gateX, x: "-50%" }} initial={false} animate={{ opacity: active ? 1 : 0 }} transition={fade(0.6)}>
        BRANE
      </motion.span>
      {BINS.map((bin, at) => (
        <motion.div key={bin.outcome} className="flow-bin" style={{ left: FLOW.binX + at * FLOW.binPitch }} initial={false} animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }} transition={fade(0.4 + at * 0.1)}>
          <span className={`flow-count ${bin.tone}`}>{counts[at]}</span>
          <span className="flow-label">
            <i className={`swatch ${bin.tone}`} />
            {bin.label}
          </span>
        </motion.div>
      ))}
      {started.pieces.map((piece, index) => {
        const read = pieces.find((item) => item.id === piece.id);
        const bin = read ? BINS.findIndex((item) => item.outcome === read.outcome) : 0;
        const at = slot.get(piece.id);
        const isLanded = at !== undefined;
        const x = isLanded ? FLOW.binX + bin * FLOW.binPitch + (at % TILE.cols) * TILE.px : FLOW.stackX + (index % TILE.cols) * TILE.px;
        const y = FLOW.tilesY + Math.floor((isLanded ? at : index) / TILE.cols) * TILE.py;
        return (
          <motion.span
            key={piece.id}
            className={`tile ${isLanded ? BINS[bin].tone : "t-waiting"}`}
            initial={false}
            animate={{ x, y, opacity: active ? 1 : 0, scale: active ? 1 : 0.4 }}
            transition={
              isLanded
                ? { type: "spring", stiffness: 190, damping: 24 }
                : { duration: active ? 0.35 : 0, delay: active ? 0.3 + index * 0.015 : 0 }
            }
          />
        );
      })}
      <motion.p className="flow-say" initial={false} animate={finished ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }} transition={{ duration: 0.6, delay: finished ? 0.5 : 0, ease: EASE }}>
        <b className="t-withheld-text">{counts[3]} rows no AI reads.</b> {pieces.length - counts[3]} do the work.
      </motion.p>
      <motion.p className="flow-note" initial={false} animate={{ opacity: finished ? 1 : 0 }} transition={{ duration: 0.5, delay: finished ? 0.9 : 0 }}>
        One real read, {(done.totalMs / 1000).toFixed(0)} seconds, replayed faster.
      </motion.p>
    </div>
  );
}

const ISLANDS: Record<string, () => React.JSX.Element> = {
  "problem-file": ProblemFile,
  "trace-row": TraceRow,
  "proof-grid": ProofGrid,
  lanes: Lanes,
  "problem-scene": ProblemScene,
  "flow-scene": FlowScene,
};

export function mountIslands() {
  document.querySelectorAll<HTMLElement>("[data-island]").forEach((el) => {
    const Island = ISLANDS[el.dataset.island ?? ""];
    if (Island) createRoot(el).render(<Island />);
  });
}
