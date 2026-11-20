// GET /api/applications: the inbox list and the rule texts, from data/synthetic/
// and policy/policy.json. Shapes: ApplicationSummary and RuleInfo in @/lib/run-events.

import { listApplications, listRules } from "@/lib/applications";

export async function GET() {
  return Response.json({ applications: listApplications(), rules: listRules() });
}
