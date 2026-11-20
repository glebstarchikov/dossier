"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { RuleInfo } from "@/lib/run-events";
import type { LogEntry } from "./state";

function Intro({ children }: { children: string }) {
  return <p className="max-w-prose text-sm text-muted-foreground">{children}</p>;
}

export function RulesTable({ rules }: { rules: RuleInfo[] }) {
  return (
    <div className="flex flex-col gap-4">
      <Intro>What BRANE does with each kind of data before anything reaches an outside AI model, and the law each rule rests on.</Intro>
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-16">Rule</TableHead>
              <TableHead>Applies to</TableHead>
              <TableHead>What happens</TableHead>
              <TableHead className="hidden lg:table-cell">Germany</TableHead>
              <TableHead className="hidden lg:table-cell">Netherlands</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rules.map((rule) => (
              <TableRow key={rule.id}>
                <TableCell className="align-top font-medium">{rule.id}</TableCell>
                <TableCell className="align-top whitespace-normal">
                  <div className="grid gap-1">
                    <span>{rule.data}</span>
                    <span className="text-xs text-muted-foreground">{rule.why}</span>
                  </div>
                </TableCell>
                <TableCell className="align-top whitespace-normal">{rule.action}</TableCell>
                <TableCell className="hidden align-top whitespace-normal text-muted-foreground lg:table-cell">
                  {rule.law.DE}
                </TableCell>
                <TableCell className="hidden align-top whitespace-normal text-muted-foreground lg:table-cell">
                  {rule.law.NL}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export function ActivityTable({ log }: { log: LogEntry[] }) {
  return (
    <div className="flex flex-col gap-4">
      <Intro>Every step the agent and the reviewers took, newest first. The log shows what was decided and why, never the protected values.</Intro>
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-40">Time</TableHead>
              <TableHead className="hidden md:table-cell">Applicant</TableHead>
              <TableHead>What happened</TableHead>
              <TableHead className="w-16 text-right">Rule</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {log
              .slice()
              .reverse()
              .map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="align-top text-muted-foreground">{entry.time}</TableCell>
                  <TableCell className="hidden align-top md:table-cell">{entry.applicant}</TableCell>
                  <TableCell className="align-top whitespace-normal">{entry.text}</TableCell>
                  <TableCell className="text-right align-top text-muted-foreground">
                    {entry.rule ?? ""}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
