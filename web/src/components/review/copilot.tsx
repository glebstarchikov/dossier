"use client";

import { BanIcon, CheckIcon } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtStep,
} from "@/components/ai-elements/chain-of-thought";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { REVIEWER, SUGGESTED } from "@/lib/bank";
import type { Finding, LoanFileView } from "@/lib/run-events";
import { Basis, NextStep, SignOff, Steps } from "./parts";
import { isRead, type AppState, type Exchange, type Run } from "./state";
import type { ReviewApi } from "./use-review";

const RISE = { hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0 } };
const RISE_TIMING = { duration: 0.22, ease: [0.23, 1, 0.32, 1] as const };

const euro = (amount: number) => `€${Math.round(amount).toLocaleString("en-GB")}`;

function Points({ title, findings }: { title: string; findings: Finding[] }) {
  if (findings.length === 0) return null;
  return (
    <div className="grid gap-3">
      <h3 className="font-medium">{title}</h3>
      <ul className="grid gap-3">
        {findings.map((finding) => (
          <li key={finding.text} className="grid gap-1">
            <span>{finding.text}</span>
            <span className="text-xs text-muted-foreground">
              From {finding.sources.map((source) => source.label).join(", ")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Sums and things to check. Facts only: the agent never rates the application. */
function Analysis({ run }: { run: Run }) {
  const sums = run.affordability;
  const findings = run.findings?.findings ?? [];
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Analysis</CardTitle>
        <CardDescription>Sums and points to check, from the passages the agent could use.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {sums && (
          <>
            <dl className="grid gap-2">
              {sums.income.map((line) => (
                <div key={line.label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{line.label}</dt>
                  <dd className="tabular-nums">{euro(line.amount)}</dd>
                </div>
              ))}
              {sums.outgoings.map((line) => (
                <div key={line.label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{line.label}</dt>
                  <dd className="tabular-nums">−{euro(line.amount)}</dd>
                </div>
              ))}
              {sums.instalment && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">New instalment, estimated</dt>
                  <dd className="tabular-nums">−{euro(sums.instalment.amount)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 border-t pt-2 font-medium">
                <dt>Left each month</dt>
                <dd className="tabular-nums">
                  {sums.left === null ? "Not enough figures in the file" : euro(sums.left)}
                </dd>
              </div>
            </dl>
            <ul className="grid gap-1 text-xs text-muted-foreground">
              {sums.assumptions.map((assumption) => (
                <li key={assumption}>{assumption}</li>
              ))}
            </ul>
          </>
        )}
        <Points
          title="Contradictions"
          findings={findings.filter((finding) => finding.kind === "contradiction")}
        />
        <Points
          title="Open questions"
          findings={findings.filter((finding) => finding.kind === "question")}
        />
        {findings.length > 0 && run.findings?.ranOn === "in-house" && (
          <p className="text-xs text-muted-foreground">
            Found by the bank’s own AI, because a passage in this file may not leave the bank.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** BRANE refused: the rule and the law behind it, then the agent's sentence. */
function Refusal({ rule, why, law, text }: { rule: string; why: string; law: string; text: string }) {
  return (
    <>
      <ChainOfThought defaultOpen>
        <ChainOfThoughtHeader>Checked the request with BRANE</ChainOfThoughtHeader>
        <ChainOfThoughtContent>
          <ChainOfThoughtStep
            icon={BanIcon}
            label="Refused"
            description={[rule && `Rule ${rule}:`, why, law && `${law}.`].filter(Boolean).join(" ")}
          />
        </ChainOfThoughtContent>
      </ChainOfThought>
      <p>{text}</p>
    </>
  );
}

/** Said under every refusal. BRANE answers 422 before any model is called. */
const REFUSED = "I can’t answer that. BRANE refused the request before any model saw it.";

const READ_AS = {
  question: "Read as a question",
  customer_message: "Read as a request to write to the customer",
  other_action: "Read as a request to act",
} as const;

/** The drafted message: the officer edits it and sends it. The agent never sends anything. */
function DraftReply({
  exchange,
  onEdit,
  onSend,
}: {
  exchange: Exchange;
  onEdit: (text: string) => void;
  onSend: (text: string) => void;
}) {
  const draft = exchange.draft;
  if (!draft) return null;
  if (draft.status === "refused") {
    return (
      <Refusal
        rule={draft.rule}
        why={draft.why}
        law={draft.law}
        text="BRANE refused this request, so no message was drafted."
      />
    );
  }
  if (draft.status === "nothing_missing") {
    return <p>No document is missing from this file, so there is nothing to ask the customer for.</p>;
  }
  if (exchange.sent) {
    return (
      <>
        <p className="whitespace-pre-line">{exchange.text}</p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CheckIcon className="size-3.5" />
          Sent by {exchange.sent.by}, {exchange.sent.at}.
        </p>
      </>
    );
  }
  const customer = draft.placeholders[0];
  return (
    <>
      <p>Here is a draft. Change anything you like, then send it yourself.</p>
      <Textarea
        aria-label="Message to the customer"
        rows={10}
        value={exchange.text ?? ""}
        onChange={(event) => onEdit(event.target.value)}
        className="bg-background"
      />
      {draft.ranOn === "cloud" && customer && (
        <p className="text-xs text-muted-foreground">
          The outside AI wrote this without the name: it received{" "}
          <span className="font-mono">{customer.token}</span> in place of {customer.value}.
        </p>
      )}
      <div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onSend(exchange.text ?? "")}
          disabled={!exchange.text?.trim()}
        >
          Send to the customer
        </Button>
      </div>
    </>
  );
}

/**
 * Something typed to the agent and what came back. The agent says how it read the request:
 * a question gets an answer, a request to write to the customer gets an offer the officer
 * has to accept, anything else it cannot do. A refusal by BRANE comes before all of that.
 */
function Reply({
  exchange,
  onEdit,
  onSend,
  onAccept,
  onDecline,
}: {
  exchange: Exchange;
  onEdit: (text: string) => void;
  onSend: (text: string) => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const { answer, draft } = exchange;
  if (exchange.stopped) return <p>The agent stopped. {exchange.stopped}</p>;
  if (!answer) {
    if (draft) return <DraftReply exchange={exchange} onEdit={onEdit} onSend={onSend} />;
    return (
      <Shimmer className="text-sm">
        {exchange.preparing ? "Reading the file again first" : "Checking with BRANE"}
      </Shimmer>
    );
  }
  if (answer.status === "refused") {
    return <Refusal rule={answer.rule} why={answer.why} law={answer.law} text={REFUSED} />;
  }

  return (
    <>
      <p className="text-xs text-muted-foreground">{READ_AS[answer.intent]}</p>
      {answer.status === "offer" ? (
        draft ? (
          <DraftReply exchange={exchange} onEdit={onEdit} onSend={onSend} />
        ) : (
          <>
            <p>{answer.text}</p>
            {exchange.offer === "accepted" ? (
              <Shimmer className="text-sm">Drafting through BRANE</Shimmer>
            ) : exchange.offer === "declined" ? (
              <p className="text-xs text-muted-foreground">Not drafted.</p>
            ) : (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={onAccept}>
                  Draft it
                </Button>
                <Button size="sm" variant="ghost" onClick={onDecline}>
                  Not now
                </Button>
              </div>
            )}
          </>
        )
      ) : (
        <>
          <p className="whitespace-pre-line">{answer.text}</p>
          {answer.sources.length > 0 && (
            <p className="text-xs text-muted-foreground">
              From {answer.sources.map((source) => source.label).join(", ")}
            </p>
          )}
          {answer.status === "answered" && answer.ranOn === "in-house" && (
            <p className="text-xs text-muted-foreground">Answered by the bank’s own AI.</p>
          )}
        </>
      )}
    </>
  );
}

/**
 * The agent, beside the application. Top to bottom: what it did, what it worked out, the
 * decision basis and a suggested next step, then the questions asked and their replies. The
 * sign-off is pinned above the ask field, so it is always in view however long the pane gets.
 */
export function Copilot({
  file,
  state,
  review,
}: {
  file: LoanFileView;
  state: AppState;
  review: ReviewApi;
}) {
  const { run } = state;
  const read = isRead(run);
  const busy = Boolean(run && !run.done) || state.exchanges.some((exchange) => !exchange.done);
  const scroller = useRef<HTMLDivElement>(null);
  const basis = useRef<HTMLDivElement>(null);
  const [asked, setAsked] = useState(0);
  const [editing, setEditing] = useState(false);
  const id = file.id;
  const smooth = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const ask = (text: string) => {
    review.ask(id, text);
    setAsked((count) => count + 1);
  };
  const draft = () => {
    review.draft(id);
    setAsked((count) => count + 1);
  };
  const missing = run?.check?.missingDocuments ?? [];
  const suggest =
    read &&
    missing.length > 0 &&
    !state.stepDismissed &&
    !state.exchanges.some((exchange) => exchange.draft);

  // A new question moves to the top of the pane, so its reply has room.
  useEffect(() => {
    if (asked === 0) return;
    const all = scroller.current?.querySelectorAll("[data-exchange]");
    all?.[all.length - 1]?.scrollIntoView({ block: "start", behavior: smooth() });
  }, [asked, state.exchanges.length, busy]);

  return (
    <div className="flex flex-col bg-muted/40 md:min-h-0 md:flex-1">
      <div
        ref={scroller}
        tabIndex={0}
        className="flex-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:min-h-0 md:overflow-y-auto"
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
          {!run ? (
            <Card size="sm">
              <CardHeader>
                {state.review.status === "pending" ? (
                  <>
                    <CardTitle>The agent has not read this application yet</CardTitle>
                    <CardDescription>
                      It reads the file through BRANE, works out the sums and drafts a decision
                      basis. The decision stays with you.
                    </CardDescription>
                  </>
                ) : (
                  <>
                    <CardTitle>
                      {state.review.status === "approved" ? "Approved" : "Rejected"} by{" "}
                      {REVIEWER.name}, {state.review.at}
                    </CardTitle>
                    <CardDescription>
                      {state.review.reason ? `${state.review.reason} ` : ""}
                      Reading the file again opens it for a new review.
                    </CardDescription>
                  </>
                )}
              </CardHeader>
              <CardFooter>
                <Button
                  variant={state.review.status === "pending" ? "default" : "outline"}
                  onClick={() => review.read(id)}
                >
                  {state.review.status === "pending" ? "Read this application" : "Read it again"}
                </Button>
              </CardFooter>
            </Card>
          ) : run.stopped ? (
            <Card size="sm">
              <CardHeader>
                <CardTitle>The agent stopped</CardTitle>
                <CardDescription>
                  {run.stopped} Nothing was sent to another model instead.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button variant="outline" onClick={() => review.read(id)}>
                  Try again
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <>
              <Steps file={file} run={run} />
              {read ? (
                <motion.div
                  className="flex flex-col gap-4"
                  initial="hidden"
                  animate="shown"
                  variants={{ shown: { transition: { staggerChildren: 0.07 } } }}
                >
                  <motion.div variants={RISE} transition={RISE_TIMING}>
                    <Analysis run={run} />
                  </motion.div>
                  <motion.div
                    ref={basis}
                    variants={RISE}
                    transition={RISE_TIMING}
                    className="flex scroll-mt-4 flex-col gap-4"
                  >
                    <Basis
                      key={String(editing)}
                      state={state}
                      editing={editing}
                      onSave={(rows) => {
                        review.save(id, rows);
                        setEditing(false);
                      }}
                      onDiscard={() => setEditing(false)}
                    />
                    {suggest && (
                      <NextStep
                        documents={missing}
                        onDraft={draft}
                        onDismiss={() => review.dismissStep(id)}
                      />
                    )}
                  </motion.div>
                </motion.div>
              ) : (
                <Card size="sm">
                  <CardHeader>
                    <CardTitle>Analysis</CardTitle>
                    <CardDescription>The agent is working on it.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-2">
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-3/5" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {state.exchanges.map((exchange) => (
            <div key={exchange.id} data-exchange className="flex scroll-mt-4 flex-col gap-4">
              <Message from="user">
                <MessageContent>{exchange.request}</MessageContent>
              </Message>
              <Message from="assistant" className="max-w-full">
                <MessageContent className="w-full gap-3">
                  <Reply
                    exchange={exchange}
                    onEdit={(text) => review.editDraft(id, exchange.id, text)}
                    onSend={(text) => review.sendDraft(id, exchange.id, text)}
                    onAccept={() => review.acceptOffer(id, exchange.id)}
                    onDecline={() => review.declineOffer(id, exchange.id)}
                  />
                </MessageContent>
              </Message>
            </div>
          ))}

        </div>
      </div>

      <div className="border-t bg-background">
        <div className="mx-auto grid w-full max-w-3xl gap-3 p-4">
          {read && !editing && (
            <SignOff
              file={file}
              state={state}
              actions={{
                onApprove: () => review.approve(id),
                onReject: (reason) => review.reject(id, reason),
                onUndo: () => review.undo(id),
                onEdit: () => {
                  setEditing(true);
                  basis.current?.scrollIntoView({ block: "start", behavior: smooth() });
                },
              }}
            />
          )}
          {read && !busy && (
            <Suggestions className="w-full flex-wrap">
              {SUGGESTED.map((item) => (
                <Suggestion key={item.question} suggestion={item.question} onClick={ask}>
                  {item.label}
                </Suggestion>
              ))}
            </Suggestions>
          )}
        <PromptInput
          onSubmit={(message) => {
            const text = message.text.trim();
            if (text && read && !busy) ask(text);
          }}
        >
          <PromptInputBody>
            <PromptInputTextarea
              className="min-h-10"
              disabled={!read}
              placeholder={
                read ? "Ask the agent about this application" : "The agent reads the application first"
              }
            />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <span className="flex items-center gap-1.5 px-2 text-xs text-muted-foreground">
                <CheckIcon className="size-3.5" />
                Every request goes through BRANE
              </span>
            </PromptInputTools>
            <PromptInputSubmit status={busy ? "streaming" : undefined} disabled={busy || !read} />
          </PromptInputFooter>
        </PromptInput>
        </div>
      </div>
    </div>
  );
}
