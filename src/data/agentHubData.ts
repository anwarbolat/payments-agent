// MOCK DATA — replace with real API responses

import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";
import {
  formatDateTime,
  formatDDMMMYYYY,
  formatMonthNameLong,
  formatMonthRangeShort,
  mockDayInMonth,
  mockDaysAgo,
  mockLabelDate,
  MOCK_MONTH,
  MOCK_VAT_PERIOD_LABEL,
  MOCK_VAT_PERIOD_TITLE,
} from "../utils/mockDates";

export type AgentHubTaskStatus = "attention" | "in-process" | "completed";

export type AgentHubTask = {
  id: string;
  title: string;
  timestamp: string;
  status: AgentHubTaskStatus;
  /** PROTOTYPE: opens Copilot with this prompt when the task title is clicked */
  workflowPrompt?: string;
  /** PROTOTYPE: resume Copilot mid-workflow instead of auto-sending the prompt */
  seededWorkflowId?: CopilotWorkflowId;
};

export type AgentHubTaskSection = {
  id: string;
  title: string;
  description: string;
  tasks: AgentHubTask[];
  /** Optional footer link — e.g. view full history for completed tasks */
  viewAllLabel?: string;
  /** PROTOTYPE: replace with real completed tasks route */
  viewAllPath?: string;
};

export type AgentHubAgentStatus = "running" | "attention" | "ready" | "paused";

export type AgentHubAgentSummary = {
  id: string;
  name: string;
  description: string;
  status: AgentHubAgentStatus;
  statusLabel: string;
  output: string;
  schedule: string;
  enabled: boolean;
  approvalRequired: boolean;
};

export type AgentHubNavAgent = {
  id: string;
  label: string;
};

export type AgentHubChatHistoryItem = {
  id: string;
  title: string;
  timestamp: string;
};

export const AGENT_HUB_NAV_AGENTS: AgentHubNavAgent[] = [
  { id: "invoice-payments", label: "Invoice and payments agent" },
  { id: "vat", label: "VAT agent" },
  { id: "bank-reconciliation", label: "Bank reconciliation agent" },
  { id: "period-end", label: "Period end agent" },
];

export const AGENT_HUB_SETTINGS = {
  title: "Copilot agents",
  manageAgentsLabel: "Manage agents",
} as const;

export const AGENT_HUB_AGENT_SUMMARIES: AgentHubAgentSummary[] = [
  {
    id: "invoice-payments",
    name: "Invoices and payments",
    description: "Creates invoices, sends reminders, and prepares supplier payments.",
    status: "running",
    statusLabel: "Running",
    output: "1 invoice being prepared",
    schedule: "When requested",
    enabled: true,
    approvalRequired: true,
  },
  {
    id: "bank-reconciliation",
    name: "Bank reconciliation",
    description: "Matches imported transactions and flags exceptions for review.",
    status: "attention",
    statusLabel: "Needs review",
    output: "16 matched, 2 need review",
    schedule: "Every weekday at 18:00",
    enabled: true,
    approvalRequired: true,
  },
  {
    id: "vat",
    name: "VAT",
    description: "Prepares VAT returns and checks transactions for tax treatment.",
    status: "ready",
    statusLabel: "Ready",
    output: "1 return ready to review",
    schedule: "At the end of each VAT period",
    enabled: true,
    approvalRequired: true,
  },
  {
    id: "period-end",
    name: "Period end",
    description: "Runs month-end checks and highlights incomplete accounting work.",
    status: "paused",
    statusLabel: "Paused",
    output: "Last run completed 30 Jun 2026",
    schedule: "Last working day of each month",
    enabled: false,
    approvalRequired: false,
  },
];

export const AGENT_HUB_CHAT_HISTORY: AgentHubChatHistoryItem[] = [
  { id: "chat-1", title: "I need to send an invoice to...", timestamp: "Just now" },
  { id: "chat-2", title: "Which customers are base...", timestamp: "45 minutes ago" },
  { id: "chat-3", title: "Should I consider getting a ...", timestamp: "Yesterday" },
  {
    id: "chat-4",
    title: "In terms of my suppliers w...",
    timestamp: mockLabelDate(MOCK_MONTH.twoMonthsAgo, 4),
  },
];

export const AGENT_HUB_TASK_SECTIONS: AgentHubTaskSection[] = [
  {
    id: "requires-attention",
    title: "To review",
    description: "Waiting for your approval",
    tasks: [
      {
        id: "task-1",
        title: "2 bank transactions unable to process",
        timestamp: formatDateTime(mockDaysAgo(1), 16, 29),
        status: "attention",
        workflowPrompt: "Help me review the 2 bank transactions that could not be processed",
      },
      {
        id: "task-2",
        title: MOCK_VAT_PERIOD_TITLE,
        timestamp: formatDateTime(mockDayInMonth(MOCK_MONTH.lastMonth, 28), 22, 30),
        status: "attention",
        workflowPrompt: `Help me review the VAT return for ${MOCK_VAT_PERIOD_LABEL}`,
      },
    ],
  },
  {
    id: "in-process",
    title: "In progress",
    description: "Copilot is working on these now",
    tasks: [
      {
        id: "task-canny-cakes-invoice",
        title: "Sales invoice for Canny Cakes Ltd for £523.14",
        timestamp: "Just now",
        status: "in-process",
        workflowPrompt: "Create an invoice to Canny Cakes",
        seededWorkflowId: "create-invoice-canny-cakes",
      },
    ],
  },
  {
    id: "completed",
    title: "Completed",
    description: "Finished in the last 7 days",
    viewAllLabel: "View all completed",
    viewAllPath: "#",
    tasks: [
      {
        id: "task-4",
        title: "16 bank transactions processed",
        timestamp: formatDDMMMYYYY(mockDaysAgo(1)),
        status: "completed",
      },
      {
        id: "task-5",
        title: "4 overdue reminders sent",
        timestamp: formatDDMMMYYYY(mockDaysAgo(1)),
        status: "completed",
      },
      {
        id: "task-6",
        title: `VAT return submitted for ${MOCK_VAT_PERIOD_LABEL}`,
        timestamp: formatDDMMMYYYY(mockDaysAgo(2)),
        status: "completed",
      },
      {
        id: "task-7",
        title: "Supplier payment run approved for £18,420.60",
        timestamp: formatDDMMMYYYY(mockDaysAgo(2)),
        status: "completed",
      },
      {
        id: "task-8",
        title: `Payroll FPS filed for 14 employees — ${formatMonthNameLong(MOCK_MONTH.lastMonth)}`,
        timestamp: formatDateTime(mockDaysAgo(3), 11, 45),
        status: "completed",
      },
      {
        id: "task-9",
        title: "Pension contributions uploaded to NEST",
        timestamp: formatDDMMMYYYY(mockDaysAgo(4)),
        status: "completed",
      },
      {
        id: "task-10",
        title: `Bank reconciliation completed for ${formatMonthNameLong(MOCK_MONTH.lastMonth)}`,
        timestamp: formatDDMMMYYYY(mockDaysAgo(5)),
        status: "completed",
      },
      {
        id: "task-11",
        title: "P60s published to employee portal for 14 staff",
        timestamp: formatDDMMMYYYY(mockDaysAgo(6)),
        status: "completed",
      },
    ],
  },
];

/** Exposed for copy that references the active VAT review window */
export const AGENT_HUB_VAT_PERIOD_LABEL = formatMonthRangeShort(
  MOCK_MONTH.twoMonthsAgo,
  MOCK_MONTH.lastMonth
);
