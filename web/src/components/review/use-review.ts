"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { REVIEWER, STANDARD_REQUEST } from "@/lib/bank";
import {
  sendMessage,
  streamAsk,
  streamDraft,
  streamRun,
  type LoanFileView,
  type RuleInfo,
  type RunEvent,
} from "@/lib/run-events";
import {
  advance,
  emptyRun,
  initialLog,
  initialState,
  tallyCounts,
  type AppState,
  type BasisRow,
  type Exchange,
  type LogEntry,
} from "./state";

const clock = () =>
  `Today, ${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;

const WRITES = /\b(draft|write|compose|prepare)\b.*\b(message|e-?mail|letter|reply)\b/i;
const ASKS_CUSTOMER = /\bask\b.*\bcustomer\b.*\b(missing|documents?)\b/i;
const DECIDES = /\b(reject\w*|refus\w*|declin\w*|approv\w*|accept\w*)\b/i;

/**
 * True for a request to write to the customer about missing documents, which is the one
 * message the agent drafts. Everything else is a question and goes to BRANE as typed, so a
 * request for a rejection letter is still judged (and refused) there.
 */
export const wantsMessage = (request: string) =>
  (WRITES.test(request) || ASKS_CUSTOMER.test(request)) && !DECIDES.test(request);

export interface ReviewApi {
  states: Record<string, AppState>;
  log: LogEntry[];
  /** Have the agent read the file through BRANE. */
  read: (id: string) => void;
  /** A question about the file, or a request to draft the message for missing documents. */
  ask: (id: string, request: string) => void;
  approve: (id: string) => void;
  reject: (id: string, reason: string) => void;
  save: (id: string, rows: BasisRow[]) => void;
  undo: (id: string) => void;
  editDraft: (id: string, exchangeId: string, text: string) => void;
  sendDraft: (id: string, exchangeId: string, text: string) => void;
}

/** Everything the screen knows about the applications and the agent's work on them. */
export function useReview(files: LoanFileView[], rules: RuleInfo[]): ReviewApi {
  const [states, setStates] = useState(() => initialState(files));
  const [log, setLog] = useState(() => initialLog(files));
  const streams = useRef(new Set<AbortController>());
  const counter = useRef(0);
  const signOffRule = rules.find((rule) => rule.action === "Needs your approval")?.id;

  useEffect(() => {
    const open = streams.current;
    return () => open.forEach((stream) => stream.abort());
  }, []);

  const record = useCallback(
    (applicationId: string, text: string, rule?: string) => {
      const applicant = files.find((file) => file.id === applicationId)?.applicant ?? "";
      setLog((current) => [
        ...current,
        { id: `log-${current.length}`, time: clock(), applicationId, applicant, text, rule: rule || undefined },
      ]);
    },
    [files],
  );

  const patch = useCallback((id: string, change: (state: AppState) => AppState) => {
    setStates((current) => ({ ...current, [id]: change(current[id]) }));
  }, []);

  const patchExchange = useCallback(
    (id: string, exchangeId: string, change: (exchange: Exchange) => Exchange) => {
      patch(id, (state) => ({
        ...state,
        exchanges: state.exchanges.map((item) => (item.id === exchangeId ? change(item) : item)),
      }));
    },
    [patch],
  );

  /** Runs one stream and forgets its controller when the stream ends. */
  const open = useCallback((start: (signal: AbortSignal) => Promise<void>) => {
    const stream = new AbortController();
    streams.current.add(stream);
    void start(stream.signal).finally(() => streams.current.delete(stream));
  }, []);

  const read = useCallback(
    (id: string) => {
      patch(id, (state) => ({ ...state, review: { status: "pending" }, rows: [], run: emptyRun() }));
      let basisRule = "";
      const onEvent = (event: RunEvent) => {
        patch(id, (state) => ({
          ...state,
          run: advance(state.run ?? emptyRun(), event),
          rows: event.type === "basis" ? event.rows : state.rows,
        }));
        if (event.type === "basis") basisRule = event.rule;
        if (event.type === "refused") record(id, "Request refused by BRANE before the file was read", event.rule);
        if (event.type === "error") record(id, `The agent stopped: ${event.message}`);
        if (event.type === "done" && event.status === "ready_for_review") {
          const passages = Object.values(event.counts).reduce((sum, count) => sum + count, 0);
          record(id, `Agent read ${passages} passages through BRANE: ${tallyCounts(event.counts)}`);
          record(id, "Decision basis drafted, waiting for review", basisRule);
        }
      };
      open((signal) => streamRun(id, STANDARD_REQUEST, onEvent, signal));
    },
    [open, patch, record],
  );

  const ask = useCallback(
    (id: string, request: string) => {
      counter.current += 1;
      const exchangeId = `${id}-ask-${counter.current}`;
      patch(id, (state) => ({
        ...state,
        exchanges: [...state.exchanges, { id: exchangeId, request, done: false }],
      }));
      const onEvent = (event: RunEvent) => {
        if (event.type === "preparing") {
          patchExchange(id, exchangeId, (item) => ({ ...item, preparing: true }));
        } else if (event.type === "answer") {
          patchExchange(id, exchangeId, (item) => ({ ...item, answer: event }));
          if (event.status === "refused") record(id, "Question refused by BRANE", event.rule);
          else record(id, "Question about the file answered through BRANE");
        } else if (event.type === "draft") {
          patchExchange(id, exchangeId, (item) => ({
            ...item,
            draft: event,
            text: event.status === "drafted" ? event.text : undefined,
          }));
          if (event.status === "drafted") {
            record(id, "Message to the customer drafted, waiting for a person to send it", event.rule);
          }
        } else if (event.type === "error") {
          patchExchange(id, exchangeId, (item) => ({ ...item, stopped: event.message }));
        } else if (event.type === "done") {
          patchExchange(id, exchangeId, (item) => ({ ...item, done: true }));
        }
      };
      open((signal) =>
        wantsMessage(request)
          ? streamDraft(id, REVIEWER.name, onEvent, signal)
          : streamAsk(id, request, onEvent, signal),
      );
    },
    [open, patch, patchExchange, record],
  );

  const approve = useCallback(
    (id: string) => {
      patch(id, (state) => ({ ...state, review: { status: "approved", at: clock() } }));
      record(id, `Decision basis approved by ${REVIEWER.name}`, signOffRule);
      toast.success("Decision basis approved");
    },
    [patch, record, signOffRule],
  );

  const reject = useCallback(
    (id: string, reason: string) => {
      patch(id, (state) => ({
        ...state,
        review: { status: "rejected", at: clock(), reason: reason || undefined },
      }));
      record(id, `Decision basis rejected by ${REVIEWER.name}`, signOffRule);
    },
    [patch, record, signOffRule],
  );

  const save = useCallback(
    (id: string, rows: BasisRow[]) => {
      patch(id, (state) => ({ ...state, rows }));
      record(id, `Decision basis edited by ${REVIEWER.name}`, signOffRule);
      toast("Your changes were saved");
    },
    [patch, record, signOffRule],
  );

  const undo = useCallback(
    (id: string) => {
      patch(id, (state) => ({ ...state, review: { status: "pending" } }));
      record(id, `Decision withdrawn by ${REVIEWER.name}`, signOffRule);
    },
    [patch, record, signOffRule],
  );

  const editDraft = useCallback(
    (id: string, exchangeId: string, text: string) => {
      patchExchange(id, exchangeId, (item) => ({ ...item, text }));
    },
    [patchExchange],
  );

  const sendDraft = useCallback(
    (id: string, exchangeId: string, text: string) => {
      sendMessage(id, text, REVIEWER.name)
        .then((sent) => {
          patchExchange(id, exchangeId, (item) => ({ ...item, sent: { by: sent.sentBy, at: clock() } }));
          record(id, `Message to the customer sent by ${sent.sentBy}`, sent.audit.rule);
          toast.success("Message sent to the customer");
        })
        .catch((error: unknown) => {
          toast.error(error instanceof Error ? error.message : "The message could not be sent.");
        });
    },
    [patchExchange, record],
  );

  return { states, log, read, ask, approve, reject, save, undo, editDraft, sendDraft };
}
