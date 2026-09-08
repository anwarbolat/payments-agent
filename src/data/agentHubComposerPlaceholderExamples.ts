// MOCK DATA — cycling ask-box hints for Business feed v2 (maps to quick actions: Create, Report, Chase, Reconcile, Pay)

/** Suffix only — rendered after “Ask Sage Copilot to ” in the typewriter placeholder. */
export const AGENT_HUB_COMPOSER_PLACEHOLDER_EXAMPLES_V2 = [
  "create a sales invoice for a customer.",
  "show profit and loss for the last quarter.",
  "list all overdue sales invoices.",
  "match this week's bank transactions.",
  "schedule supplier payments due this week.",
] as const;

export const AGENT_HUB_COMPOSER_PLACEHOLDER_BASE = "Ask Sage Copilot";
export const AGENT_HUB_COMPOSER_PLACEHOLDER_CONNECTOR = " to ";
