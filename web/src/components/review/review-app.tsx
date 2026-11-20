"use client";

import { PanelLeftCloseIcon, PanelLeftOpenIcon, PanelRightCloseIcon, PanelRightOpenIcon } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { useGroupRef, usePanelRef } from "react-resizable-panels";
import { AppSidebar, type View } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";
import { COUNTRY_NAME } from "@/lib/bank";
import type { LoanFileView, RuleInfo } from "@/lib/run-events";
import { ApplicationFile } from "./application-file";
import { Copilot } from "./copilot";
import { statusOf } from "./state";
import { StatusBadge } from "./status-badge";
import { ActivityTable, RulesTable } from "./tables";
import { useReview } from "./use-review";

/** A titled section of the workspace. `action` is its own hide button. */
function Pane({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="flex flex-col md:h-full md:min-h-0">
      <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b px-4">
        <h2 className="text-sm font-medium">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

/** Facts about the record itself, at the top of the application where they belong. */
function RecordFacts({ file }: { file: LoanFileView }) {
  const facts = [
    ["Reference", file.id],
    ["Received", file.received],
    ["Country", COUNTRY_NAME[file.country]],
  ];
  return (
    <dl className="grid grid-cols-1 gap-3 text-sm @md:grid-cols-3 @md:gap-4">
      {facts.map(([label, value]) => (
        <div key={label} className="grid gap-1">
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function HideButton({
  label,
  side,
  onClick,
}: {
  label: string;
  side: "left" | "right";
  onClick: () => void;
}) {
  const Icon = side === "left" ? PanelLeftCloseIcon : PanelRightCloseIcon;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} onClick={onClick}>
          <Icon />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Three parts: the log of applications at the side, the open application, and the agent.
 * The application and the agent are separate panes: drag the line between them to resize,
 * or hide either one to give the other the full width.
 */
export function ReviewApp({ files, rules }: { files: LoanFileView[]; rules: RuleInfo[] }) {
  const review = useReview(files, rules);
  const isMobile = useIsMobile();
  const [view, setView] = useState<View>({ kind: "application", id: files[0].id });
  const [hidden, setHidden] = useState({ file: false, agent: false });
  const group = useGroupRef();
  const filePanel = usePanelRef();
  const agentPanel = usePanelRef();
  const only = { application: { application: 100, agent: 0 }, agent: { application: 0, agent: 100 } };
  /** Hide one pane; the other takes the full width. */
  const hide = (pane: "application" | "agent") =>
    group.current?.setLayout(only[pane === "application" ? "agent" : "application"]);
  /** Show a pane again. When the window has no room for both, the other one makes way. */
  const show = (pane: "application" | "agent") => {
    const panel = pane === "application" ? filePanel : agentPanel;
    group.current?.setLayout({ application: 56, agent: 44 });
    if (panel.current?.isCollapsed()) group.current?.setLayout(only[pane]);
  };

  const application =
    view.kind === "application" ? files.find((item) => item.id === view.id) : undefined;
  const state = application ? review.states[application.id] : undefined;

  const file = application && (
    <div className="@container flex flex-col gap-6 p-4 md:p-6">
      <RecordFacts file={application} />
      <ApplicationFile file={application} run={state?.run} />
    </div>
  );
  const agent = application && state && (
    <Copilot key={application.id} file={application} state={state} review={review} />
  );

  return (
    <MotionConfig reducedMotion="user">
    <SidebarProvider>
      <AppSidebar files={files} view={view} onView={setView} states={review.states} />
      <SidebarInset className="md:h-svh md:overflow-hidden md:peer-data-[variant=inset]:h-[calc(100svh-1rem)]">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-vertical:h-4 data-vertical:self-auto"
          />
          {application && state ? (
            <>
              <h1 className="truncate text-base font-semibold">{application.applicant}</h1>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={statusOf(state)}
                  className="flex"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <StatusBadge status={statusOf(state)} />
                </motion.span>
              </AnimatePresence>
              <div className="ml-auto flex items-center gap-2">
                {hidden.file && !isMobile && (
                  <Button variant="outline" size="sm" onClick={() => show("application")}>
                    <PanelLeftOpenIcon data-icon="inline-start" />
                    Show the application
                  </Button>
                )}
                {hidden.agent && !isMobile && (
                  <Button variant="outline" size="sm" onClick={() => show("agent")}>
                    <PanelRightOpenIcon data-icon="inline-start" />
                    Show the agent
                  </Button>
                )}
              </div>
            </>
          ) : (
            <h1 className="text-base font-semibold">
              {view.kind === "rules" ? "Rules" : "Activity"}
            </h1>
          )}
        </header>

        {!application || !state ? (
          <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
            {view.kind === "rules" ? <RulesTable rules={rules} /> : <ActivityTable log={review.log} />}
          </main>
        ) : isMobile ? (
          <div className="flex flex-col">
            <Pane title="Agent">{agent}</Pane>
            <Pane title="Application">{file}</Pane>
          </div>
        ) : (
          <ResizablePanelGroup groupRef={group} orientation="horizontal" className="min-h-0 flex-1">
            <ResizablePanel
              id="application"
              panelRef={filePanel}
              collapsible
              collapsedSize={0}
              minSize={300}
              defaultSize="56"
              onResize={(size) =>
                setHidden((current) => ({ ...current, file: size.inPixels === 0 }))
              }
            >
              <Pane
                title="Application"
                action={
                  <HideButton
                    label="Hide the application"
                    side="left"
                    onClick={() => hide("application")}
                  />
                }
              >
                <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                  {file}
                </div>
              </Pane>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel
              id="agent"
              panelRef={agentPanel}
              collapsible
              collapsedSize={0}
              minSize={340}
              defaultSize="44"
              onResize={(size) =>
                setHidden((current) => ({ ...current, agent: size.inPixels === 0 }))
              }
            >
              <Pane
                title="Agent"
                action={
                  <HideButton
                    label="Hide the agent"
                    side="right"
                    onClick={() => hide("agent")}
                  />
                }
              >
                {agent}
              </Pane>
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </SidebarInset>
    </SidebarProvider>
    </MotionConfig>
  );
}
