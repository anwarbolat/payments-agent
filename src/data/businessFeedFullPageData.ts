// MOCK DATA — replace with real API responses

import { BELMONT_QUOTE_MESSAGE, BELMONT_QUOTE_TITLE } from "../components/copilot-sidebar/constants";
import {
  AGENT_HUB_PRIORITY_POD_V2_BANKING,
  AGENT_HUB_PRIORITY_POD_V2_DAILY_BRIEFING,
  AGENT_HUB_PRIORITY_POD_V2_SETUP_GUIDE,
  AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN,
  AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK,
  AGENT_HUB_PRIORITY_POD_V3_VAT_THRESHOLD,
  type AgentHubPriorityPod,
} from "./agentHubPriorityPodData";
import {
  BANK_REVIEW_AUTO_PROCESSED_COUNT,
  BANK_REVIEW_PENDING_COUNT,
} from "./bankReviewWorkflowData";
import { ROSE_AND_RYE_BUSINESS_HEALTH } from "./businessHealthData";
import { BUSINESS_SNAPSHOT_CASH_FORECAST } from "./businessSnapshotData";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";

/** Priority pod ids surfaced on Overview For you — subset of the full Feed list. */
export const BUSINESS_FEED_OVERVIEW_SNAPSHOT_POD_IDS = [
  "v2-setup-guide",
  "v2-daily-briefing",
  "v2-vat-return",
  "v2-bank-transaction-review",
  "v3-supplier-bank",
] as const;

export const BUSINESS_FEED_FULL_PAGE = {
  title: "Business feed",
  intro:
    "Hello again! Keep growing your business, and Sage Copilot will keep finding new things it can do for you.",
} as const;

export type BusinessFeedFullPodEntry = {
  overviewPodId?: (typeof BUSINESS_FEED_OVERVIEW_SNAPSHOT_POD_IDS)[number];
  pod: AgentHubPriorityPod;
  /** When set, the primary CTA navigates instead of opening Copilot */
  routePath?: string;
};

const cashForecastLowLabel = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
}).format(BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.amount);

/** Full-page feed shows checklist + time estimate (Overview For you cards stay compact). */
function forFullFeedPod(
  pod: AgentHubPriorityPod,
  patch: Partial<AgentHubPriorityPod> = {},
): AgentHubPriorityPod {
  return {
    ...pod,
    showEyebrow: false,
    showProgress: false,
    ...patch,
  };
}

const SETUP_GUIDE_POD = forFullFeedPod(AGENT_HUB_PRIORITY_POD_V2_SETUP_GUIDE, {
  titleStatusPill: "Priority",
  subtitle:
    "Finish the essentials so day-to-day bookkeeping runs smoothly in Sage.",
  steps: [
    {
      id: "connect-banks",
      label: "Connect bank feeds and review opening balances",
      completed: false,
    },
    {
      id: "invoices",
      label: "Customise invoices and payment options",
      completed: false,
    },
    {
      id: "accountant",
      label: "Invite your accountant when you are ready",
      completed: false,
    },
  ],
  showSteps: true,
  showTimeEstimate: true,
});

const BANKING_POD = forFullFeedPod(AGENT_HUB_PRIORITY_POD_V2_BANKING, {
  subtitle: "",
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
  steps: [],
  showSteps: false,
  showTimeEstimate: true,
});

const SUPPLIER_BANK_POD = forFullFeedPod(AGENT_HUB_PRIORITY_POD_V3_SUPPLIER_BANK, {
  showSteps: true,
  showTimeEstimate: true,
});

const VAT_RETURN_POD = forFullFeedPod(AGENT_HUB_PRIORITY_POD_V2_VAT_RETURN);

const VAT_THRESHOLD_POD = forFullFeedPod(AGENT_HUB_PRIORITY_POD_V3_VAT_THRESHOLD, {
  subtitle:
    "You are on track to cross the VAT registration threshold in November.",
  steps: [
    {
      id: "turnover-trend",
      label: "Rolling 12-month turnover is trending above £90,000",
      completed: true,
    },
    {
      id: "registration-timing",
      label: "Registration timing affects your first return period",
      completed: false,
    },
    {
      id: "cash-model",
      label: "Model cash impact before you commit",
      completed: false,
    },
  ],
  showSteps: true,
  showTimeEstimate: true,
});

const CANNY_CAKES_POD: AgentHubPriorityPod = forFullFeedPod({
  id: "feed-canny-cakes",
  title: "Sales invoice for Canny Cakes Ltd for £523.14",
  subtitle:
    "Based on the email forwarded from Canny Cakes, sales invoice SI-2847 has been created. The total is £523.14 including VAT.",
  steps: [
    {
      id: "match-po",
      label: "VAT and line items match the purchase order in the forwarded email",
      completed: true,
    },
    {
      id: "review-send",
      label: "Review and send invoice SI-2847 to Mia Collins",
      completed: false,
    },
  ],
  estimatedTimeLabel: "4 minutes",
  ctaLabel: "Review invoice",
  ctaPrompt: "Create an invoice to Canny Cakes",
  seededWorkflowId: "create-invoice-canny-cakes",
});

const BELMONT_QUOTE_POD: AgentHubPriorityPod = forFullFeedPod({
  id: "feed-belmont-quote",
  title: BELMONT_QUOTE_TITLE,
  subtitle: BELMONT_QUOTE_MESSAGE.split("\n")[0] ?? BELMONT_QUOTE_MESSAGE,
  steps: [
    {
      id: "follow-up",
      label: "Follow up on quote SQ-1184 with delivery timing",
      completed: false,
    },
    {
      id: "sweetener",
      label: "Optional: add 5% introductory discount valid until Friday",
      completed: false,
    },
  ],
  estimatedTimeLabel: "3 minutes",
  ctaLabel: "Open conversation",
  ctaPrompt: BELMONT_QUOTE_TITLE,
  seededWorkflowId: "belmont-quote-follow-up",
});

const CASH_OUTLOOK_POD: AgentHubPriorityPod = forFullFeedPod({
  id: "feed-cash-outlook",
  title: "Cash outlook needs a decision",
  subtitle:
    "Cash is healthy today, but payables and VAT will tighten the runway in late September. Copilot flagged three weeks where outflows exceed typical sales receipts.",
  steps: [
    {
      id: "balance",
      label: `Current balance ${ROSE_AND_RYE_BUSINESS_HEALTH.totalCash}`,
      completed: true,
    },
    {
      id: "low-point",
      label: `Forecast low ${cashForecastLowLabel} on ${BUSINESS_SNAPSHOT_CASH_FORECAST.lowPoint.date}`,
      completed: false,
    },
    {
      id: "actions",
      label: "Adjust payment timing or chase overdue invoices to stay above your risk floor",
      completed: false,
    },
  ],
  estimatedTimeLabel: "5 minutes",
  ctaLabel: "Review summary",
  ctaPrompt: "Walk me through the 90-day cash forecast and what to do next",
});

/**
 * Full Feed pod list — same component family as Overview For you, with checklists visible.
 * `briefingTitle` should match time-of-day copy on Overview (e.g. Afternoon briefing).
 */
export function buildBusinessFeedFullPodEntries(
  briefingTitle: string,
): BusinessFeedFullPodEntry[] {
  const dailyBriefingPod = forFullFeedPod({
    ...AGENT_HUB_PRIORITY_POD_V2_DAILY_BRIEFING,
    title: briefingTitle,
    subtitle: `${BANK_REVIEW_PENDING_COUNT} bank transactions need review across your connected accounts. Work through the list below, starting with bank feeds, then receivables, payables, and VAT.`,
  });

  return [
    {
      overviewPodId: "v2-setup-guide",
      pod: SETUP_GUIDE_POD,
      routePath: PRODUCT_SHELL_ROUTES.setupGuide,
    },
    { overviewPodId: "v2-daily-briefing", pod: dailyBriefingPod },
    { overviewPodId: "v2-vat-return", pod: VAT_RETURN_POD },
    { overviewPodId: "v2-bank-transaction-review", pod: BANKING_POD },
    { overviewPodId: "v3-supplier-bank", pod: SUPPLIER_BANK_POD },
    { pod: CANNY_CAKES_POD },
    { pod: BELMONT_QUOTE_POD },
    { pod: VAT_THRESHOLD_POD },
    { pod: CASH_OUTLOOK_POD },
  ];
}
