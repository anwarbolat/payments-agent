// MOCK DATA — replace with real API responses
import {
  IconBook2,
  IconCash,
  IconReceiptTax,
  IconTrendingUp,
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
];
