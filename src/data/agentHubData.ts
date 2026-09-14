// MOCK DATA — replace with real API responses

import type { CopilotChatSeededState, CopilotWorkflowId } from "../components/copilot-sidebar/types";
import {
  ANDERTON_FUELS_HOLD_MESSAGE,
  ANDERTON_FUELS_HOLD_TITLE,
  BANK_REVIEW_WORKFLOW_PROMPT,
  BELMONT_QUOTE_MESSAGE,
  BELMONT_QUOTE_TITLE,
  VAT_REGISTRATION_THRESHOLD_MESSAGE,
  VAT_REGISTRATION_THRESHOLD_TITLE,
} from "../components/copilot-sidebar/constants";
import {
  BANK_REVIEW_AUTO_PROCESSED_COUNT,
  BANK_REVIEW_AUTO_PROCESSED_TOTAL_IN,
  BANK_REVIEW_AUTO_PROCESSED_TOTAL_OUT,
} from "./bankReviewWorkflowData";
import {
  formatClockTime,
  formatDDMMM,
  formatMonthNameLong,
  mockDayInMonth,
  mockDaysAgo,
  mockLabelDateShort,
  mockNow,
  parseClockTimeToMinutes,
  MOCK_MONTH,
  MOCK_VAT_PERIOD_LABEL,
  MOCK_VAT_PERIOD_TITLE,
  MOCK_VAT_PREVIOUS_PERIOD_LABEL,
} from "../utils/mockDates";
import {
  BUSINESS_HEALTH_BRIEF_DATE_SHORT,
  ROSE_AND_RYE_BUSINESS_HEALTH,
} from "./businessHealthData";
import { BANK_ACCOUNTS } from "./bankAccountsData";
import { PRODUCT_SHELL_ASK_COPILOT } from "./productShellNav";

export type AgentHubTaskStatus = "attention" | "completed";

export type AgentHubTaskActor =
  | { type: "copilot"; label: "Copilot" }
  | { type: "user"; label: string }
  | { type: "account"; label: string };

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

/**
 * People and agents used in Copilot conversation speakers.
 * The hub header stack shows connectors instead — see AGENT_HUB_FEED_CONNECTORS.
 */
export const AGENT_HUB_FEED_ACCESS: AgentHubFeedAccessMember[] = [
  {
    id: "rose-hudson",
    name: "Rose Hudson",
    initials: "RH",
    src: "/avatars/rose-hudson.png",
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

/** Connected services shown as the hub header icon stack */
export type AgentHubFeedConnector = {
  id: string;
  /** Accessible name for the connector */
  label: string;
  /** Tooltip copy shown on hover */
  tooltip: string;
  /** Brand mark in public/connectors/ — email and tax connectors */
  src?: string;
  /** logoKit domain for connected bank accounts */
  institutionDomain?: string;
  /** Short category for the Connections settings page */
  category: string;
  /** Account / mailbox detail shown on Connections */
  detail: string;
};

const AGENT_HUB_FEED_GMAIL: AgentHubFeedConnector = {
  id: "gmail",
  label: "Gmail",
  tooltip: "rose.roseandrye@gmail.com",
  src: "/connectors/gmail.png",
  category: "Email",
  detail: "rose.roseandrye@gmail.com",
};

const AGENT_HUB_FEED_HMRC: AgentHubFeedConnector = {
  id: "hmrc",
  label: "HMRC",
  tooltip: "HMRC Connected",
  src: "/connectors/hmrc.png?v=2026-08-18",
  category: "Making Tax Digital",
  detail: "VAT return filing",
};

/** Gmail, connected bank accounts, and HMRC — shared by feed header and Connections. */
export function getAgentHubFeedConnectors(): AgentHubFeedConnector[] {
  const bankConnectors = BANK_ACCOUNTS.map((account) => ({
    id: account.id,
    label: account.name,
    tooltip: `${account.name} connected`,
    institutionDomain: account.institutionDomain,
    category: account.accountType,
    detail: [
      account.accountNumber ? `Account ${account.accountNumber}` : null,
      account.sortCode ? `Sort code ${account.sortCode}` : null,
    ]
      .filter(Boolean)
      .join(" · "),
  }));

  return [AGENT_HUB_FEED_GMAIL, ...bankConnectors, AGENT_HUB_FEED_HMRC];
}

/** @deprecated Prefer getAgentHubFeedConnectors() — kept for legacy imports */
export const AGENT_HUB_FEED_CONNECTORS = getAgentHubFeedConnectors();

/** Icon keys for inbox connectors — mapped to Tabler in AgentHubConnectors */
export type AgentHubConnectorIcon = "mail" | "landmark" | "credit-card";

export type AgentHubConnector = {
  id: string;
  label: string;
  /** Short detail for tooltip — e.g. account name or mailbox */
  detail: string;
  icon: AgentHubConnectorIcon;
};

/** Data sources that feed the Business feed */
export const AGENT_HUB_CONNECTORS: AgentHubConnector[] = [
  {
    id: "gmail",
    label: "Gmail",
    detail: "rose.roseandrye@gmail.com",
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
  /** Who completed the activity, shown in the recent activity timeline */
  actionedBy?: AgentHubTaskActor;
  /** Right-hand stamp: clock time for Today (`formatClockTime`), DD MMM for older */
  timestamp: string;
  /**
   * PROTOTYPE: last line from the related Copilot conversation. Seeded here, but
   * kept in sync live — whenever the task's chat gains a new message we mirror
   * that message here so the feed preview matches "what was last spoken".
   */
  lastMessage: string;
  status: AgentHubTaskStatus;
  /** PROTOTYPE: pinned into the Pin section above time buckets */
  pinned?: boolean;
  /** PROTOTYPE: deferred To do item — shown under the Snoozed filter until due again */
  snoozed?: boolean;
  /**
   * Days before today — drives Today / Yesterday / Last week / This month / Last month.
   * Prefer this over parsing the display timestamp.
   */
  daysAgo?: number;
  /**
   * PROTOTYPE: epoch ms of the most recent live chat activity. When a task's
   * conversation gains a new message we stamp this so the task sorts to the very
   * top of Today, independent of the seeded clock-time stamps.
   */
  lastActivityAt?: number;
  /** PROTOTYPE: opens Copilot with this prompt when the task title is clicked */
  workflowPrompt?: string;
  /** PROTOTYPE: resume Copilot mid-workflow instead of auto-sending the prompt */
  seededWorkflowId?: CopilotWorkflowId;
  /**
   * PROTOTYPE: open Copilot with a pre-built thread + canvas (e.g. Ask Copilot
   * from a bank transaction). Takes precedence over seededWorkflowId when set.
   */
  seededState?: CopilotChatSeededState;
  /**
   * PROTOTYPE: @ mention beside the date — unread (orange) until the task chat is
   * opened, then read (bold ink); cleared when the conversation moves on.
   */
  mentionIndicator?: "unread" | "read";
  /**
   * Activity page — completed while the user was away. Bold title and orange dot
   * until the audit row is opened.
   */
  activityUnread?: boolean;
  /** Optional underlined follow-up lines in Recent activity (instead of lastMessage). */
  activityLinks?: string[];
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

/** Daily business brief task id (still used for seeded workflow lookup) */
export const DAILY_HEALTH_BRIEF_TASK_ID = "task-1";

/** Single merged inbox list (attention + reviewed) */
export const AGENT_HUB_INBOX_SECTION_ID = "inbox";

/** @deprecated Use AGENT_HUB_INBOX_SECTION_ID — kept for any lingering imports */
export const AGENT_HUB_ATTENTION_SECTION_ID = AGENT_HUB_INBOX_SECTION_ID;
/** @deprecated Use AGENT_HUB_INBOX_SECTION_ID */
export const AGENT_HUB_COMPLETED_SECTION_ID = AGENT_HUB_INBOX_SECTION_ID;

/** Fresh copy of the feed sections for session state */
export function cloneAgentHubTaskSections(
  sections: AgentHubTaskSection[],
): AgentHubTaskSection[] {
  return sections.map((section) => ({
    ...section,
    tasks: section.tasks.map((task) => ({ ...task })),
  }));
}

/** Count of new (attention) tasks — drives the Business feed nav badge */
export function countAgentHubAttentionTasks(sections: AgentHubTaskSection[]): number {
  return sections.reduce(
    (count, section) =>
      count +
      section.tasks.filter((task) => task.status === "attention" && !task.snoozed).length,
    0,
  );
}

/** Count of unread activity items — drives the Activity nav badge */
export function countAgentHubUnreadActivityTasks(sections: AgentHubTaskSection[]): number {
  return sections.reduce(
    (count, section) =>
      count + section.tasks.filter((task) => task.activityUnread).length,
    0,
  );
}

/**
 * Clear the orange “new” indicator after a chat is opened and the user returns.
 * Keeps the item in the merged list; only flips status from attention → completed.
 */
export function completeAgentHubTask(
  sections: AgentHubTaskSection[],
  taskId: string,
): AgentHubTaskSection[] {
  return sections.map((section) => ({
    ...section,
    tasks: section.tasks.map((task) =>
      task.id === taskId && task.status === "attention"
        ? { ...task, status: "completed", activityUnread: true }
        : task,
    ),
  }));
}

export function markAgentHubTaskMentionRead(
  sections: AgentHubTaskSection[],
  taskId: string,
): AgentHubTaskSection[] {
  return sections.map((section) => ({
    ...section,
    tasks: section.tasks.map((task) =>
      task.id === taskId && task.mentionIndicator === "unread"
        ? { ...task, mentionIndicator: "read" as const }
        : task,
    ),
  }));
}

export function markAgentHubActivityRead(
  sections: AgentHubTaskSection[],
  taskId: string,
): AgentHubTaskSection[] {
  return sections.map((section) => ({
    ...section,
    tasks: section.tasks.map((task) =>
      task.id === taskId && task.activityUnread
        ? { ...task, activityUnread: false }
        : task,
    ),
  }));
}

export function clearAgentHubTaskMention(
  sections: AgentHubTaskSection[],
  taskId: string,
): AgentHubTaskSection[] {
  return sections.map((section) => ({
    ...section,
    tasks: section.tasks.map((task) =>
      task.id === taskId && task.mentionIndicator != null
        ? { ...task, mentionIndicator: undefined }
        : task,
    ),
  }));
}

/**
 * PROTOTYPE: spawn a new Today feed task from a hub composer prompt.
 * Prepends into the inbox so display bucketing can place it at the top of Today.
 */
export function createAgentHubTaskFromPrompt(
  sections: AgentHubTaskSection[],
  options: { title: string; prompt: string; id?: string },
): { sections: AgentHubTaskSection[]; task: AgentHubTask } {
  const now = mockNow();
  const prompt = options.prompt.trim();
  const task: AgentHubTask = {
    id: options.id ?? `task-new-${now.getTime()}`,
    title: options.title.trim() || "New task",
    timestamp: formatClockTime(now.getHours(), now.getMinutes()),
    daysAgo: 0,
    lastMessage: prompt,
    status: "attention",
    lastActivityAt: now.getTime(),
    workflowPrompt: prompt,
  };

  let inboxFound = false;
  const nextSections = sections.map((section) => {
    if (section.id !== AGENT_HUB_INBOX_SECTION_ID) {
      return section;
    }
    inboxFound = true;
    return {
      ...section,
      tasks: [task, ...section.tasks],
    };
  });

  return {
    sections: inboxFound
      ? nextSections
      : [
          {
            id: AGENT_HUB_INBOX_SECTION_ID,
            title: "Inbox",
            tasks: [task],
          },
          ...nextSections,
        ],
    task,
  };
}

/**
 * PROTOTYPE: reflect live Copilot chat activity back onto a feed task.
 *
 * - `lastMessage` mirrors the latest line spoken in the task's conversation so
 *   the feed preview always matches the chat.
 * - When `bumpToNow` is set (a new message was added), the task is stamped with
 *   the current time and moved into Today so it bubbles to the top of the feed.
 *
 * Returns the original array unchanged when nothing actually changed, so callers
 * can safely run this inside an effect without triggering render loops.
 */
export function applyAgentHubTaskActivity(
  sections: AgentHubTaskSection[],
  taskId: string,
  options: { lastMessage?: string; bumpToNow?: boolean; title?: string },
): AgentHubTaskSection[] {
  let changed = false;

  const nextSections = sections.map((section) => ({
    ...section,
    tasks: section.tasks.map((task) => {
      if (task.id !== taskId) {
        return task;
      }

      const updated: AgentHubTask = { ...task };
      let taskChanged = false;

      if (
        typeof options.title === "string" &&
        options.title.length > 0 &&
        options.title !== task.title
      ) {
        updated.title = options.title;
        taskChanged = true;
      }

      if (
        typeof options.lastMessage === "string" &&
        options.lastMessage.length > 0 &&
        options.lastMessage !== task.lastMessage
      ) {
        updated.lastMessage = options.lastMessage;
        taskChanged = true;
      }

      if (options.bumpToNow) {
        const now = mockNow();
        const stamp = formatClockTime(now.getHours(), now.getMinutes());
        updated.timestamp = stamp;
        updated.daysAgo = 0;
        updated.lastActivityAt = now.getTime();
        if (updated.mentionIndicator != null) {
          updated.mentionIndicator = undefined;
        }
        taskChanged = true;
      }

      if (taskChanged) {
        changed = true;
        return updated;
      }
      return task;
    }),
  }));

  return changed ? nextSections : sections;
}

/** Toggle Pin — item moves between Pin and time buckets in the display sections. */
export function toggleAgentHubTaskPin(
  sections: AgentHubTaskSection[],
  taskId: string,
): AgentHubTaskSection[] {
  return sections.map((section) => ({
    ...section,
    tasks: section.tasks.map((task) =>
      task.id === taskId ? { ...task, pinned: !task.pinned } : task,
    ),
  }));
}

const AGENT_HUB_TIME_BUCKETS = [
  { id: "today", title: "Today" },
  { id: "yesterday", title: "Yesterday" },
  { id: "last-week", title: "Last week" },
  { id: "this-month", title: "This month" },
  { id: "last-month", title: "Last month" },
] as const;

type AgentHubTimeBucketId = (typeof AGENT_HUB_TIME_BUCKETS)[number]["id"];

/** Map a task’s daysAgo into a time-bucket id (or null if older than last month). */
export function getAgentHubTimeBucketId(task: AgentHubTask): AgentHubTimeBucketId | null {
  const daysAgo = task.daysAgo ?? 0;
  if (daysAgo <= 0) return "today";
  if (daysAgo === 1) return "yesterday";
  if (daysAgo <= 7) return "last-week";

  const date = mockDaysAgo(daysAgo);
  const now = mockNow();

  if (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  ) {
    return "this-month";
  }

  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  if (
    date.getFullYear() === lastMonth.getFullYear() &&
    date.getMonth() === lastMonth.getMonth()
  ) {
    return "last-month";
  }

  return null;
}

/** Calendar date for a task (DD MMM) — used in Pin instead of clock time */
export function getAgentHubTaskDateLabel(task: AgentHubTask): string {
  return formatDDMMM(mockDaysAgo(task.daysAgo ?? 0));
}

/**
 * Split stored tasks into Pin (only when non-empty) + time buckets
 * (Today → Last month). Empty buckets are omitted.
 */
export function buildAgentHubDisplaySections(
  sections: AgentHubTaskSection[],
): AgentHubTaskSection[] {
  const allTasks = sections.flatMap((section) => section.tasks);
  const pinnedTasks = allTasks.filter((task) => task.pinned);
  const unpinnedTasks = allTasks.filter((task) => !task.pinned && !task.snoozed);

  const display: AgentHubTaskSection[] = [];

  if (pinnedTasks.length > 0) {
    display.push({
      id: "pin",
      title: "Pin",
      tasks: pinnedTasks,
    });
  }

  for (const bucket of AGENT_HUB_TIME_BUCKETS) {
    const tasks = unpinnedTasks
      .filter((task) => getAgentHubTimeBucketId(task) === bucket.id)
      .sort((a, b) => {
        // Today: a task with fresh live chat activity always floats to the top,
        // then fall back to latest clock time (e.g. 4:53 pm before 8:15 am)
        if (bucket.id === "today") {
          const aActivity = a.lastActivityAt ?? -1;
          const bActivity = b.lastActivityAt ?? -1;
          if (aActivity !== bActivity) {
            return bActivity - aActivity;
          }
          const aMinutes = parseClockTimeToMinutes(a.timestamp) ?? -1;
          const bMinutes = parseClockTimeToMinutes(b.timestamp) ?? -1;
          return bMinutes - aMinutes;
        }

        // Older buckets: smaller daysAgo = more recent
        return (a.daysAgo ?? 0) - (b.daysAgo ?? 0);
      });
    if (tasks.length === 0) continue;
    display.push({
      id: bucket.id,
      title: bucket.title,
      tasks,
    });
  }

  // View all sits under Last month (or the last visible time bucket)
  const viewAllTarget =
    display.find((section) => section.id === "last-month") ??
    [...display].reverse().find((section) => section.id !== "pin");

  if (viewAllTarget) {
    viewAllTarget.viewAllLabel = "View all";
    // PROTOTYPE: no full history route yet — keep as a non-navigating placeholder
    viewAllTarget.viewAllPath = "#";
  }

  return display;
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
    id: "inbox",
    title: "Inbox",
    tasks: [
      {
        id: "task-1",
        title: "Daily briefing",
        // Today bucket: show clock time on the right, not a date
        timestamp: formatClockTime(8, 15),
        daysAgo: 0,
        lastMessage: ROSE_AND_RYE_BUSINESS_HEALTH.summary,
        status: "attention",
        workflowPrompt: `Show me the daily business brief for ${BUSINESS_HEALTH_BRIEF_DATE_SHORT}`,
        seededWorkflowId: "daily-health-brief",
      },
      {
        id: "task-canny-cakes-invoice",
        title: "Sales invoice for Canny Cakes Ltd for £523.14",
        actionedBy: { type: "copilot", label: "Copilot" },
        timestamp: formatClockTime(16, 53),
        daysAgo: 0,
        lastMessage:
          "Based on the email forwarded from Canny Cakes a sales invoice SI-2847 has been created and the total is £523.14 including VAT.",
        status: "attention",
        workflowPrompt: "Create an invoice to Canny Cakes",
        seededWorkflowId: "create-invoice-canny-cakes",
      },
      {
        id: "task-bank-feed-auto-coded",
        title: `${BANK_REVIEW_AUTO_PROCESSED_COUNT} bank transactions coded automatically`,
        actionedBy: { type: "copilot", label: "Copilot" },
        timestamp: formatClockTime(7, 40),
        daysAgo: 0,
        lastMessage: `Copilot matched ${BANK_REVIEW_AUTO_PROCESSED_TOTAL_OUT} out and ${BANK_REVIEW_AUTO_PROCESSED_TOTAL_IN} in against suppliers and customers this month.`,
        status: "completed",
        activityUnread: true,
        workflowPrompt: BANK_REVIEW_WORKFLOW_PROMPT,
      },
      {
        id: "task-belmont-quote-sent",
        title: "Quote SQ-1184 sent to Belmont Kitchens",
        actionedBy: { type: "copilot", label: "Copilot" },
        timestamp: formatClockTime(16, 41),
        daysAgo: 0,
        lastMessage:
          "Updated wholesale quote emailed with delivery window and 5% introductory discount.",
        status: "completed",
        activityUnread: true,
        workflowPrompt: BELMONT_QUOTE_TITLE,
        seededWorkflowId: "belmont-quote-follow-up",
      },
      {
        id: "task-2",
        title: MOCK_VAT_PERIOD_TITLE,
        timestamp: formatDDMMM(mockDaysAgo(1)),
        daysAgo: 1,
        lastMessage:
          "@rose are you happy for me to submit this VAT return to HMRC and do you approve?",
        status: "attention",
        mentionIndicator: "unread",
        workflowPrompt: `Help me review the VAT return for ${MOCK_VAT_PERIOD_LABEL}`,
        seededWorkflowId: "review-vat-return",
      },
      {
        id: "task-4",
        title: BELMONT_QUOTE_TITLE,
        timestamp: formatClockTime(10, 2),
        daysAgo: 0,
        lastMessage: BELMONT_QUOTE_MESSAGE,
        status: "attention",
        workflowPrompt: BELMONT_QUOTE_TITLE,
        seededWorkflowId: "belmont-quote-follow-up",
      },
      {
        id: "task-van-insurance",
        title: "Compare van insurance quotes",
        timestamp: formatClockTime(9, 40),
        daysAgo: 0,
        lastMessage: "Reminded for Monday — three quotes ready to review.",
        status: "completed",
        activityUnread: true,
        workflowPrompt: "Help me compare van insurance quotes",
      },
      {
        id: "task-5",
        title: VAT_REGISTRATION_THRESHOLD_TITLE,
        timestamp: formatDDMMM(mockDaysAgo(1)),
        daysAgo: 1,
        lastMessage: VAT_REGISTRATION_THRESHOLD_MESSAGE,
        status: "completed",
        workflowPrompt: VAT_REGISTRATION_THRESHOLD_TITLE,
        seededWorkflowId: "vat-registration-threshold",
      },
      {
        id: "task-paying-suppliers",
        title: ANDERTON_FUELS_HOLD_TITLE,
        timestamp: formatDDMMM(mockDaysAgo(1)),
        daysAgo: 1,
        lastMessage: ANDERTON_FUELS_HOLD_MESSAGE,
        status: "completed",
        workflowPrompt: "Review the Anderton Fuels payment hold",
        seededWorkflowId: "paying-suppliers",
      },
      {
        id: "task-6",
        title: `VAT return submitted for ${MOCK_VAT_PREVIOUS_PERIOD_LABEL}`,
        actionedBy: { type: "account", label: "HMRC account" },
        timestamp: formatDDMMM(mockDaysAgo(3)),
        daysAgo: 3,
        lastMessage: `Your VAT return for ${MOCK_VAT_PREVIOUS_PERIOD_LABEL} has been submitted to HMRC.`,
        status: "completed",
      },
      {
        id: "task-7",
        title: "Supplier payment run approved for £18,420.60",
        actionedBy: { type: "user", label: "You" },
        timestamp: formatDDMMM(mockDaysAgo(4)),
        daysAgo: 4,
        lastMessage:
          "Payment run approved and £18,420.60 will leave your account shortly.",
        status: "completed",
      },
      {
        id: "task-8",
        title: `Payroll FPS filed for 14 employees ${formatMonthNameLong(MOCK_MONTH.lastMonth)}`,
        actionedBy: { type: "user", label: "Priya" },
        timestamp: formatClockTime(16, 12),
        daysAgo: 0,
        lastMessage: `FPS filed successfully for 14 employees for ${formatMonthNameLong(MOCK_MONTH.lastMonth)}.`,
        status: "completed",
        activityUnread: true,
      },
      {
        id: "task-9",
        title: "Pension contributions uploaded to NEST",
        timestamp: formatDDMMM(mockDaysAgo(12)),
        daysAgo: 12,
        lastMessage: "Pension contributions have been uploaded to NEST.",
        status: "completed",
      },
      {
        id: "task-10",
        title: `Bank reconciliation completed for ${formatMonthNameLong(MOCK_MONTH.current)}`,
        timestamp: formatDDMMM(mockDaysAgo(16)),
        daysAgo: 16,
        lastMessage: `Bank reconciliation for ${formatMonthNameLong(MOCK_MONTH.current)} is complete.`,
        status: "completed",
      },
      {
        id: "task-11",
        title: "P60s published to employee portal for 14 staff",
        timestamp: formatDDMMM(mockDayInMonth(MOCK_MONTH.lastMonth, 18)),
        daysAgo: (() => {
          const date = mockDayInMonth(MOCK_MONTH.lastMonth, 18);
          const today = mockDaysAgo(0);
          return Math.round(
            (today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
          );
        })(),
        lastMessage: "P60s are now available in the employee portal for all 14 staff.",
        status: "completed",
      },
    ],
  },
];

/** Exposed for copy that references the active VAT review window */
export const AGENT_HUB_VAT_PERIOD_LABEL = MOCK_VAT_PERIOD_LABEL;

export function findAgentHubTaskById(taskId: string): AgentHubTask | undefined {
  for (const section of AGENT_HUB_TASK_SECTIONS) {
    const task = section.tasks.find((entry) => entry.id === taskId);
    if (task) return task;
  }
  return undefined;
}
