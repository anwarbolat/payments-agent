// MOCK DATA — replace with real API responses

import { PRODUCT_SHELL_SETUP } from "./productShellNav";

export type SetupGuideStepStatus = "complete" | "current" | "upcoming";

export type SetupGuideStep = {
  id: string;
  title: string;
  description: string;
  status: SetupGuideStepStatus;
  /** Shown for the current step — prototype CTA only. */
  actionLabel?: string;
};

export const SETUP_GUIDE_PAGE = {
  title: PRODUCT_SHELL_SETUP.label,
  subtitle:
    "Finish these steps to get Rose & Rye Bakery Ltd ready for day-to-day bookkeeping.",
  progressLabel: "Overall progress",
} as const;

export const SETUP_GUIDE_STEPS: SetupGuideStep[] = [
  {
    id: "company",
    title: "Confirm company details",
    description: "Legal name, trading address, and Companies House number for Rose & Rye Bakery Ltd.",
    status: "complete",
  },
  {
    id: "chart-of-accounts",
    title: "Review chart of accounts",
    description: "Retail bakery template applied — check categories match how you track sales and costs.",
    status: "complete",
  },
  {
    id: "vat",
    title: "Set up VAT",
    description: "Standard rate scheme with quarterly returns; first period ends 30 Jun 2026.",
    status: "complete",
  },
  {
    id: "bank",
    title: "Connect your bank",
    description: "Link your business current account so transactions import automatically each day.",
    status: "current",
    actionLabel: "Connect bank account",
  },
  {
    id: "customers",
    title: "Add your first customers",
    description: "Import wholesale clients or add walk-in regulars you invoice on account.",
    status: "upcoming",
  },
  {
    id: "suppliers",
    title: "Add suppliers",
    description: "Set up Northern Supplies Ltd and other regular vendors for bills and payments.",
    status: "upcoming",
  },
  {
    id: "opening-balances",
    title: "Enter opening balances",
    description: "Bring across balances from your previous system as at 1 Apr 2026.",
    status: "upcoming",
  },
];
