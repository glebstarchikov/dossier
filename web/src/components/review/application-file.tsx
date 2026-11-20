"use client";

import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import type { LoanFileView, PieceEvent, PlannedPiece } from "@/lib/run-events";
import type { Run } from "./state";

const EASE = [0.23, 1, 0.32, 1] as const;

const MARK = {
  hidden: { label: "Details replaced", variant: "secondary" },
  kept: { label: "Bank’s own AI only", variant: "outline" },
  withheld: { label: "No AI reads this", variant: "destructive" },
} as const;

/** The headers worth showing, in reading order. BRANE sends them in lower case. */
const PROOF = [
  ["x-brane-routed-to", "X-Brane-Routed-To"],
  ["x-brane-action", "X-Brane-Action"],
  ["x-brane-redacted", "X-Brane-Redacted"],
  ["x-brane-placeholder-types", "X-Brane-Placeholder-Types"],
  ["x-brane-pii-types", "X-Brane-Pii-Types"],
  ["x-brane-semantic-matches", "X-Brane-Semantic-Matches"],
  ["x-brane-local-cause", "X-Brane-Local-Cause"],
  ["x-brane-refused-by", "X-Brane-Refused-By"],
  ["x-brane-model-resolved", "X-Brane-Model-Resolved"],
] as const;

/**
 * What the agent could not pass on, said on the passage itself. Hovering or focusing the mark
 * gives the rule and the law behind it, and BRANE's own answer for this passage as proof.
 */
function Mark({ piece }: { piece: PieceEvent }) {
  if (piece.outcome === "shared") return null;
  const mark = MARK[piece.outcome];
  const tokens = piece.placeholders.map((item) => item.token);
  const proof = PROOF.filter(([key]) => piece.headers?.[key]);
  return (
    <HoverCard openDelay={100} closeDelay={100}>
      <HoverCardTrigger asChild>
        <Badge asChild variant={mark.variant}>
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.18, ease: EASE }}
          >
            {mark.label}
          </motion.button>
        </Badge>
      </HoverCardTrigger>
      <HoverCardContent align="start" className="grid w-96 max-w-[calc(100vw-2rem)] gap-3">
        <p>
          {piece.outcome === "hidden" && tokens.length > 0 && (
            <>
              The outside AI received <span className="font-mono">{tokens.join(", ")}</span> in
              place of the shaded {tokens.length === 1 ? "value" : "values"}.{" "}
            </>
          )}
          Rule {piece.rule}: {piece.why} {piece.law}.
        </p>
        {proof.length > 0 && (
          <div className="grid gap-1.5 border-t pt-3">
            <p className="text-xs text-muted-foreground">BRANE’s answer for this passage</p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-xs">
              {proof.map(([key, name]) => (
                <div key={key} className="contents">
                  <dt className="text-muted-foreground">{name}</dt>
                  <dd className="min-w-0 wrap-anywhere">{piece.headers[key].replaceAll(",", ", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  );
}

/** The passage as typed. Once read, the values BRANE swapped for placeholders are shaded. */
function Passage({ piece, read }: { piece: PlannedPiece; read?: PieceEvent }) {
  if (!read || read.outcome !== "hidden") return <>{piece.text}</>;
  return (
    <>
      {read.parts.map((part, at) =>
        typeof part === "string" ? (
          part
        ) : (
          <span key={at} className="-mx-0.5 rounded-sm bg-secondary box-decoration-clone px-0.5">
            {part.value}
          </span>
        ),
      )}
    </>
  );
}

/**
 * The application as the bank holds it, in the passages the agent sends one by one.
 * A mark appears on a passage once BRANE has answered for it and it could not be passed on as typed.
 */
export function ApplicationFile({ file, run }: { file: LoanFileView; run?: Run }) {
  const sections = file.pieces.reduce<{ title: string; pieces: PlannedPiece[] }[]>((all, piece) => {
    const last = all[all.length - 1];
    if (last?.title === piece.section) last.pieces.push(piece);
    else all.push({ title: piece.section, pieces: [piece] });
    return all;
  }, []);
  const reading = Boolean(run && !run.done);

  return (
    <div className="flex flex-col gap-6">
      {sections.map((section) => (
        <section key={section.title} className="grid gap-2">
          <h2 className="text-sm font-medium">{section.title}</h2>
          <ul className="divide-y rounded-xl border text-sm">
            {section.pieces.map((piece) => {
              const read = run?.pieces[piece.id];
              return (
                <li key={piece.id} className="relative flex flex-wrap items-center gap-2 px-3 py-2.5">
                  <span
                    aria-hidden
                    data-on={reading && run?.latest === piece.id}
                    className="pointer-events-none absolute inset-0 bg-muted opacity-0 transition-opacity duration-300 data-[on=true]:opacity-100 data-[on=true]:duration-100"
                  />
                  <span className="relative min-w-0 wrap-anywhere">
                    <Passage piece={piece} read={read} />
                  </span>
                  {read && (
                    <span className="relative flex">
                      <Mark piece={read} />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {file.documents.length > 0 && (
        <section className="grid gap-2">
          <h2 className="text-sm font-medium">Documents on file</h2>
          <ul className="divide-y rounded-xl border text-sm">
            {file.documents.map((document) => (
              <li key={document.name} className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2.5">
                <span className="min-w-0 wrap-anywhere">{document.name}</span>
                <span className="text-muted-foreground">{document.provided ? "Provided" : "Missing"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
