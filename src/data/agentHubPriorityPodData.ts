// MOCK DATA — replace with real API responses

import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";
import {
  BANK_REVIEW_WORKFLOW_PROMPT,
  VAT_REGISTRATION_THRESHOLD_TITLE,
} from "../components/copilot-sidebar/constants";
import {
  BANK_REVIEW_AUTO_PROCESSED_COUNT,
  BANK_REVIEW_PENDING_COUNT,
  BANK_REVIEW_PENDING_ITEMS,
} from "./bankReviewWorkflowData";
import {
  BUSINESS_HEALTH_BRIEF_DATE_SHORT,
  ROSE_AND_RYE_BUSINESS_HEALTH,
} from "./businessHealthData";
import { ROSE_AND_RYE_VAT_RETURN } from "./vatReturnData";
import { formatDDMMMYYYY, mockNow } from "../utils/mockDates";

/**
 * Business feed v2 — "Today's focus" pod shown above the Recommended feed.
 * Copilot groups several related actions into one workflow the user can resume.
 */
export type AgentHubPriorityStep = {
  id: string;
  label: string;
  completed: boolean;
};

/** Optional subtitle rows with complete / to-do icons (banking pod). */
export type AgentHubPrioritySubtitleLine = {
  text: string;
  completed: boolean;
};

export type AgentHubPriorityPod = {
  /** Stable id for menus and prototype actions */
  id?: string;
  /** Status pill above the title — omit for single-action pods */
  eyebrow?: string;
  /** When true, shows the eyebrow as a status pill (opt-in per pod) */
  showEyebrow?: boolean;
  /** Subtle pill inline before the title (e.g. Priority on full-feed workflow cards) */
  titleStatusPill?: string;
  title: string;
  subtitle: string;
  /** When set, renders icon rows. Shown after the subtitle when both exist. */
  subtitleLines?: AgentHubPrioritySubtitleLine[];
  /** Keep the intro sentence visible when subtitleLines are also set. */
  showSubtitleWithLines?: boolean;
  /** Disc list under the subtitle — used when the design is a bullet list, not a checklist. */
  bulletItems?: string[];
  steps: AgentHubPriorityStep[];
  /** Plain-language estimate for the remaining steps */
  estimatedTimeLabel: string;
  ctaLabel: string;
  /** PROTOTYPE: prompt sent to Copilot when the workflow is resumed */
  ctaPrompt: string;
  /** Opens a seeded multi-step Copilot thread (e.g. v3 morning bookkeeping) */
  seededWorkflowId?: CopilotWorkflowId;
  /** Single-action pods can omit workflow progress and time estimate */
  showProgress?: boolean;
  showTimeEstimate?: boolean;
  /** When false, hides the step checklist (data can remain for later) */
  showSteps?: boolean;
};

export const AGENT_HUB_PRIORITY_POD: AgentHubPriorityPod = {
  eyebrow: "Today's focus",
  title: "Morning bookkeeping tasks",
  subtitle: "Sage Copilot has grouped these actions into a single workflow.",
  steps: [
    { id: "vat-return", label: "VAT return", completed: true },
    { id: "chase-overdue-invoices", label: "Chase overdue invoices", completed: true },
    { id: "verify-supplier-bank-details", label: "Verify supplier bank details", completed: false },
  ],
  estimatedTimeLabel: "3 minutes",
  ctaLabel: "Continue tasks",
  ctaPrompt: "Continue my morning bookkeeping workflow",
};

/**
 * v2-style — daily business briefing in For you.
 * Checklist mirrors afternoon bookkeeping: suggested actions Sage can help complete.
 */
export const AGENT_HUB_PRIORITY_POD_V2_DAILY_BRIEFING: AgentHubPriorityPod = {
  id: "v2-daily-briefing",
  eyebrow: "Today's focus",
  showEyebrow: true,
  title: "Daily briefing",
  subtitle:
    `${BANK_REVIEW_PENDING_COUNT} incoming bank transactions need review across Barclays, Starling, and Amex. Cash sits at ${ROSE_AND_RYE_BUSINESS_HEALTH.totalCash}, with overdue invoices, bills due soon, and the VAT return still to finish. Here's what needs your attention.`,
  steps: [
    {
      id: "review-bank",
      label: `Review ${BANK_REVIEW_PENDING_COUNT} pending bank transactions`,
      completed: false,
    },
    {
      id: "chase-debt",
      label: `Chase ${ROSE_AND_RYE_BUSINESS_HEALTH.totalOverdue} across ${ROSE_AND_RYE_BUSINESS_HEALTH.customersToChase.length} overdue invoices`,
      completed: false,
    },
    {
      id: "pay-bill",
      label: `Pay ${ROSE_AND_RYE_BUSINESS_HEALTH.payablesDueSoon.length} bills due this week totalling ${ROSE_AND_RYE_BUSINESS_HEALTH.totalPayablesDueSoon}`,
      completed: false,
    },
    {
      id: "complete-vat",
      label: `Submit the ${ROSE_AND_RYE_VAT_RETURN.periodLabel} VAT return for ${ROSE_AND_RYE_VAT_RETURN.netVatDue}`,
      completed: false,
    },
  ],
  estimatedTimeLabel: "8 minutes",
  ctaLabel: "Open briefing",
  ctaPrompt: `Show me the daily business brief for ${BUSINESS_HEALTH_BRIEF_DATE_SHORT}`,
  seededWorkflowId: "daily-health-brief",
};

/** v3 — morning bookkeeping workflow in the For you column */
export const AGENT_HUB_PRIORITY_POD_V3_MORNING: AgentHubPriorityPod = {
  id: "v3-morning-admin",
  eyebrow: "Today's focus",
  showEyebrow: true,
  title: "Morning bookkeeping tasks",
  subtitle: "Sage Copilot has grouped these actions into a single workflow.",
  steps: [
    { id: "unmatched-transactions", label: "5 unmatched transactions", completed: true },
    { id: "chase-overdue-invoices", label: "Chase overdue invoices", completed: true },
    { id: "code-purchase-receipts", label: "Code 4 purchase receipts", completed: false },
  ],
  estimatedTimeLabel: "5 minutes",
  ctaLabel: "Continue tasks",
  ctaPrompt:
    "Continue my morning bookkeeping workflow and help me code the purchase receipts",
  seededWorkflowId: "morning-admin-workflow",
};

/** v3 — separate actionable pod below morning bookkeeping */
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
  showSteps: false,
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

/** v2 only — accountant-reviewed VAT return waiting on the business owner to approve */
export const AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN: AgentHubPriorityPod = {
  id: "v2-vat-return",
  title: `VAT return ${ROSE_AND_RYE_VAT_RETURN.periodLabel}`,
  subtitle: `Priya at Oak & Co accountants has reviewed this return. Net VAT to pay is ${ROSE_AND_RYE_VAT_RETURN.netVatDue}, due ${ROSE_AND_RYE_VAT_RETURN.dueDate}. She's awaiting your approval before filing with HMRC.`,
  steps: [
    ...ROSE_AND_RYE_VAT_RETURN.checks.map((label, index) => ({
      id: `vat-check-${index + 1}`,
      label,
      completed: true,
    })),
    {
      id: "vat-client-approval",
      label: "Approve VAT return for filing",
      completed: false,
    },
  ],
  estimatedTimeLabel: "3 minutes",
  ctaLabel: "Review and approve",
  ctaPrompt: `Help me review the VAT return for ${ROSE_AND_RYE_VAT_RETURN.periodLabel}`,
  seededWorkflowId: "review-vat-return",
};

/** Shorter subtitle for Business feed v2 horizontal For you rail cards */
export const AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN_RAIL_SUBTITLE = `Reviewed by Priya, Oak & Co. ${ROSE_AND_RYE_VAT_RETURN.netVatDue} due ${ROSE_AND_RYE_VAT_RETURN.dueDate}. Your approval needed.`;

/**
 * v2 only — bank feed review in For you. Copilot has coded the month's bank feed
 * on its own and lists the transactions it needs a decision on; the CTA opens the
 * review conversation, which walks through them one at a time.
 */
export const AGENT_HUB_PRIORITY_POD_V2_BANKING: AgentHubPriorityPod = {
  id: "v2-bank-transaction-review",
  title: "Bank transactions to review",
  subtitle: `${BANK_REVIEW_AUTO_PROCESSED_COUNT} transactions were coded automatically.\n${BANK_REVIEW_PENDING_COUNT} have category suggestions ready for review.`,
  subtitleLines: [
    {
      text: `${BANK_REVIEW_AUTO_PROCESSED_COUNT} transactions were coded automatically.`,
      completed: true,
    },
    {
      text: `${BANK_REVIEW_PENDING_COUNT} have category suggestions ready for review.`,
      completed: false,
    },
  ],
  steps: BANK_REVIEW_PENDING_ITEMS.map((item) => ({
    id: item.stepId,
    label: `${item.merchantName} — ${item.categorySuggestion}`,
    completed: false,
  })),
  estimatedTimeLabel: "5 minutes",
  ctaLabel: "Review transactions",
  ctaPrompt: BANK_REVIEW_WORKFLOW_PROMPT,
  // PROTOTYPE: checklist and progress hidden for now — subtitle carries the count
  showSteps: false,
  showProgress: false,
};

/**
 * v2 For you — cross-link to the Setup guide personalised plan.
 * The CTA navigates to `/setup-guide` rather than opening a Copilot thread.
 */
export const AGENT_HUB_PRIORITY_POD_V2_SETUP_GUIDE: AgentHubPriorityPod = {
  id: "v2-setup-guide",
  title: "Finish setting up your business",
  subtitle: "Banking, invoicing, tax, and the essentials, in your order.",
  steps: [],
  estimatedTimeLabel: "8 minutes",
  ctaLabel: "Open setup guide",
  ctaPrompt: "Open my setup guide",
  showProgress: false,
  showTimeEstimate: false,
  showSteps: false,
};

/** Chat-only label; the For you pod keeps its shorter title. */
export function formatBankReviewChatTitle(date: Date = mockNow()): string {
  return `${AGENT_HUB_PRIORITY_POD_V2_BANKING.title} for ${formatDDMMMYYYY(date)}`;
}
