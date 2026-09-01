// MOCK DATA — replace with real API responses
import {
  IconArrowsLeftRight,
  IconBook2,
  IconCash,
  IconCashBanknote,
  IconFileInvoice,
  IconReceiptTax,
  IconTrendingUp,
  IconUserPlus,
  IconUsers,
  type Icon,
} from "@tabler/icons-react";

export const BUSINESS_DESCRIPTION_EXAMPLES = [
  "We’re a five-person transport company.",
  "We invoice after each job and customers pay by bank transfer.",
  "We use the flat rate VAT scheme.",
  "I’d like help staying on top of cash flow.",
] as const;

export type WelcomeIntentPrompt = {
  id: string;
  label: string;
  prompt: string;
  icon: Icon;
};

export const WELCOME_INTENT_PROMPTS: WelcomeIntentPrompt[] = [
  {
    id: "get-paid",
    label: "Get paid faster",
    prompt: "I’d like help getting paid faster.",
    icon: IconCash,
  },
  {
    id: "first-invoice",
    label: "Create first invoice",
    prompt: "I’d like help creating my first invoice.",
    icon: IconFileInvoice,
  },
  {
    id: "cash-flow",
    label: "Manage cash flow",
    prompt: "I’d like help staying on top of cash flow.",
    icon: IconTrendingUp,
  },
  {
    id: "bookkeeping",
    label: "Simplify bookkeeping",
    prompt: "I’d like help reducing bookkeeping admin.",
    icon: IconBook2,
  },
  {
    id: "vat",
    label: "Prepare for VAT",
    prompt: "I’d like help preparing for VAT and staying compliant.",
    icon: IconReceiptTax,
  },
  {
    id: "payroll",
    label: "Run payroll",
    prompt: "I’d like help running payroll and paying my team.",
    icon: IconCashBanknote,
  },
  {
    id: "hr",
    label: "Manage my team",
    prompt: "I’d like help managing my team and HR.",
    icon: IconUsers,
  },
  {
    id: "accountant",
    label: "Connect my accountant",
    prompt: "I’d like help connecting my accountant.",
    icon: IconUserPlus,
  },
  {
    id: "switch-provider",
    label: "Move from another provider",
    prompt: "I’d like help moving from another accounting provider.",
    icon: IconArrowsLeftRight,
  },
];

function summarizeSelectedIntents(selectedIntentIds: string[]): string {
  const intentPhrases = WELCOME_INTENT_PROMPTS.filter((intent) =>
    selectedIntentIds.includes(intent.id),
  ).map((intent) =>
    intent.prompt
      .replace(/^I['’]d like help /i, "")
      .replace(/\.$/, ""),
  );

  if (intentPhrases.length === 0) return "";
  if (intentPhrases.length === 1) {
    return `I'd like help ${intentPhrases[0]}.`;
  }
  if (intentPhrases.length === 2) {
    return `I'd like help ${intentPhrases[0]} and ${intentPhrases[1]}.`;
  }

  return `I'd like help ${intentPhrases.slice(0, -1).join(", ")}, and ${intentPhrases.at(-1)}.`;
}

export function buildWelcomeOnboardingMessage(
  description: string,
  selectedIntentIds: string[],
): string {
  const intentSummary = summarizeSelectedIntents(selectedIntentIds);
  const trimmedDescription = description.trim();

  if (!trimmedDescription) return intentSummary;
  if (!intentSummary) return trimmedDescription;

  return `${intentSummary}\n\n${trimmedDescription}`;
}
