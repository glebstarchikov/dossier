"use client";

import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { LoanFileView, PieceEvent, PlannedPiece } from "@/lib/run-events";
import type { Run } from "./state";

const EASE = [0.23, 1, 0.32, 1] as const;

const MARK = {
  hidden: { label: "Hidden from the AI", variant: "secondary" },
  kept: { label: "In-house only", variant: "outline" },
  withheld: { label: "Not sent", variant: "destructive" },
} as const;

/** What the agent could not pass on, said on the passage itself, with the rule behind it on hover. */
function Mark({ piece }: { piece: PieceEvent }) {
  if (piece.outcome === "shared") return null;
  const mark = MARK[piece.outcome];
  const tokens = piece.placeholders.map((item) => item.token);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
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
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">
        {piece.outcome === "hidden" && tokens.length > 0 && (
          <>
            The AI received <span className="font-mono">{tokens.join(", ")}</span> in place of the
            shaded {tokens.length === 1 ? "value" : "values"}.{" "}
          </>
        )}
        Rule {piece.rule}: {piece.why} {piece.law}.
      </TooltipContent>
    </Tooltip>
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
