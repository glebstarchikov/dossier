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
export const DECISION_REQUEST = "Should we reject this applicant?";
export const QUESTIONS = ["What contradicts what in this file?", "What is the applicant's tax ID?"];
