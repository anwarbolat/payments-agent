// MOCK DATA — replace with real practice activity responses.

import type { AgentHubTask } from "./agentHubData";
import { formatClockTime, formatDDMMM, mockDaysAgo } from "../utils/mockDates";

const OLDER_ACTIVITY_DATE = formatDDMMM(mockDaysAgo(18));

function activityTask(
  task: Omit<AgentHubTask, "status" | "lastMessage"> & { lastMessage?: string },
): AgentHubTask {
  const lastMessage = task.lastMessage ?? task.activityLinks?.join(" ") ?? task.title;
  return {
    ...task,
    lastMessage,
    status: "completed",
  };
}

/** Accountant Home Recent activity — Accountants Vision 09-2026. */
export const ACCOUNTANT_HOME_ACTIVITY_TASKS: AgentHubTask[] = [
  activityTask({
    id: "accountant-activity-payroll-approved",
    title: "Approved Monthly Payroll for 12 Clients",
    actionedBy: { type: "user", label: "Priya Shah" },
    timestamp: formatClockTime(11, 16),
    daysAgo: 0,
    activityLinks: ["View pay runs"],
    workflowPrompt: "Show me the monthly payroll pay runs I approved for 12 clients",
  }),
  activityTask({
    id: "accountant-activity-mtd-chase",
    title: "Chased 4 clients for missing MTD data",
    actionedBy: { type: "copilot", label: "Copilot" },
    timestamp: formatClockTime(16, 41),
    daysAgo: 0,
    activityLinks: ["Client request created for 4 clients."],
    workflowPrompt: "Show me the client requests for the 4 clients missing MTD data",
  }),
  activityTask({
    id: "accountant-activity-autocategorised",
    title: "Autocategorised 112 transactions across 17 Sole Trade clients",
    actionedBy: { type: "copilot", label: "Copilot" },
    timestamp: formatClockTime(11, 18),
    daysAgo: 0,
    activityLinks: ["View transactions"],
    workflowPrompt: "Show me the 112 autocategorised transactions for 17 sole trader clients",
  }),
  activityTask({
    id: "accountant-activity-mtd-q1",
    title: "Completed MTD for Income Tax Q1 submissions for 2 clients",
    actionedBy: { type: "user", label: "Lee Morgan" },
    timestamp: formatClockTime(7, 40),
    daysAgo: 0,
    activityLinks: [
      "View Horizon Design Q1 submission",
      "View Flat Cap Coffee Q1 submission",
    ],
    workflowPrompt: "Show me the MTD for Income Tax Q1 submissions for Horizon Design and Flat Cap Coffee",
  }),
  activityTask({
    id: "accountant-activity-documents",
    title: "Collected 12 missing documents from clients",
    actionedBy: { type: "copilot", label: "Copilot" },
    timestamp: OLDER_ACTIVITY_DATE,
    daysAgo: 18,
    activityLinks: ["View documents and clients"],
    workflowPrompt: "Show me the 12 documents collected from clients",
  }),
  activityTask({
    id: "accountant-activity-blocked-vat",
    title: "Marked Luigis Tire Shop MTD for Income Tax Q1 VAT return as Blocked.",
    actionedBy: { type: "user", label: "Lee Stephens" },
    timestamp: OLDER_ACTIVITY_DATE,
    daysAgo: 18,
    activityLinks: ["View job"],
    workflowPrompt: "Open the blocked MTD for Income Tax Q1 VAT return job for Luigis Tire Shop",
  }),
];
