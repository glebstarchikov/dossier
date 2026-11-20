"use client";

import { HistoryIcon, ScaleIcon } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import type { ComponentProps } from "react";
import { Logo } from "@/components/logo";
import { statusOf, type AppState, type Status } from "@/components/review/state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { BANK, PRODUCT, REVIEWER } from "@/lib/bank";
import type { LoanFileView } from "@/lib/run-events";

/** What the main area shows: one application, or one of the two reference screens. */
export type View = { kind: "application"; id: string } | { kind: "rules" } | { kind: "activity" };

const MovingItem = motion.create(SidebarMenuItem);

const GROUPS: { title: string; statuses: Status[] }[] = [
  { title: "Waiting for you", statuses: ["review"] },
  { title: "New", statuses: ["new", "reading"] },
  { title: "Signed off", statuses: ["approved", "rejected"] },
];

/** The log of applications as they arrive from the portal, grouped by where they stand. */
export function AppSidebar({
  files,
  view,
  onView,
  states,
  ...props
}: ComponentProps<typeof Sidebar> & {
  files: LoanFileView[];
  view: View;
  onView: (view: View) => void;
  states: Record<string, AppState>;
}) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Logo className="size-8 shrink-0" />
          <div className="grid text-sm leading-tight">
            <span className="truncate font-medium">{PRODUCT.name}</span>
            <span className="truncate text-xs text-muted-foreground">{BANK.name}</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <LayoutGroup>
        {GROUPS.map((group) => {
          const items = files.filter((item) =>
            group.statuses.includes(statusOf(states[item.id])),
          );
          if (items.length === 0) return null;
          return (
            <SidebarGroup key={group.title}>
              <SidebarGroupLabel>
                {group.title}
                <span className="ml-auto tabular-nums">{items.length}</span>
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <MovingItem
                      key={item.id}
                      layoutId={item.id}
                      layout="position"
                      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                    >
                      <SidebarMenuButton
                        size="lg"
                        isActive={view.kind === "application" && view.id === item.id}
                        onClick={() => onView({ kind: "application", id: item.id })}
                      >
                        <div className="grid flex-1 text-left leading-tight">
                          <span className="truncate font-medium">{item.applicant}</span>
                          <span className="truncate text-xs text-muted-foreground">
                            {item.loan}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </MovingItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
        </LayoutGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={view.kind === "rules"}
              onClick={() => onView({ kind: "rules" })}
            >
              <ScaleIcon />
              <span>Rules</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={view.kind === "activity"}
              onClick={() => onView({ kind: "activity" })}
            >
              <HistoryIcon />
              <span>Activity</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarSeparator />
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Avatar className="size-8 rounded-lg">
            <AvatarFallback className="rounded-lg">{REVIEWER.initials}</AvatarFallback>
          </Avatar>
          <div className="grid text-sm leading-tight">
            <span className="truncate font-medium">{REVIEWER.name}</span>
            <span className="truncate text-xs text-muted-foreground">Loan officer</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
