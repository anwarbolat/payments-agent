// MOCK DATA — replace with real API responses

import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";
import {
  BANK_REVIEW_WORKFLOW_PROMPT,
  VAT_REGISTRATION_THRESHOLD_TITLE,
} from "../components/copilot-sidebar/constants";
import {
  BANK_REVIEW_AUTO_PROCESSED_COUNT,
  BANK_REVIEW_DIRECT_DEBIT_SUPPLIER,
  BANK_REVIEW_DUPLICATE_MERCHANT,
  BANK_REVIEW_DUPLICATES_COUNT,
  BANK_REVIEW_HOTEL_SPEND_AMOUNT,
  BANK_REVIEW_HOTEL_SPEND_MERCHANT,
  BANK_REVIEW_RECEIPT_AMOUNT,
  BANK_REVIEW_RECEIPT_CUSTOMER,
  BANK_REVIEW_RULE_CATEGORY,
  BANK_REVIEW_RULE_MERCHANT,
} from "./bankReviewWorkflowData";
import { ROSE_AND_RYE_VAT_RETURN } from "./vatReturnData";

/**
 * Business feed v2 — "Today's focus" pod shown above the Recommended feed.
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
  /** When true, shows the eyebrow as a status pill (opt-in per pod) */
  showEyebrow?: boolean;
  title: string;
  subtitle: string;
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
  subtitle: "Sage Copilot has grouped these actions into a single workflow",
  steps: [
    { id: "vat-return", label: "VAT return", completed: true },
    { id: "chase-overdue-invoices", label: "Chase overdue invoices", completed: true },
    { id: "verify-supplier-bank-details", label: "Verify supplier bank details", completed: false },
  ],
  estimatedTimeLabel: "3 minutes",
  ctaLabel: "Continue tasks",
  ctaPrompt: "Continue my morning bookkeeping workflow",
};

/** v3 — morning bookkeeping workflow in the For you column */
export const AGENT_HUB_PRIORITY_POD_V3_MORNING: AgentHubPriorityPod = {
  id: "v3-morning-admin",
  eyebrow: "Today's focus",
  showEyebrow: true,
  title: "Morning bookkeeping tasks",
  subtitle: "Sage Copilot has grouped these actions into a single workflow",
  steps: [
    { id: "unmatched-transactions", label: "3 unmatched transactions", completed: true },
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

/** v2 only — VAT return ready to submit (compliance checks already done by Copilot) */
export const AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN: AgentHubPriorityPod = {
  id: "v2-vat-return",
  title: `VAT return ${ROSE_AND_RYE_VAT_RETURN.periodLabel}`,
  subtitle: `Needs submitting in 14 days. Net VAT to pay is ${ROSE_AND_RYE_VAT_RETURN.netVatDue} — Copilot has finished the checks so the return is compliant and ready to send.`,
  steps: [
    ...ROSE_AND_RYE_VAT_RETURN.checks.map((label, index) => ({
      id: `vat-check-${index + 1}`,
      label,
      completed: true,
    })),
    // Remaining work — checks are done; submission still needs the user
    {
      id: "vat-submit-hmrc",
      label: "Submit VAT return to HMRC",
      completed: false,
    },
  ],
  estimatedTimeLabel: "3 minutes",
  ctaLabel: "Review VAT",
  ctaPrompt: `Help me review the VAT return for ${ROSE_AND_RYE_VAT_RETURN.periodLabel}`,
  seededWorkflowId: "review-vat-return",
};

/**
 * v2 only — bank feed review in For you. Copilot has coded the month's bank feed
 * on its own and lists the transactions it needs a decision on; the CTA opens the
 * review conversation, which walks through them one at a time.
 */
export const AGENT_HUB_PRIORITY_POD_V2_BANKING: AgentHubPriorityPod = {
  id: "v2-bank-transaction-review",
  title: "Bank transactions to review",
  subtitle: `${BANK_REVIEW_AUTO_PROCESSED_COUNT} transactions were coded automatically.\nFive need a decision before the month can be closed off.`,
  steps: [
    {
      id: "bank-hotel-spend",
      label: `${BANK_REVIEW_HOTEL_SPEND_AMOUNT} at ${BANK_REVIEW_HOTEL_SPEND_MERCHANT} — client entertainment?`,
      completed: false,
    },
    {
      id: "bank-direct-debit",
      label: `${BANK_REVIEW_DIRECT_DEBIT_SUPPLIER} direct debit hasn't arrived`,
      completed: false,
    },
    {
      id: "bank-coding-rule",
      label: `Make ${BANK_REVIEW_RULE_MERCHANT} to ${BANK_REVIEW_RULE_CATEGORY} a standing rule?`,
      completed: false,
    },
    {
      id: "bank-duplicates",
      label: `${BANK_REVIEW_DUPLICATES_COUNT} identical ${BANK_REVIEW_DUPLICATE_MERCHANT} charges`,
      completed: false,
    },
    {
      id: "bank-unallocated-receipt",
      label: `${BANK_REVIEW_RECEIPT_AMOUNT} from ${BANK_REVIEW_RECEIPT_CUSTOMER} to allocate`,
      completed: false,
    },
  ],
  estimatedTimeLabel: "4 minutes",
  ctaLabel: "Review transactions",
  ctaPrompt: BANK_REVIEW_WORKFLOW_PROMPT,
  // PROTOTYPE: checklist and progress hidden for now — subtitle carries the count
  showSteps: false,
  showProgress: false,
};
