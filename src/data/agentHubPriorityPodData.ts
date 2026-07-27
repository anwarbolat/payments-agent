// MOCK DATA — replace with real API responses

import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";
import { VAT_REGISTRATION_THRESHOLD_TITLE } from "../components/copilot-sidebar/constants";

/**
 * Business feed v2 — "Today's priorities" pod shown above the Recommended feed.
 * Copilot groups several related actions into one workflow the user can resume.
 */
export type AgentHubPriorityStep = {
  id: string;
  label: string;
  completed: boolean;
};

export type AgentHubPriorityPod = {
  /** Stable id for menus and prototype actions */
  id?: string;
  /** Status pill above the title — omit for single-action pods */
  eyebrow?: string;
  title: string;
  subtitle: string;
  steps: AgentHubPriorityStep[];
  /** Plain-language estimate for the remaining steps */
  estimatedTimeLabel: string;
  ctaLabel: string;
  /** PROTOTYPE: prompt sent to Copilot when the workflow is resumed */
  ctaPrompt: string;
  /** Opens a seeded multi-step Copilot thread (e.g. v3 morning admin) */
  seededWorkflowId?: CopilotWorkflowId;
  /** Single-action pods can omit workflow progress and time estimate */
  showProgress?: boolean;
  showTimeEstimate?: boolean;
};

export const AGENT_HUB_PRIORITY_POD: AgentHubPriorityPod = {
  eyebrow: "Today's priorities",
  title: "Morning admin",
  subtitle: "Sage Copilot has grouped these actions into a single workflow",
  steps: [
    { id: "vat-return", label: "VAT return", completed: true },
    { id: "chase-overdue-invoices", label: "Chase overdue invoices", completed: true },
    { id: "verify-supplier-bank-details", label: "Verify supplier bank details", completed: false },
  ],
  estimatedTimeLabel: "3 minutes",
  ctaLabel: "Continue workflow",
  ctaPrompt: "Continue my morning admin workflow",
};

/** v3 — morning admin workflow in the For you column */
export const AGENT_HUB_PRIORITY_POD_V3_MORNING: AgentHubPriorityPod = {
  id: "v3-morning-admin",
  eyebrow: "Today's priorities",
  title: "Morning admin",
  subtitle: "Sage Copilot has grouped these actions into a single workflow",
  steps: [
    { id: "unmatched-transactions", label: "3 unmatched transactions", completed: true },
    { id: "chase-overdue-invoices", label: "Chase overdue invoices", completed: true },
    { id: "vat-return", label: "VAT return", completed: false },
  ],
  estimatedTimeLabel: "5 minutes",
  ctaLabel: "Continue workflow",
  ctaPrompt: "Continue my morning admin workflow and help me complete the VAT return",
  seededWorkflowId: "morning-admin-workflow",
};

/** v3 — separate actionable pod below morning admin */
export const AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK: AgentHubPriorityPod = {
  id: "v3-supplier-bank",
  title: "Verify supplier bank details",
  subtitle: "Anderton Fuels payment is on hold until the new account is confirmed",
  steps: [
    {
      id: "confirm-anderton-bank-details",
      label: "Confirm new bank details with Anderton Fuels",
      completed: false,
    },
  ],
  estimatedTimeLabel: "2 minutes",
  ctaLabel: "Review payment hold",
  ctaPrompt: "Review the Anderton Fuels payment hold",
  showProgress: false,
  showTimeEstimate: false,
};

/** v3 — VAT registration threshold advisory */
export const AGENT_HUB_PRIORITY_POD_V3_VAT_THRESHOLD: AgentHubPriorityPod = {
  id: "v3-vat-registration-threshold",
  title: VAT_REGISTRATION_THRESHOLD_TITLE,
  subtitle:
    "You're on trajectory to cross the £90,000 VAT registration threshold in November.",
  steps: [
    {
      id: "review-vat-threshold-forecast",
      label: "Review forecast and registration timing",
      completed: false,
    },
  ],
  estimatedTimeLabel: "3 minutes",
  ctaLabel: "Review advisory",
  ctaPrompt: VAT_REGISTRATION_THRESHOLD_TITLE,
  showProgress: false,
  showTimeEstimate: false,
};
