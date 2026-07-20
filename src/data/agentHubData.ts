// MOCK DATA — replace with real API responses

import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";
import {
  formatDDMMM,
  formatMonthNameLong,
  formatMonthRangeShort,
  mockDayInMonth,
  mockDaysAgo,
  mockLabelDateShort,
  MOCK_MONTH,
  MOCK_VAT_PERIOD_LABEL,
  MOCK_VAT_PERIOD_TITLE,
} from "../utils/mockDates";
import {
  BUSINESS_HEALTH_BRIEF_DATE_SHORT,
} from "./businessHealthData";
import { PRODUCT_SHELL_ASK_COPILOT } from "./productShellNav";

export type AgentHubTaskStatus = "attention" | "completed";

export type AgentHubFeedAccessMember = {
  id: string;
  name: string;
  initials?: string;
  /** Carbon Portrait colour variant */
  variant?: "black" | "blue" | "teal" | "green" | "lime" | "orange" | "red" | "pink" | "purple" | "slate" | "gray";
  /** Optional image — used for Copilot / brand marks */
  src?: string;
  role: string;
};

/** People and agents with access to this Business inbox */
export const AGENT_HUB_FEED_ACCESS: AgentHubFeedAccessMember[] = [
  {
    id: "kyle-mayne",
    name: "Kyle Mayne",
    initials: "KM",
    src: "/avatars/kyle-mayne.png",
    role: "Business Owner",
  },
  {
    id: "priya",
    name: "Priya Sharma",
    initials: "PS",
    src: "/avatars/priya.png",
    role: "Accountant",
  },
  {
    id: "copilot",
    name: "Sage Copilot",
    src: PRODUCT_SHELL_ASK_COPILOT.logoSrc,
    role: "AI Assistant",
  },
];

/** Icon keys for inbox connectors — mapped to Lucide in AgentHubConnectors */
export type AgentHubConnectorIcon = "mail" | "landmark" | "credit-card";

export type AgentHubConnector = {
  id: string;
  label: string;
  /** Short detail for tooltip — e.g. account name or mailbox */
  detail: string;
  icon: AgentHubConnectorIcon;
};

/** Data sources that feed the Business inbox */
export const AGENT_HUB_CONNECTORS: AgentHubConnector[] = [
  {
    id: "outlook",
    label: "Outlook",
    detail: "kyle@roseandrye.co.uk",
    icon: "mail",
  },
  {
    id: "bank-accounts",
    label: "Bank accounts",
    detail: "Barclays Business Current · Starling Bank",
    icon: "landmark",
  },
  {
    id: "stripe",
    label: "Stripe",
    detail: "Rose & Rye payments",
    icon: "credit-card",
  },
];

export type AgentHubTask = {
  id: string;
  title: string;
  timestamp: string;
  /**
   * PROTOTYPE: last line from the related Copilot conversation — keyed to the
   * task title for now; replace with the real thread’s latest message.
   */
  lastMessage: string;
  status: AgentHubTaskStatus;
  /** PROTOTYPE: opens Copilot with this prompt when the task title is clicked */
  workflowPrompt?: string;
  /** PROTOTYPE: resume Copilot mid-workflow instead of auto-sending the prompt */
  seededWorkflowId?: CopilotWorkflowId;
};

export type AgentHubTaskSection = {
  id: string;
  title: string;
  tasks: AgentHubTask[];
  /** Optional footer link — e.g. view full history for completed tasks */
  viewAllLabel?: string;
  /** PROTOTYPE: replace with real completed tasks route */
  viewAllPath?: string;
};

/** Daily business brief task — completes when opened then closed from the feed */
export const DAILY_HEALTH_BRIEF_TASK_ID = "task-1";

export const AGENT_HUB_ATTENTION_SECTION_ID = "requires-attention";
export const AGENT_HUB_COMPLETED_SECTION_ID = "completed";

/** Fresh copy of the feed sections for session state */
export function cloneAgentHubTaskSections(
  sections: AgentHubTaskSection[],
): AgentHubTaskSection[] {
  return sections.map((section) => ({
    ...section,
    tasks: section.tasks.map((task) => ({ ...task })),
  }));
}

/** Count of To review tasks — drives the Business inbox nav badge */
export function countAgentHubAttentionTasks(sections: AgentHubTaskSection[]): number {
  return (
    sections.find((section) => section.id === AGENT_HUB_ATTENTION_SECTION_ID)?.tasks.length ?? 0
  );
}

/**
 * Move a To review task into Recents (top of the list).
 * No-op if the task is not currently in To review.
 */
export function completeAgentHubTask(
  sections: AgentHubTaskSection[],
  taskId: string,
): AgentHubTaskSection[] {
  const attention = sections.find((section) => section.id === AGENT_HUB_ATTENTION_SECTION_ID);
  const task = attention?.tasks.find((item) => item.id === taskId);
  if (!task) {
    return sections;
  }

  const completedTask: AgentHubTask = {
    ...task,
    status: "completed",
    timestamp: formatDDMMM(mockDaysAgo(0)),
  };

  return sections.map((section) => {
    if (section.id === AGENT_HUB_ATTENTION_SECTION_ID) {
      return {
        ...section,
        tasks: section.tasks.filter((item) => item.id !== taskId),
      };
    }
    if (section.id === AGENT_HUB_COMPLETED_SECTION_ID) {
      return {
        ...section,
        tasks: [completedTask, ...section.tasks.filter((item) => item.id !== taskId)],
      };
    }
    return section;
  });
}

export type AgentHubCapabilityStatus = "running" | "attention" | "ready" | "paused";

export type AgentHubCapabilityIcon = "payments" | "bookkeeping" | "vat" | "advisory";

export type AgentHubCapability = {
  id: string;
  title: string;
  description: string;
  /** Longer copy shown in the capability settings drill-down */
  settingsDescription: string;
  icon: AgentHubCapabilityIcon;
  badge?: "beta";
  status: AgentHubCapabilityStatus;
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
  title: "Sage Copilot",
  subtitle: "4 AI capabilities included in your plan.",
  exploreLabel: "Explore Sage Copilot",
} as const;

export const AGENT_HUB_CAPABILITIES: AgentHubCapability[] = [
  {
    id: "payments",
    title: "Payments AI",
    description: "Chase debt automatically, ensuring you get paid.",
    settingsDescription:
      "Creates invoices, sends payment reminders, and prepares supplier payments.",
    icon: "payments",
    status: "running",
    statusLabel: "Running",
    output: "1 invoice being prepared",
    schedule: "When requested",
    enabled: true,
    approvalRequired: true,
  },
  {
    id: "bookkeeping",
    title: "Bookkeeping AI",
    description: "Automate transaction categorisation and expense tracking.",
    settingsDescription:
      "Matches imported transactions and flags exceptions for review.",
    icon: "bookkeeping",
    status: "attention",
    statusLabel: "Needs review",
    output: "16 matched, 2 need review",
    schedule: "Every weekday at 18:00",
    enabled: true,
    approvalRequired: true,
  },
  {
    id: "vat",
    title: "VAT AI",
    description: "Prepares VAT returns and checks transactions for correct tax treatment.",
    settingsDescription:
      "Prepares VAT returns and checks transactions for correct tax treatment.",
    icon: "vat",
    status: "ready",
    statusLabel: "Ready",
    output: "1 return ready to review",
    schedule: "At the end of each VAT period",
    enabled: true,
    approvalRequired: true,
  },
  {
    id: "advisory",
    title: "Advisory AI",
    description: "Surfaces insights from your books and drafts finance answers.",
    settingsDescription:
      "Runs month-end checks, highlights incomplete work, and suggests next steps.",
    icon: "advisory",
    badge: "beta",
    status: "paused",
    statusLabel: "Paused",
    output: `Last run completed ${formatDDMMM(mockDayInMonth(MOCK_MONTH.lastMonth, 30))}`,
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
    timestamp: mockLabelDateShort(MOCK_MONTH.twoMonthsAgo, 4),
  },
];

export const AGENT_HUB_TASK_SECTIONS: AgentHubTaskSection[] = [
  {
    id: "requires-attention",
    title: "To review",
    tasks: [
      {
        id: "task-1",
        title: `Daily business brief · ${BUSINESS_HEALTH_BRIEF_DATE_SHORT}`,
        timestamp: BUSINESS_HEALTH_BRIEF_DATE_SHORT,
        lastMessage:
          "Cash is healthy and today’s take is strong, but three overdue invoices need chasing and the VAT return is still waiting on your approval.",
        status: "attention",
        workflowPrompt: `Show me the daily business brief for ${BUSINESS_HEALTH_BRIEF_DATE_SHORT}`,
        seededWorkflowId: "daily-health-brief",
      },
      {
        id: "task-2",
        title: MOCK_VAT_PERIOD_TITLE,
        timestamp: formatDDMMM(mockDaysAgo(1)),
        lastMessage:
          "Kyle, are you happy for me to submit this VAT return to HMRC? Do you approve?",
        status: "attention",
        workflowPrompt: `Help me review the VAT return for ${MOCK_VAT_PERIOD_LABEL}`,
        seededWorkflowId: "review-vat-return",
      },
      {
        id: "task-canny-cakes-invoice",
        title: "Sales invoice for Canny Cakes Ltd for £523.14",
        timestamp: formatDDMMM(mockDaysAgo(0)),
        lastMessage:
          "Based on the email you forwarded from Canny Cakes Ltd, I've created sales invoice SI-2847. The total is £523.14 including VAT.",
        status: "attention",
        workflowPrompt: "Create an invoice to Canny Cakes",
        seededWorkflowId: "create-invoice-canny-cakes",
      },
    ],
  },
  {
    id: "completed",
    title: "Recent",
    viewAllLabel: "View all done",
    viewAllPath: "#",
    tasks: [
      {
        id: "task-4",
        title: "16 bank transactions processed",
        timestamp: formatDDMMM(mockDaysAgo(1)),
        lastMessage: "All 16 transactions are matched and posted to your books.",
        status: "completed",
      },
      {
        id: "task-5",
        title: "4 overdue reminders sent",
        timestamp: formatDDMMM(mockDaysAgo(1)),
        lastMessage: "I've sent payment reminders for the 4 overdue invoices.",
        status: "completed",
      },
      {
        id: "task-6",
        title: `VAT return submitted for ${MOCK_VAT_PERIOD_LABEL}`,
        timestamp: formatDDMMM(mockDaysAgo(2)),
        lastMessage: `Your VAT return for ${MOCK_VAT_PERIOD_LABEL} has been submitted to HMRC.`,
        status: "completed",
      },
      {
        id: "task-7",
        title: "Supplier payment run approved for £18,420.60",
        timestamp: formatDDMMM(mockDaysAgo(2)),
        lastMessage: "Payment run approved. £18,420.60 will leave your account shortly.",
        status: "completed",
      },
      {
        id: "task-8",
        title: `Payroll FPS filed for 14 employees — ${formatMonthNameLong(MOCK_MONTH.lastMonth)}`,
        timestamp: formatDDMMM(mockDaysAgo(3)),
        lastMessage: `FPS filed successfully for 14 employees for ${formatMonthNameLong(MOCK_MONTH.lastMonth)}.`,
        status: "completed",
      },
      {
        id: "task-9",
        title: "Pension contributions uploaded to NEST",
        timestamp: formatDDMMM(mockDaysAgo(4)),
        lastMessage: "Pension contributions have been uploaded to NEST.",
        status: "completed",
      },
      {
        id: "task-10",
        title: `Bank reconciliation completed for ${formatMonthNameLong(MOCK_MONTH.lastMonth)}`,
        timestamp: formatDDMMM(mockDaysAgo(5)),
        lastMessage: `Bank reconciliation for ${formatMonthNameLong(MOCK_MONTH.lastMonth)} is complete.`,
        status: "completed",
      },
      {
        id: "task-11",
        title: "P60s published to employee portal for 14 staff",
        timestamp: formatDDMMM(mockDaysAgo(6)),
        lastMessage: "P60s are now available in the employee portal for all 14 staff.",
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
