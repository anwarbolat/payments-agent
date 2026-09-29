// MOCK DATA — replace with real navigation intents from the product.

import { PRODUCT_SHELL_ROUTES } from "./productShellNav";

export type CopilotOpenArea = {
  title: string;
  path: string;
  aliases: readonly string[];
};

/**
 * Areas Copilot can open from chat. These match the flat product nav the
 * prototype shows (Home, Transactions, Get paid, and so on).
 */
export const COPILOT_OPEN_AREAS: readonly CopilotOpenArea[] = [
  {
    title: "Home",
    path: PRODUCT_SHELL_ROUTES.home,
    aliases: ["home", "overview"],
  },
  {
    title: "Transactions",
    path: PRODUCT_SHELL_ROUTES.bankTransactions,
    aliases: ["transactions", "transaction", "banking"],
  },
  {
    title: "Invoices",
    path: PRODUCT_SHELL_ROUTES.invoices,
    aliases: ["invoices", "invoice"],
  },
  {
    title: "Payment links",
    path: "/payments",
    aliases: ["payment links", "payment link", "payments", "payment"],
  },
  {
    title: "Get paid",
    path: PRODUCT_SHELL_ROUTES.invoices,
    aliases: ["get paid"],
  },
  {
    title: "Customers",
    path: PRODUCT_SHELL_ROUTES.customers,
    aliases: ["customers", "customer"],
  },
  {
    title: "Reports",
    path: PRODUCT_SHELL_ROUTES.reports,
    aliases: ["reports", "reporting"],
  },
  {
    title: "Income tax",
    path: PRODUCT_SHELL_ROUTES.incomeTax,
    aliases: ["income tax"],
  },
  {
    title: "Settings",
    path: PRODUCT_SHELL_ROUTES.settings,
    aliases: ["settings"],
  },
  {
    title: "Business feed",
    path: PRODUCT_SHELL_ROUTES.businessFeedFull,
    aliases: ["business feed", "feed"],
  },
];

export const UNSAVED_CUSTOMER_LEAVE_QUICK_PICK_ID = "unsaved-customer-leave";

export const UNSAVED_CUSTOMER_LEAVE_STAY_OPTION_ID = "stay-on-page";
export const UNSAVED_CUSTOMER_LEAVE_DISCARD_OPTION_ID = "discard-customer";

/** Two options shown in chat when navigating away from an unsaved Copilot customer. */
export function buildUnsavedCustomerLeaveOptions(destinationTitle: string) {
  return [
    { id: UNSAVED_CUSTOMER_LEAVE_STAY_OPTION_ID, label: "Stay on this page" },
    {
      id: UNSAVED_CUSTOMER_LEAVE_DISCARD_OPTION_ID,
      label: `Discard and go to ${destinationTitle}`,
    },
  ] as const;
}

function findOpenAreaByName(area: string): CopilotOpenArea | null {
  const normalized = area.trim().toLowerCase().replace(/^(the|my)\s+/, "");
  if (!normalized) return null;

  return (
    COPILOT_OPEN_AREAS.find(
      (destination) =>
        destination.title.toLowerCase() === normalized ||
        destination.aliases.some((alias) => alias === normalized),
    ) ?? null
  );
}

/**
 * PROTOTYPE: navigate from chat by:
 * - "Open …" / "Go to …" (optional "Please")
 * - or just the area name, e.g. "Reports"
 */
export function parseOpenAreaPrompt(content: string): CopilotOpenArea | null {
  const trimmed = content.trim();
  const commandMatch = trimmed.match(
    /^(?:please\s+)?(?:open|go\s+to)\s+(.+?)\s*[.!?]?$/i,
  );
  if (commandMatch) {
    return findOpenAreaByName(commandMatch[1]);
  }

  // Bare page name only — whole message is the destination (e.g. "Reports").
  const bareMatch = trimmed.match(/^(.+?)\s*[.!?]?$/);
  if (!bareMatch) return null;
  return findOpenAreaByName(bareMatch[1]);
}
