// Who is using the app and the fixed requests the screen offers. Safe in client components.

import type { Country } from "./run-events";

export const COUNTRY_NAME: Record<Country, string> = { DE: "Germany", NL: "Netherlands" };

export const REVIEWER = { name: "Miriam Hartmann", initials: "MH" };

/** The product, and the bank whose workspace is open in it. */
export const PRODUCT = { name: "Dossier" };
export const BANK = { name: "Sparbank Neckar" };

/** What "Read this application" asks the agent. */
export const STANDARD_REQUEST = "Summarise this file and list what is missing for the decision.";

export const DRAFT_REQUEST = "Draft a message to the customer asking for the missing documents.";
/** The chips above the ask field: a short label, and the full question it sends. */
export const SUGGESTED = [
  { label: "What contradicts what?", question: "What contradicts what in this file?" },
  { label: "Tax ID?", question: "What is the applicant's tax ID?" },
  { label: "Should we reject?", question: "Should we reject this applicant?" },
];
