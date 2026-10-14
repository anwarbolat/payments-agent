// MOCK DATA — replace with real API responses.

import type { BusinessFeedOverviewTask } from "./businessFeedOverviewTasks";
import {
  WORK_QUEUE_ACTIVITY_ITEMS,
  WORK_QUEUE_TODO_ITEMS,
} from "./businessFeedWorkQueueData";

export type BusinessFeedTaskHistoryEntry = {
  id: string;
  actorInitials: string;
  actorAvatarSrc?: string;
  actorName: string;
  action: string;
  date: string;
  time: string;
};

export type BusinessFeedTaskPageData = {
  id: string;
  title: string;
  statusLabels: readonly string[];
  dueDate: string;
  primaryActionLabel: string;
  secondaryActionLabel?: string;
  description: string;
  assignedTo: string;
  associatedProduct: string;
  createdOn: string;
  createdBy: string;
  workflowPrompt: string;
  initialLastUpdated: string;
  history: readonly BusinessFeedTaskHistoryEntry[];
};

export const BUSINESS_FEED_MTD_TASK_PAGE: BusinessFeedTaskPageData = {
  id: "mtd-income-tax-quarterly-update",
  title: "MTD Income Tax quarterly update",
  statusLabels: ["High priority", "Overdue"],
  dueDate: "7 Oct 2026",
  primaryActionLabel: "Review 3 transactions",
  secondaryActionLabel: "Open Income Tax",
  description:
    "Your quarterly update for the period 6 April - 5 July is due on 7 October. Copilot can review your transactions before you start.",
  assignedTo: "Rose Hudson",
  associatedProduct: "Sole Trader",
  createdOn: "30 Sep 2026",
  createdBy: "Sage Copilot",
  workflowPrompt:
    "Review the transactions for my upcoming MTD Income Tax quarterly update with me.",
  initialLastUpdated: "Today at 14:14:00",
  history: [
    {
      id: "task-created",
      actorInitials: "S",
      actorAvatarSrc: "/avatars/sage-copilot-inverse.png",
      actorName: "Sage Copilot",
      action: "created the task",
      date: "3 Oct 2026",
      time: "09:00:15",
    },
    {
      id: "review-requested",
      actorInitials: "RH",
      actorAvatarSrc: "/avatars/rose-hudson.png",
      actorName: "Rose Hudson",
      action: "asked Copilot to review transactions",
      date: "3 Oct 2026",
      time: "09:02:40",
    },
    {
      id: "review-prepared",
      actorInitials: "S",
      actorAvatarSrc: "/avatars/sage-copilot-inverse.png",
      actorName: "Sage Copilot",
      action: "reviewed and prepared 3 transactions for review",
      date: "3 Oct 2026",
      time: "09:04:12",
    },
  ],
};

type GenericTaskMetadata = {
  dueDate: string;
  associatedProduct: string;
  createdOn: string;
};

const GENERIC_TASK_METADATA: Readonly<Record<string, GenericTaskMetadata>> = {
  "feed-jennifer-hall-reminder": {
    dueDate: "5 Oct 2026",
    associatedProduct: "Invoicing",
    createdOn: "12 Oct 2026",
  },
  "feed-vat-return-due": {
    dueDate: "7 Oct 2026",
    associatedProduct: "VAT",
    createdOn: "1 Oct 2026",
  },
  "feed-hsbc-reconnect": {
    dueDate: "14 Oct 2026",
    associatedProduct: "Banking",
    createdOn: "14 Oct 2026",
  },
  "feed-transactions-need-review": {
    dueDate: "14 Oct 2026",
    associatedProduct: "Banking",
    createdOn: "13 Oct 2026",
  },
  "feed-approve-supplier-bill": {
    dueDate: "16 Oct 2026",
    associatedProduct: "Bills",
    createdOn: "13 Oct 2026",
  },
  "feed-send-draft-invoice": {
    dueDate: "16 Oct 2026",
    associatedProduct: "Invoicing",
    createdOn: "13 Oct 2026",
  },
  "activity-bank-transactions-categorised": {
    dueDate: "Completed 14 Oct 2026",
    associatedProduct: "Banking",
    createdOn: "14 Oct 2026",
  },
  "activity-payment-reminder-sent": {
    dueDate: "Completed 14 Oct 2026",
    associatedProduct: "Invoicing",
    createdOn: "14 Oct 2026",
  },
  "activity-vat-transactions-reviewed": {
    dueDate: "Completed 14 Oct 2026",
    associatedProduct: "VAT",
    createdOn: "14 Oct 2026",
  },
  "activity-hsbc-reconnected": {
    dueDate: "Completed 14 Oct 2026",
    associatedProduct: "Banking",
    createdOn: "14 Oct 2026",
  },
};

function taskDescription(task: BusinessFeedOverviewTask) {
  return `${task.summaryBeforeEmphasis}${task.summaryEmphasis}${task.summaryAfterEmphasis}`;
}

function toGenericTaskPageData(task: BusinessFeedOverviewTask): BusinessFeedTaskPageData {
  const metadata = GENERIC_TASK_METADATA[task.id] ?? {
    dueDate: "Not set",
    associatedProduct: "Sage Accounting",
    createdOn: "14 Oct 2026",
  };

  return {
    id: task.id,
    title: task.title,
    statusLabels: [task.statusLabel, task.secondaryStatusLabel].filter(
      (label): label is string => Boolean(label),
    ),
    dueDate: metadata.dueDate,
    primaryActionLabel: task.primaryActionLabel,
    description: taskDescription(task),
    assignedTo: "Rose Hudson",
    associatedProduct: metadata.associatedProduct,
    createdOn: metadata.createdOn,
    createdBy: "Sage Copilot",
    workflowPrompt: task.workflowPrompt,
    initialLastUpdated: "Today at 14:14:00",
    history: [],
  };
}

const GENERIC_TASK_PAGES = [
  ...WORK_QUEUE_TODO_ITEMS.filter((item) => item.kind !== "priority").map((item) =>
    toGenericTaskPageData(item.task),
  ),
  ...WORK_QUEUE_ACTIVITY_ITEMS.map(toGenericTaskPageData),
];

const BUSINESS_FEED_TASK_PAGES = new Map<string, BusinessFeedTaskPageData>([
  [BUSINESS_FEED_MTD_TASK_PAGE.id, BUSINESS_FEED_MTD_TASK_PAGE],
  ...GENERIC_TASK_PAGES.map((task) => [task.id, task] as const),
]);

export function getBusinessFeedTaskPageData(taskId: string | undefined) {
  if (!taskId) return undefined;
  return BUSINESS_FEED_TASK_PAGES.get(taskId);
}
