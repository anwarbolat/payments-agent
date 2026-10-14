import { PRODUCT_SHELL_ROUTES } from "./productShellNav";

/**
 * Short, page-aware Copilot composer placeholders.
 * Keep each line punchy — shown in the floating / in-chat ask field.
 */
const DEFAULT_PLACEHOLDER = "Work with Copilot";

type PlaceholderRule = {
  /** Longest / most specific prefixes win. */
  match: string | ((pathname: string) => boolean);
  placeholder: string;
};

const PLACEHOLDER_RULES: readonly PlaceholderRule[] = [
  {
    match: (pathname) =>
      pathname === PRODUCT_SHELL_ROUTES.businessFeed ||
      pathname === PRODUCT_SHELL_ROUTES.businessFeedLegacy ||
      pathname === PRODUCT_SHELL_ROUTES.businessFeedFull ||
      pathname === PRODUCT_SHELL_ROUTES.v3Home ||
      pathname === PRODUCT_SHELL_ROUTES.home ||
      pathname === "/",
    placeholder: "What's on your mind today?",
  },
  { match: "/customers", placeholder: "Talk through my customers" },
  { match: "/invoices", placeholder: "Help with an invoice" },
  { match: "/expenses", placeholder: "Sort out an expense" },
  { match: "/bills", placeholder: "Check a bill with me" },
  { match: "/suppliers", placeholder: "Ask about a supplier" },
  { match: "/bank/transactions", placeholder: "Review bank activity" },
  { match: "/bank/accounts", placeholder: "Talk through my accounts" },
  { match: "/bank", placeholder: "Help with banking" },
  { match: "/pay-runs", placeholder: "Walk me through payroll" },
  { match: "/employees", placeholder: "Ask about my team" },
  { match: "/leave", placeholder: "Check leave balances" },
  { match: "/pensions", placeholder: "Ask about pensions" },
  { match: "/reports", placeholder: "Dig into a report" },
  { match: "/vat", placeholder: "Talk through VAT" },
  { match: "/tax/income-tax", placeholder: "Ask about income tax" },
  { match: "/tax/cis", placeholder: "Help with CIS" },
  { match: "/tax", placeholder: "Talk through tax" },
  { match: "/insights", placeholder: "Show me what matters" },
  { match: "/pulse", placeholder: "How's the business looking?" },
  { match: "/activity", placeholder: "Catch me up on activity" },
  { match: "/agents", placeholder: "Set up an agent" },
  { match: "/settings", placeholder: "Help me tweak settings" },
  { match: "/connectors", placeholder: "Connect something new" },
];

function ruleMatches(rule: PlaceholderRule, pathname: string): boolean {
  if (typeof rule.match === "function") {
    return rule.match(pathname);
  }
  return pathname === rule.match || pathname.startsWith(`${rule.match}/`);
}

/** Resolve the in-line Copilot placeholder for the current product route. */
export function getCopilotContextualPlaceholder(pathname: string): string {
  // Prefer longer path prefixes so /tax/income-tax beats /tax.
  const ranked = [...PLACEHOLDER_RULES].sort((a, b) => {
    const aLen = typeof a.match === "string" ? a.match.length : 0;
    const bLen = typeof b.match === "string" ? b.match.length : 0;
    return bLen - aLen;
  });

  for (const rule of ranked) {
    if (ruleMatches(rule, pathname)) {
      return rule.placeholder;
    }
  }

  return DEFAULT_PLACEHOLDER;
}

export const COPILOT_DEFAULT_PLACEHOLDER = DEFAULT_PLACEHOLDER;
