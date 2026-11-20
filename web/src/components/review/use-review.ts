"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DRAFT_REQUEST, REVIEWER, STANDARD_REQUEST } from "@/lib/bank";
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

export interface ReviewApi {
  states: Record<string, AppState>;
  log: LogEntry[];
  /** Have the agent read the file through BRANE. */
  read: (id: string) => void;
  /** Anything typed in the ask field. The agent judges whether it is a question or a request to act. */
  ask: (id: string, request: string) => void;
  /** The officer accepted the suggested next step: draft the message for the missing documents. */
  draft: (id: string) => void;
  /** The officer accepted or turned down the agent's offer to draft, made in reply to a typed request. */
  acceptOffer: (id: string, exchangeId: string) => void;
  declineOffer: (id: string, exchangeId: string) => void;
  /** The officer turned the suggested next step down. */
  dismissStep: (id: string) => void;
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
      patch(id, (state) => ({
        ...state,
        review: { status: "pending" },
        rows: [],
        run: emptyRun(),
        stepDismissed: false,
      }));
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

  /** Folds the events of one ask or draft stream into its exchange. */
  const listen = useCallback(
    (id: string, exchangeId: string) => (event: RunEvent) => {
      if (event.type === "preparing") {
        patchExchange(id, exchangeId, (item) => ({ ...item, preparing: true }));
      } else if (event.type === "answer") {
        patchExchange(id, exchangeId, (item) => ({ ...item, answer: event }));
        if (event.status === "refused") record(id, "Request refused by BRANE", event.rule);
        else if (event.status === "offer") record(id, "Agent offered to draft a message to the customer; nothing drafted yet");
        else if (event.status === "cannot") record(id, "Request to act declined: the agent cannot do that");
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
    },
    [patchExchange, record],
  );

  const begin = useCallback(
    (id: string, request: string) => {
      counter.current += 1;
      const exchangeId = `${id}-ask-${counter.current}`;
      patch(id, (state) => ({
        ...state,
        exchanges: [...state.exchanges, { id: exchangeId, request, done: false }],
      }));
      return exchangeId;
    },
    [patch],
  );

  const ask = useCallback(
    (id: string, request: string) => {
      const exchangeId = begin(id, request);
      open((signal) => streamAsk(id, request, listen(id, exchangeId), signal));
    },
    [begin, listen, open],
  );

  const draft = useCallback(
    (id: string) => {
      const exchangeId = begin(id, DRAFT_REQUEST);
      open((signal) => streamDraft(id, REVIEWER.name, listen(id, exchangeId), signal));
    },
    [begin, listen, open],
  );

  const acceptOffer = useCallback(
    (id: string, exchangeId: string) => {
      patchExchange(id, exchangeId, (item) => ({ ...item, offer: "accepted", done: false }));
      open((signal) => streamDraft(id, REVIEWER.name, listen(id, exchangeId), signal));
    },
    [listen, open, patchExchange],
  );

  const declineOffer = useCallback(
    (id: string, exchangeId: string) => {
      patchExchange(id, exchangeId, (item) => ({ ...item, offer: "declined" }));
    },
    [patchExchange],
  );

  const dismissStep = useCallback(
    (id: string) => patch(id, (state) => ({ ...state, stepDismissed: true })),
    [patch],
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

  return { states, log, read, ask, draft, acceptOffer, declineOffer, dismissStep, approve, reject, save, undo, editDraft, sendDraft };
}
