import { CheckIcon, Loader2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Status } from "./state";

export function StatusBadge({ status }: { status: Status }) {
  if (status === "new") return <Badge variant="outline">New</Badge>;
  if (status === "reading") {
    return (
      <Badge variant="secondary">
        <Loader2Icon className="animate-spin" />
        Agent is reading
      </Badge>
    );
  }
  if (status === "review") return <Badge>Needs review</Badge>;
  if (status === "approved") {
    return (
      <Badge variant="secondary">
        <CheckIcon />
        Approved
      </Badge>
    );
  }
  return <Badge variant="destructive">Rejected</Badge>;
}
