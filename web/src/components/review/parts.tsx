"use client";

import { BanIcon, CheckIcon, FileTextIcon, ListChecksIcon, PenLineIcon, XIcon } from "lucide-react";
import { useState } from "react";
import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtStep,
} from "@/components/ai-elements/chain-of-thought";
import {
  Confirmation,
  ConfirmationAccepted,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationRejected,
  ConfirmationRequest,
  ConfirmationTitle,
  type ConfirmationProps,
} from "@/components/ai-elements/confirmation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { REVIEWER } from "@/lib/bank";
import type { LoanFileView } from "@/lib/run-events";
import { tally, type AppState, type BasisRow, type Run } from "./state";

/** The agent's read of the file, one step per section, as it happens. */
export function Steps({ file, run }: { file: LoanFileView; run: Run }) {
  const total = file.pieces.length;
  const answered = Object.keys(run.pieces).length;
  const titles = [...new Set(file.pieces.map((piece) => piece.section))];
  const sections = titles.map((title) => {
    const pieces = file.pieces.filter((piece) => piece.section === title);
    const read = pieces.flatMap((piece) => run.pieces[piece.id] ?? []);
    return { title, read, complete: read.length === pieces.length };
  });
  const next = sections.findIndex((section) => !section.complete);

  return (
    // Open while the agent is reading; folds to one line once it is done so the analysis leads.
    <ChainOfThought key={String(run.done)} defaultOpen={!run.done}>
      <ChainOfThoughtHeader>
        {run.done ? `Read ${total} passages through BRANE` : "Reading the file through BRANE"}
      </ChainOfThoughtHeader>
      <ChainOfThoughtContent>
        {sections.map((section, at) => (
          <ChainOfThoughtStep
            key={section.title}
            icon={FileTextIcon}
            label={section.title}
            description={
              section.complete ? tally(section.read.map((piece) => piece.outcome)) : undefined
            }
            status={
              section.complete
                ? "complete"
                : at === next || section.read.length > 0
                  ? "active"
                  : "pending"
            }
          />
        ))}
        <ChainOfThoughtStep
          icon={ListChecksIcon}
          label="Checked for missing documents"
          status={run.check ? "complete" : answered === total ? "active" : "pending"}
        />
        <ChainOfThoughtStep
          icon={PenLineIcon}
          label="Worked out the analysis"
          status={run.done ? "complete" : run.check ? "active" : "pending"}
        />
      </ChainOfThoughtContent>
    </ChainOfThought>
  );
}

export interface BasisActions {
  onApprove: () => void;
  onReject: (reason: string) => void;
  onSave: (rows: BasisRow[]) => void;
  onUndo: () => void;
}

/** The decision basis and the sign-off. Nothing is final until a person approves it. */
export function Basis({
  file,
  state,
  actions,
}: {
  file: LoanFileView;
  state: AppState;
  actions: BasisActions;
}) {
  const [mode, setMode] = useState<"idle" | "editing" | "rejecting">("idle");
  const [draft, setDraft] = useState<BasisRow[]>(state.rows);
  const [reason, setReason] = useState("");
  const { review } = state;
  const leftOut = state.run?.basis?.leftOut;
  const rows = mode === "editing" ? draft : state.rows;

  const approval =
    review.status === "pending"
      ? { id: file.id }
      : { id: file.id, approved: review.status === "approved", reason: review.reason };
  const confirmationState = (
    review.status === "pending" ? "approval-requested" : "approval-responded"
  ) as ConfirmationProps["state"];

  return (
    <>
      <Card size="sm">
        <CardHeader>
          <CardTitle>Decision basis</CardTitle>
          <CardDescription>
            Put together from the passages the agent was allowed to use. It does not recommend
            approving or rejecting the loan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4">
            {rows.map((row, index) => (
              <div key={row.label} className="grid gap-1">
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd>
                  {mode === "editing" ? (
                    <Textarea
                      aria-label={row.label}
                      rows={2}
                      value={row.value}
                      onChange={(event) =>
                        setDraft((current) =>
                          current.map((item, at) =>
                            at === index ? { ...item, value: event.target.value } : item,
                          ),
                        )
                      }
                    />
                  ) : (
                    row.value
                  )}
                </dd>
                {mode !== "editing" && row.sources.length > 0 && (
                  <dd className="text-xs text-muted-foreground">From {row.sources.join(" · ")}</dd>
                )}
              </div>
            ))}
          </dl>
          {leftOut && (
            <p className="mt-4 flex gap-2 text-muted-foreground">
              <BanIcon className="mt-0.5 size-4 shrink-0" />
              {leftOut}
            </p>
          )}
        </CardContent>
        {mode === "editing" && (
          <CardFooter className="gap-2">
            <Button
              size="sm"
              onClick={() => {
                actions.onSave(draft);
                setMode("idle");
              }}
            >
              Save changes
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setMode("idle")}>
              Discard changes
            </Button>
          </CardFooter>
        )}
      </Card>

      {mode === "rejecting" ? (
        <div className="grid gap-3 rounded-xl border bg-background p-4">
          <label className="grid gap-2 text-sm font-medium">
            Why are you rejecting it? Optional.
            <Textarea
              rows={2}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="font-normal"
            />
          </label>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                actions.onReject(reason.trim());
                setMode("idle");
              }}
            >
              Reject the basis
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setMode("idle")}>
              Keep reviewing
            </Button>
          </div>
        </div>
      ) : (
        mode === "idle" && (
          <Confirmation approval={approval} state={confirmationState} className="bg-background">
            <ConfirmationTitle>
              <ConfirmationRequest>
                Record this as the decision basis? Nothing is final until you approve it.
              </ConfirmationRequest>
              <ConfirmationAccepted>
                <span className="flex items-center gap-2 text-foreground">
                  <CheckIcon className="size-4 shrink-0" />
                  Approved by {REVIEWER.name}, {review.status !== "pending" && review.at}.
                </span>
              </ConfirmationAccepted>
              <ConfirmationRejected>
                <span className="flex items-start gap-2 text-foreground">
                  <XIcon className="mt-0.5 size-4 shrink-0" />
                  <span>
                    Rejected by {REVIEWER.name}, {review.status !== "pending" && review.at}.
                    {review.status === "rejected" && review.reason ? ` ${review.reason}` : ""}
                  </span>
                </span>
              </ConfirmationRejected>
            </ConfirmationTitle>
            <ConfirmationActions>
              <ConfirmationAction variant="ghost" onClick={() => setMode("rejecting")}>
                Reject
              </ConfirmationAction>
              <ConfirmationAction
                variant="outline"
                onClick={() => {
                  setDraft(state.rows);
                  setMode("editing");
                }}
              >
                Edit
              </ConfirmationAction>
              <ConfirmationAction onClick={actions.onApprove}>Approve</ConfirmationAction>
            </ConfirmationActions>
          </Confirmation>
        )
      )}

      {review.status !== "pending" && mode === "idle" && (
        <div>
          <Button size="sm" variant="ghost" onClick={actions.onUndo}>
            Undo this decision
          </Button>
        </div>
      )}
    </>
  );
}
