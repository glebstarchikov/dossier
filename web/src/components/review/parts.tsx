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
    <ChainOfThought key={String(run.done)} defaultOpen={!run.done} className="max-w-none">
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

/** The decision basis. Editing is started from the sign-off at the end of the pane. */
export function Basis({
  state,
  editing,
  onSave,
  onDiscard,
}: {
  state: AppState;
  editing: boolean;
  onSave: (rows: BasisRow[]) => void;
  onDiscard: () => void;
}) {
  const [draft, setDraft] = useState<BasisRow[]>(state.rows);
  // Rule ids belong on the marks and the Rules screen, not in a sentence.
  const leftOut = state.run?.basis?.leftOut.replace(/\s*\(R\d+\)/g, "");
  const rows = editing ? draft : state.rows;

  return (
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
                {editing ? (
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
                  <span className="whitespace-pre-line">{row.value}</span>
                )}
              </dd>
              {!editing && row.sources.length > 0 && (
                <dd className="text-xs text-muted-foreground">From {row.sources.join(", ")}</dd>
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
      {editing && (
        <CardFooter className="gap-2">
          <Button size="sm" onClick={() => onSave(draft)}>
            Save changes
          </Button>
          <Button size="sm" variant="ghost" onClick={onDiscard}>
            Discard changes
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

/**
 * Something the agent suggests doing next. It never acts on its own: the officer starts it,
 * and whatever it produces still waits for a person.
 */
export function NextStep({
  documents,
  onDraft,
  onDismiss,
}: {
  documents: string[];
  onDraft: () => void;
  onDismiss: () => void;
}) {
  const count = documents.length;
  return (
    <Confirmation
      approval={{ id: "next-step" }}
      state={"approval-requested" as ConfirmationProps["state"]}
      className="bg-background"
    >
      <ConfirmationTitle>
        <ConfirmationRequest>
          <span className="grid gap-1">
            <span className="text-foreground">
              Next step: ask the customer for the {count === 1 ? "missing document" : `${count} missing documents`}?
            </span>
            <span>
              {documents.join("; ")}. I draft the message without the customer’s name going to the
              outside AI. Nothing is sent until you send it.
            </span>
          </span>
        </ConfirmationRequest>
      </ConfirmationTitle>
      <ConfirmationActions>
        <ConfirmationAction variant="ghost" onClick={onDismiss}>
          Not now
        </ConfirmationAction>
        <ConfirmationAction variant="outline" onClick={onDraft}>
          Draft it
        </ConfirmationAction>
      </ConfirmationActions>
    </Confirmation>
  );
}

export interface SignOffActions {
  onApprove: () => void;
  onReject: (reason: string) => void;
  onEdit: () => void;
  onUndo: () => void;
}

/** The sign-off: the last thing in the agent pane, below any questions. Nothing is final until a person approves. */
export function SignOff({
  file,
  state,
  actions,
}: {
  file: LoanFileView;
  state: AppState;
  actions: SignOffActions;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const { review } = state;

  const approval =
    review.status === "pending"
      ? { id: file.id }
      : { id: file.id, approved: review.status === "approved", reason: review.reason };
  const confirmationState = (
    review.status === "pending" ? "approval-requested" : "approval-responded"
  ) as ConfirmationProps["state"];

  if (rejecting) {
    return (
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
              setRejecting(false);
            }}
          >
            Reject the basis
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setRejecting(false)}>
            Keep reviewing
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Confirmation
        approval={approval}
        state={confirmationState}
        className="flex-row flex-wrap items-center justify-between gap-x-4 bg-background"
      >
        <ConfirmationTitle>
          <ConfirmationRequest>Sign off the decision basis?</ConfirmationRequest>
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
        <ConfirmationActions className="ml-auto self-auto">
          <ConfirmationAction variant="ghost" onClick={() => setRejecting(true)}>
            Reject
          </ConfirmationAction>
          <ConfirmationAction variant="outline" onClick={actions.onEdit}>
            Edit
          </ConfirmationAction>
          <ConfirmationAction onClick={actions.onApprove}>Approve basis</ConfirmationAction>
        </ConfirmationActions>
      </Confirmation>

      {review.status !== "pending" && (
        <div>
          <Button size="sm" variant="ghost" onClick={actions.onUndo}>
            Undo this decision
          </Button>
        </div>
      )}
    </>
  );
}
