import { REVIEWER } from "@/lib/bank";
import type {
  AffordabilityEvent,
  AnswerEvent,
  BasisEvent,
  CheckEvent,
  DraftEvent,
  FindingsEvent,
  LoanFileView,
  Outcome,
  PieceEvent,
  RunEvent,
} from "@/lib/run-events";

export type Status = "new" | "reading" | "review" | "approved" | "rejected";

/** The agent's read of one file, filled in as its events arrive. */
export interface Run {
  /** The passages BRANE has answered for, by id. */
  pieces: Record<number, PieceEvent>;
  /** The passage answered most recently; lit in the file while the agent reads. */
  latest: number | null;
  check?: CheckEvent;
  affordability?: AffordabilityEvent;
  findings?: FindingsEvent;
  basis?: BasisEvent;
  done: boolean;
  /** Set when the run stopped: BRANE refused the request or an answer could not be verified. */
  stopped?: string;
}

/** Something asked in the ask field, and what came back. */
export interface Exchange {
  id: string;
  request: string;
  done: boolean;
  /** The server had lost its copy of the run and is reading the file again first. */
  preparing?: boolean;
  answer?: AnswerEvent;
  /** What the officer did with the agent's offer to draft a message. */
  offer?: "accepted" | "declined";
  draft?: DraftEvent;
  /** The drafted message as the reviewer has edited it. */
  text?: string;
  /** Set once a person sent the message. The agent never sends anything itself. */
  sent?: { by: string; at: string };
  stopped?: string;
}

export type Review =
  | { status: "pending" }
  | { status: "approved" | "rejected"; at: string; reason?: string };

export type BasisRow = BasisEvent["rows"][number];

export interface AppState {
  run?: Run;
  exchanges: Exchange[];
  review: Review;
  /** The decision basis as the reviewer has edited it. */
  rows: BasisRow[];
  /** The officer turned down the agent's suggested next step. */
  stepDismissed?: boolean;
}

export interface LogEntry {
  id: string;
  time: string;
  applicationId: string;
  applicant: string;
  text: string;
  rule?: string;
}

export const emptyRun = (): Run => ({ pieces: {}, latest: null, done: false });

/** One event of a run folded into what the screen knows about it. */
export function advance(run: Run, event: RunEvent): Run {
  switch (event.type) {
    case "piece":
      return { ...run, pieces: { ...run.pieces, [event.id]: event }, latest: event.id };
    case "check":
      return { ...run, check: event };
    case "affordability":
      return { ...run, affordability: event };
    case "findings":
      return { ...run, findings: event };
    case "basis":
      return { ...run, basis: event };
    case "refused":
    case "error":
      return { ...run, stopped: event.message };
    case "done":
      return { ...run, done: true, latest: null };
    default:
      return run;
  }
}

/** True once the agent's results are there to review. */
export const isRead = (run?: Run): run is Run => Boolean(run?.done && !run.stopped && run.basis);

export function statusOf(state: AppState): Status {
  if (state.review.status !== "pending") return state.review.status;
  if (!state.run || state.run.stopped) return "new";
  return state.run.done ? "review" : "reading";
}

const WORDS: [Outcome, string][] = [
  ["shared", "sent as typed"],
  ["hidden", "with details replaced"],
  ["kept", "bank’s own AI only"],
  ["withheld", "read by no AI"],
];

/** "6 sent as typed, 4 with details replaced, 1 bank’s own AI only, 5 read by no AI". */
export const tallyCounts = (counts: Record<Outcome, number>) =>
  WORDS.filter(([outcome]) => counts[outcome] > 0)
    .map(([outcome, word]) => `${counts[outcome]} ${word}`)
    .join(", ");

export const tally = (outcomes: Outcome[]) =>
  tallyCounts({
    shared: outcomes.filter((item) => item === "shared").length,
    hidden: outcomes.filter((item) => item === "hidden").length,
    kept: outcomes.filter((item) => item === "kept").length,
    withheld: outcomes.filter((item) => item === "withheld").length,
  });

export function initialState(files: LoanFileView[]): Record<string, AppState> {
  return Object.fromEntries(
    files.map((file) => [
      file.id,
      {
        exchanges: [],
        rows: [],
        review: file.decided ? { ...file.decided } : { status: "pending" as const },
      },
    ]),
  );
}

export function initialLog(files: LoanFileView[]): LogEntry[] {
  return files
    .filter((file) => file.decided)
    .map((file) => ({
      id: `${file.id}-decided`,
      time: file.decided!.at,
      applicationId: file.id,
      applicant: file.applicant,
      text: `Decision basis ${file.decided!.status} by ${REVIEWER.name}`,
    }))
    .reverse();
}
