// MOCK DATA — replace with real API responses.

import type { BusinessFeedOverviewTask } from "./businessFeedOverviewTasks";
import { BUSINESS_FEED_OVERVIEW_TASKS } from "./businessFeedOverviewTasks";

export type WorkQueuePriorityTask = {
  kind: "priority";
  id: string;
  title: string;
  statusLabels: readonly string[];
  summary: string;
  completedWork: readonly string[];
  primaryActionLabel: string;
  workflowPrompt: string;
};

export type WorkQueueExpandedTask = {
  kind: "expanded";
  id: string;
  task: BusinessFeedOverviewTask;
};

export type WorkQueueCompactTask = {
  kind: "compact";
  id: string;
  task: BusinessFeedOverviewTask;
};

export type WorkQueueItem =
  | WorkQueuePriorityTask
  | WorkQueueExpandedTask
  | WorkQueueCompactTask;

const mtdTask = BUSINESS_FEED_OVERVIEW_TASKS[0];
const vatTask = BUSINESS_FEED_OVERVIEW_TASKS[1];
const transactionReviewTask = BUSINESS_FEED_OVERVIEW_TASKS[2];

export const WORK_QUEUE_TODO_ITEMS: readonly WorkQueueItem[] = [
  {
    kind: "priority",
    id: "confirmation-statement-overdue",
    title: "Confirmation statement overdue",
    statusLabels: ["High priority", "Overdue"],
    summary:
      "Northbridge Design’s confirmation statement was due on 11 October and needs your approval before filing.",
    completedWork: [
      "Verified registered office and company details against Companies House",
      "Drafted shareholder information ready for your review",
      "Flagged one director detail that still needs your confirmation",
    ],
    primaryActionLabel: "Review statement",
    workflowPrompt:
      "Help me review the overdue Northbridge Design confirmation statement before filing.",
  },
  {
    kind: "compact",
    id: "feed-jennifer-hall-reminder",
    task: {
      id: "feed-jennifer-hall-reminder",
      title: "Send payment reminder",
      statusLabel: "Overdue",
      summaryBeforeEmphasis: "Jennifer Hall is nine days late paying invoice INV-1184 and owes ",
      summaryEmphasis: "£640.00",
      summaryAfterEmphasis: ".",
      primaryActionLabel: "Send reminder",
      workflowPrompt:
        "Draft a friendly payment reminder for Jennifer Hall about invoice INV-1184.",
    },
  },
  {
    kind: "expanded",
    id: mtdTask.id,
    task: mtdTask,
  },
  {
    kind: "compact",
    id: vatTask.id,
    task: { ...vatTask, detailsPath: undefined },
  },
  {
    kind: "compact",
    id: "feed-hsbc-reconnect",
    task: {
      id: "feed-hsbc-reconnect",
      title: "Reconnect HSBC",
      statusLabel: "High priority",
      summaryBeforeEmphasis: "Your HSBC Business Current Account feed stopped syncing. ",
      summaryEmphasis: "Reconnect to import new transactions.",
      summaryAfterEmphasis: "",
      primaryActionLabel: "Reconnect",
      workflowPrompt: "Help me reconnect my HSBC business bank feed in Sage.",
    },
  },
  {
    kind: "compact",
    id: transactionReviewTask.id,
    task: transactionReviewTask,
  },
  {
    kind: "compact",
    id: "feed-approve-supplier-bill",
    task: {
      id: "feed-approve-supplier-bill",
      title: "Approve supplier bill",
      statusLabel: "Review",
      summaryBeforeEmphasis: "Meridian Office Supplies sent bill BILL-3092 for ",
      summaryEmphasis: "£842.50",
      summaryAfterEmphasis: ".",
      primaryActionLabel: "Review bill",
      workflowPrompt:
        "Show bill BILL-3092 from Meridian Office Supplies and help me approve it.",
    },
  },
  {
    kind: "compact",
    id: "feed-send-draft-invoice",
    task: {
      id: "feed-send-draft-invoice",
      title: "Send draft invoice",
      statusLabel: "Review",
      summaryBeforeEmphasis: "Invoice SI-2916 for The Corner Café is ready — ",
      summaryEmphasis: "£1,125.00 including VAT",
      summaryAfterEmphasis: ".",
      primaryActionLabel: "Send invoice",
      workflowPrompt:
        "Help me review and send invoice SI-2916 to The Corner Café.",
    },
  },
];

export const WORK_QUEUE_ACTIVITY_ITEMS: readonly BusinessFeedOverviewTask[] = [
  {
    id: "activity-bank-transactions-categorised",
    title: "42 bank transactions categorised",
    statusLabel: "Completed",
    summaryBeforeEmphasis: "Copilot categorised the latest bank feed and completed the work at ",
    summaryEmphasis: "7:40 am",
    summaryAfterEmphasis: ".",
    primaryActionLabel: "View activity",
    workflowPrompt: "Show me the 42 bank transactions Copilot categorised today.",
  },
  {
    id: "activity-payment-reminder-sent",
    title: "Payment reminder sent",
    statusLabel: "Completed",
    summaryBeforeEmphasis: "A reminder for invoice INV-1184 was sent to ",
    summaryEmphasis: "Jennifer Hall",
    summaryAfterEmphasis: ".",
    primaryActionLabel: "View activity",
    workflowPrompt: "Show me the payment reminder sent to Jennifer Hall.",
  },
  {
    id: "activity-vat-transactions-reviewed",
    title: "VAT transactions reviewed",
    statusLabel: "Completed",
    summaryBeforeEmphasis: "Copilot reviewed and prepared ",
    summaryEmphasis: "38 VAT transactions",
    summaryAfterEmphasis: " for the current return.",
    primaryActionLabel: "View activity",
    workflowPrompt: "Show me the VAT transactions Copilot reviewed.",
  },
  {
    id: "activity-hsbc-reconnected",
    title: "HSBC bank feed reconnected",
    statusLabel: "Completed",
    summaryBeforeEmphasis: "The HSBC Business Current Account feed resumed syncing at ",
    summaryEmphasis: "9:12 am",
    summaryAfterEmphasis: ".",
    primaryActionLabel: "View activity",
    workflowPrompt: "Show me the HSBC reconnection activity.",
  },
];

export const WORK_QUEUE_PAGE_SIZE_OPTIONS = [10, 25, 50].map((size) => ({
  id: String(size),
  name: size,
}));
