// MOCK DATA — replace with real API responses.

import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";
import { BANK_REVIEW_WORKFLOW_PROMPT } from "../components/copilot-sidebar/constants";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";

export type BusinessFeedOverviewTask = {
  id: string;
  title: string;
  statusLabel: string;
  secondaryStatusLabel?: string;
  filledStatusLabels?: readonly string[];
  completedWork?: readonly string[];
  summaryBeforeEmphasis: string;
  summaryEmphasis: string;
  summaryAfterEmphasis: string;
  primaryActionLabel: string;
  workflowPrompt: string;
  detailsPath?: string;
  seededWorkflowId?: CopilotWorkflowId;
};

/** Home summary linking completed Copilot work to the Work queue Activity view. */
export const BUSINESS_FEED_HOME_ACTIVITY_SUMMARY = {
  title: "Sage completed 1 task",
  description: "42 bank transactions categorised by Copilot +3 more",
  actionLabel: "View activity",
} as const;

/** Home-only interruption shown ahead of the standard three-task summary. */
export const BUSINESS_FEED_HOME_PRIORITY_TASK: BusinessFeedOverviewTask = {
  id: "home-confirmation-statement-overdue",
  title: "Confirmation statement overdue",
  statusLabel: "High priority",
  secondaryStatusLabel: "Overdue",
  filledStatusLabels: ["Overdue"],
  summaryBeforeEmphasis: "Northbridge Design’s confirmation statement was ",
  summaryEmphasis: "due on 11 October",
  summaryAfterEmphasis: " and needs your approval before filing.",
  primaryActionLabel: "Review statement",
  completedWork: [
    "Checked the registered office and company details",
    "Prepared the shareholder information for review",
    "Flagged one director detail that needs confirmation",
  ],
  workflowPrompt:
    "Help me review the overdue Northbridge Design confirmation statement before filing.",
};

/** Home Business Feed rows shown in the Figma feed framework. */
export const BUSINESS_FEED_OVERVIEW_TASKS: readonly BusinessFeedOverviewTask[] = [
  {
    id: "feed-mtd-income-tax-update",
    title: "MTD Income Tax quarterly update due in 7 days",
    statusLabel: "High priority",
    secondaryStatusLabel: "Due soon",
    summaryBeforeEmphasis:
      "Your VAT Return for the period 1 July - 30 September is ",
    summaryEmphasis: "due on 7 October",
    summaryAfterEmphasis: ". Copilot can review your transactions before you start.",
    primaryActionLabel: "Yes, review transactions",
    workflowPrompt:
      "Review the transactions for my upcoming MTD Income Tax quarterly update with me.",
    detailsPath: PRODUCT_SHELL_ROUTES.incomeTax,
  },
  {
    id: "feed-vat-return-due",
    title: "VAT Return due in 14 days",
    statusLabel: "Due soon",
    summaryBeforeEmphasis:
      "Your VAT Return for the period 1 July - 30 September is ",
    summaryEmphasis: "due on 7 October",
    summaryAfterEmphasis: ". Copilot can review your transactions before you start.",
    primaryActionLabel: "Yes, review transactions",
    workflowPrompt: "Review my transactions before I start my VAT Return.",
    detailsPath: PRODUCT_SHELL_ROUTES.vat,
  },
  {
    id: "feed-transactions-need-review",
    title: "3 transactions need your review",
    statusLabel: "Review",
    summaryBeforeEmphasis:
      "Copilot has completed this weeks transaction review, ",
    summaryEmphasis: "week ending 27 September",
    summaryAfterEmphasis:
      " and prepared the transactions that still need your attention.",
    primaryActionLabel: "Yes, review transactions",
    workflowPrompt: BANK_REVIEW_WORKFLOW_PROMPT,
    seededWorkflowId: "bank-transactions-review",
  },
];
