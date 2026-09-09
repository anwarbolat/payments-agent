// MOCK DATA — replace with real practice feed responses.

import type { AgentHubPriorityPod } from "./agentHubPriorityPodData";
import { countPracticeClientsByKind } from "./accountantPracticeClientsData";
import { formatDDMMMYYYY, mockDaysAgo } from "../utils/mockDates";

const PRACTICE_CLIENT_COUNT = countPracticeClientsByKind("client");

const MTD_APPROVAL_REQUEST_DATE = formatDDMMMYYYY(mockDaysAgo(4));

export const ACCOUNTANT_HOME_POD_MTD_UPDATE: AgentHubPriorityPod = {
  id: "accountant-mtd-update",
  title: "MTD for Income Tax Update",
  subtitle: "Here's your weekly update of your MTD clients.",
  bulletItems: [
    "4 Clients require setup",
    "3 Submissions rejected by HMRC",
    `2 Submissions awaiting client approval. Approval requests sent on ${MTD_APPROVAL_REQUEST_DATE}`,
    "2 Submissions approved by client and automatically submitted.",
  ],
  steps: [],
  estimatedTimeLabel: "5 minutes",
  ctaLabel: "View MTD Hub",
  ctaPrompt: "Show me the MTD for Income Tax hub for this week's client updates",
  showProgress: false,
  showSteps: false,
};

export const ACCOUNTANT_HOME_POD_WEEKLY_TRANSACTIONS: AgentHubPriorityPod = {
  id: "accountant-weekly-transaction-review",
  title: "Weekly Copilot transaction review",
  subtitle: "",
  subtitleLines: [
    {
      text: `363 transactions automatically matched to HMRC categories this week across ${PRACTICE_CLIENT_COUNT} clients.`,
      completed: true,
    },
    {
      text: "363 transactions marked as reviewed",
      completed: true,
    },
    {
      text: "4 Follow up tasks have been generated to process anomalies.",
      completed: false,
    },
  ],
  steps: [],
  estimatedTimeLabel: "11 minutes",
  ctaLabel: "View Summary",
  ctaPrompt: "Show me this week's Copilot transaction review summary and the follow-up tasks",
  showProgress: false,
  showSteps: false,
};

export const ACCOUNTANT_HOME_POD_HMRC_AUTHORISATION: AgentHubPriorityPod = {
  id: "accountant-hmrc-authorisation",
  title: "HMRC Authorisation expired for 3 clients",
  subtitle: "Expired Authorisation is preventing submission of quarterly obligations.",
  bulletItems: [
    "Thermal Insulation Store ltd",
    "Lizzies Curiosities & Collectables",
    "V8 Garage",
  ],
  steps: [],
  estimatedTimeLabel: "2 minutes",
  ctaLabel: "Request re-authorisation",
  ctaPrompt: "Request HMRC re-authorisation for the 3 clients with expired authorisation",
  showProgress: false,
  showSteps: false,
};

export const ACCOUNTANT_HOME_POD_MITCHELL_BANK_FEED: AgentHubPriorityPod = {
  id: "accountant-mitchell-bank-feed",
  title: "Mitchell & Co bank feed disconnected",
  subtitle: "Client records and ledgers are no longer updating.",
  steps: [],
  estimatedTimeLabel: "8 minutes",
  ctaLabel: "Reconnect bank feed",
  ctaPrompt: "Help me reconnect the Mitchell & Co bank feed",
  showProgress: false,
  showSteps: false,
};

export const ACCOUNTANT_HOME_POD_FILES_RECEIVED: AgentHubPriorityPod = {
  id: "accountant-files-received",
  title: "8 Files received from 5 clients",
  subtitle: "New documents and records have arrived and are ready for review.",
  bulletItems: [
    "3 Bank Statements",
    "2 Mortgage statements",
    "2 rental summaries",
    "1 VAT report",
  ],
  steps: [],
  estimatedTimeLabel: "5 minutes",
  ctaLabel: "Review submitted files",
  ctaPrompt: "Review the 8 files received from 5 clients",
  showProgress: false,
  showSteps: false,
  showTimeEstimate: false,
};

export const ACCOUNTANT_HOME_POD_QUARTERLY_SUBMISSIONS: AgentHubPriorityPod = {
  id: "accountant-quarterly-submissions",
  title: "17 Quarterly submissions have been approved by clients and are ready for submission",
  subtitle: "Some of the submissions were automatically submitted by Copilot.",
  showSubtitleWithLines: true,
  subtitleLines: [
    { text: "Checked completeness", completed: true },
    { text: "Submitted 11 of the transactions to HMRC automatically", completed: true },
    { text: "6 Submissions require manual submission", completed: false },
  ],
  steps: [],
  estimatedTimeLabel: "3 minutes",
  ctaLabel: "Review submissions",
  ctaPrompt: "Review the 6 quarterly submissions that still need sending to HMRC",
  showProgress: false,
  showSteps: false,
};

export const ACCOUNTANT_HOME_POD_TAYLOR_ENGAGEMENT: AgentHubPriorityPod = {
  id: "accountant-taylor-engagement",
  title: "Taylor Property Group signed their engagement letter and proposal",
  subtitle: "Copilot automatically:",
  showSubtitleWithLines: true,
  subtitleLines: [
    { text: "Created the onboarding job", completed: true },
    { text: "Assigned onboarding tasks", completed: true },
    { text: "Scheduled AML checks", completed: true },
    { text: "Requested business information", completed: true },
    { text: "Created the client subscription to Sage Sole Trader", completed: true },
  ],
  steps: [],
  estimatedTimeLabel: "8 minutes",
  ctaLabel: "View client record",
  ctaPrompt: "Open the Taylor Property Group client record and onboarding job",
  showProgress: false,
  showSteps: false,
};

export const ACCOUNTANT_HOME_POD_WILSON_YEAR_END: AgentHubPriorityPod = {
  id: "accountant-wilson-year-end",
  title: "Wilson Engineering Ltd accepted a Year-End Accounts and Corporation Tax proposal.",
  subtitle: "Copilot generated:",
  showSubtitleWithLines: true,
  subtitleLines: [
    { text: "Year-end accounts workflow", completed: true },
    { text: "Information collection tasks", completed: true },
    { text: "Internal review milestones", completed: true },
    { text: "Filing deadlines", completed: true },
    { text: "Client approval stages", completed: true },
  ],
  steps: [],
  estimatedTimeLabel: "8 minutes",
  ctaLabel: "Review tasks",
  ctaPrompt: "Review the year-end accounts and corporation tax tasks for Wilson Engineering Ltd",
  showProgress: false,
  showSteps: false,
};

export const ACCOUNTANT_HOME_POD_BANK_FEEDS_EXPIRING: AgentHubPriorityPod = {
  id: "accountant-bank-feeds-expiring",
  title: "12 clients have bank feeds that will expire within the next 30 days",
  subtitle: "Without action:",
  bulletItems: [
    "Transaction imports may stop",
    "Reviews may be delayed",
    "Automation accuracy may reduce",
  ],
  steps: [],
  estimatedTimeLabel: "8 minutes",
  ctaLabel: "View impacted clients",
  ctaPrompt: "Show me the 12 clients whose bank feeds expire in the next 30 days",
  showProgress: false,
  showSteps: false,
};

/** Accountant Home For you cards — Accountants Vision 09-2026. */
export const ACCOUNTANT_HOME_PRIORITY_PODS: AgentHubPriorityPod[] = [
  ACCOUNTANT_HOME_POD_MTD_UPDATE,
  ACCOUNTANT_HOME_POD_WEEKLY_TRANSACTIONS,
  ACCOUNTANT_HOME_POD_HMRC_AUTHORISATION,
  ACCOUNTANT_HOME_POD_MITCHELL_BANK_FEED,
  ACCOUNTANT_HOME_POD_FILES_RECEIVED,
  ACCOUNTANT_HOME_POD_QUARTERLY_SUBMISSIONS,
  ACCOUNTANT_HOME_POD_TAYLOR_ENGAGEMENT,
  ACCOUNTANT_HOME_POD_WILSON_YEAR_END,
  ACCOUNTANT_HOME_POD_BANK_FEEDS_EXPIRING,
];

export const ACCOUNTANT_HOME_FEED_PANEL_ID = "accountant-home-for-you-panel";

/** For you tabs — Accountants Vision 09-2026. */
export const ACCOUNTANT_HOME_FEED_TABS = [
  { id: "all", label: "All", panelId: ACCOUNTANT_HOME_FEED_PANEL_ID },
  {
    id: "client-collaboration",
    label: "Client collaboration",
    panelId: ACCOUNTANT_HOME_FEED_PANEL_ID,
  },
  {
    id: "compliance-tax",
    label: "Compliance & Tax",
    panelId: ACCOUNTANT_HOME_FEED_PANEL_ID,
  },
  { id: "bookkeeping", label: "Bookkeeping", panelId: ACCOUNTANT_HOME_FEED_PANEL_ID },
  { id: "payroll", label: "Payroll", panelId: ACCOUNTANT_HOME_FEED_PANEL_ID },
  {
    id: "client-engagement",
    label: "Client engagement",
    panelId: ACCOUNTANT_HOME_FEED_PANEL_ID,
  },
  { id: "advisory", label: "Advisory", panelId: ACCOUNTANT_HOME_FEED_PANEL_ID },
] as const;

export type AccountantHomeFeedTabId = (typeof ACCOUNTANT_HOME_FEED_TABS)[number]["id"];

const ACCOUNTANT_HOME_POD_TAB_IDS: Record<
  string,
  readonly Exclude<AccountantHomeFeedTabId, "all">[]
> = {
  "accountant-mtd-update": ["compliance-tax"],
  "accountant-rose-vat-ask": ["client-collaboration", "compliance-tax"],
  "accountant-weekly-transaction-review": ["bookkeeping"],
  "accountant-hmrc-authorisation": ["compliance-tax"],
  "accountant-mitchell-bank-feed": ["bookkeeping"],
  "accountant-files-received": ["client-collaboration"],
  "accountant-quarterly-submissions": ["compliance-tax"],
  "accountant-taylor-engagement": ["client-engagement"],
  "accountant-wilson-year-end": ["client-engagement"],
  "accountant-bank-feeds-expiring": ["bookkeeping"],
};

export function getAccountantHomeFeedTabLabel(tabId: AccountantHomeFeedTabId): string {
  return ACCOUNTANT_HOME_FEED_TABS.find((tab) => tab.id === tabId)?.label ?? "All";
}

export function isAccountantHomePodVisibleForTab(
  podId: string,
  tabId: AccountantHomeFeedTabId,
): boolean {
  if (tabId === "all") return true;
  return (ACCOUNTANT_HOME_POD_TAB_IDS[podId] ?? []).includes(tabId);
}

/** For you filter dropdown — same labels as the practice-area tabs. */
export const ACCOUNTANT_HOME_FEED_FILTER_OPTIONS = ACCOUNTANT_HOME_FEED_TABS.map(
  ({ id, label }) => ({ id, label }),
);

/**
 * Visible when All is selected, or when the pod matches at least one selected area.
 * Uncategorised pods stay visible so the filter never orphans unknown work.
 */
export function isAccountantHomePodVisibleForAreas(
  podId: string,
  selectedAreaIds: ReadonlySet<string>,
): boolean {
  if (selectedAreaIds.size === 0) {
    return false;
  }
  if (selectedAreaIds.has("all")) {
    return true;
  }
  const podAreas = ACCOUNTANT_HOME_POD_TAB_IDS[podId] ?? [];
  if (podAreas.length === 0) {
    return true;
  }
  return podAreas.some((areaId) => selectedAreaIds.has(areaId));
}
