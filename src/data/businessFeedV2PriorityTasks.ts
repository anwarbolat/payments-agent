// MOCK DATA — July target business feed (priority tasks, one primary CTA each).

import type { CopilotWorkflowId, CopilotChatSeededState } from "../components/copilot-sidebar/types";
import type { AgentHubPriorityPod } from "./agentHubPriorityPodData";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";
import { formatDDMMMYYYY } from "../utils/mockDates";
import { BANK_REVIEW_WORKFLOW_PROMPT } from "../components/copilot-sidebar/constants";

/** PRD — transactions awaiting category review on the home feed. */
export const BUSINESS_FEED_V2_TRANSACTIONS_REVIEW_COUNT = 5;

/** Deep-link: Completed (sole trader) / Posted (banking) with Copilot open. */
export const BUSINESS_FEED_V2_REVIEW_TRANSACTIONS_PATH = `${PRODUCT_SHELL_ROUTES.bankTransactions}?tab=posted&status=completed`;

/** Copilot reply when opening Review transactions from the For you rail. */
export function buildReviewTransactionsSinceLoginSeededState(): CopilotChatSeededState {
  return {
    messages: [
      {
        role: "assistant",
        content: `${BUSINESS_FEED_V2_TRANSACTIONS_REVIEW_COUNT} transactions were reviewed this week. You're on the completed list now. Say if anything looks off.`,
      },
    ],
  };
}

/** Overview home rail shows the first N tasks; full list on `/feed`. */
export const BUSINESS_FEED_V2_OVERVIEW_RAIL_MAX = 4;

const JENNIFER_HALL_INVOICE_REF = "INV-1184";
const JENNIFER_HALL_AMOUNT_GBP = "£640.00";
const JENNIFER_HALL_DUE_DATE = formatDDMMMYYYY(new Date(2026, 7, 28));

export type BusinessFeedV2PriorityTask = {
  pod: AgentHubPriorityPod;
  /** When true, the primary CTA is visual only — no route or Copilot. */
  ctaInert?: boolean;
  /** Primary CTA opens a route instead of Copilot when set. */
  routePath?: string;
  /** When true with routePath, open Copilot after the destination page has loaded. */
  openCopilot?: boolean;
  seededWorkflowId?: CopilotWorkflowId;
  /** Prefills Copilot chat when the CTA opens it. */
  seededState?: CopilotChatSeededState;
};

type RailTaskPodInput = {
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaPrompt: string;
} & Partial<Omit<AgentHubPriorityPod, "title" | "subtitle" | "ctaLabel" | "ctaPrompt">>;

function railTaskPod(patch: RailTaskPodInput): AgentHubPriorityPod {
  return {
    ...patch,
    steps: patch.steps ?? [],
    estimatedTimeLabel: patch.estimatedTimeLabel ?? "",
    showSteps: patch.showSteps ?? false,
    showProgress: patch.showProgress ?? false,
    showTimeEstimate: patch.showTimeEstimate ?? false,
    showEyebrow: patch.showEyebrow ?? false,
  };
}

const SUPPLIER_BILL_DUE_DATE = formatDDMMMYYYY(new Date(2026, 8, 22));
const VAT_RETURN_DUE_DATE = formatDDMMMYYYY(new Date(2026, 9, 7));

/** Priority tasks on Business feed v2 (Overview rail subset and full `/feed`). */
export function getBusinessFeedV2PriorityTasks(): BusinessFeedV2PriorityTask[] {
  return [
    {
      pod: railTaskPod({
        id: "feed-hsbc-reconnect",
        eyebrow: "Urgent",
        showEyebrow: true,
        title: "Reconnect HSBC",
        subtitle:
          "Your HSBC Business Current Account feed stopped syncing. Reconnect to import new transactions.",
        ctaLabel: "Reconnect",
        ctaPrompt: "Help me reconnect my HSBC business bank feed in Sage.",
      }),
      ctaInert: true,
    },
    {
      pod: railTaskPod({
        id: "feed-bank-transactions-review",
        title: `${BUSINESS_FEED_V2_TRANSACTIONS_REVIEW_COUNT} transactions reviewed`,
        subtitle: "Confirm the categories Copilot applied look correct.",
        ctaLabel: "Review transactions",
        ctaPrompt: BANK_REVIEW_WORKFLOW_PROMPT,
      }),
      routePath: BUSINESS_FEED_V2_REVIEW_TRANSACTIONS_PATH,
      openCopilot: true,
      seededState: buildReviewTransactionsSinceLoginSeededState(),
    },
    {
      pod: railTaskPod({
        id: "feed-jennifer-hall-reminder",
        title: "Send payment reminder",
        subtitle: `Jennifer Hall is nine days late paying invoice ${JENNIFER_HALL_INVOICE_REF} and owes ${JENNIFER_HALL_AMOUNT_GBP}. Due ${JENNIFER_HALL_DUE_DATE}.`,
        ctaLabel: "Send reminder",
        ctaPrompt: `Draft a friendly payment reminder for Jennifer Hall on ${JENNIFER_HALL_INVOICE_REF} (${JENNIFER_HALL_AMOUNT_GBP}, due ${JENNIFER_HALL_DUE_DATE}).`,
      }),
      ctaInert: true,
    },
    {
      pod: railTaskPod({
        id: "feed-mtd-update",
        title: "MTD update",
        subtitle:
          "Your next Making Tax Digital for Income Tax update is due soon. Review figures before you submit to HMRC.",
        ctaLabel: "View update",
        ctaPrompt: "Show my upcoming Making Tax Digital for Income Tax update and what I need to review.",
      }),
      ctaInert: true,
    },
    {
      pod: railTaskPod({
        id: "feed-approve-supplier-bill",
        title: "Approve supplier bill",
        subtitle: `Meridian Office Supplies sent bill BILL-3092 for £842.50. Due ${SUPPLIER_BILL_DUE_DATE}.`,
        ctaLabel: "Review bill",
        ctaPrompt:
          "Show bill BILL-3092 from Meridian Office Supplies and help me approve it for payment.",
      }),
      routePath: PRODUCT_SHELL_ROUTES.bills,
    },
    {
      pod: railTaskPod({
        id: "feed-send-draft-invoice",
        title: "Send draft invoice",
        subtitle:
          "Invoice SI-2916 for The Corner Café is ready — £1,125.00 including VAT for your September catering job.",
        ctaLabel: "Send invoice",
        ctaPrompt:
          "Help me review and send sales invoice SI-2916 to The Corner Café before the end of the week.",
      }),
      routePath: PRODUCT_SHELL_ROUTES.invoices,
    },
    {
      pod: railTaskPod({
        id: "feed-vat-return-check",
        title: "Check VAT return",
        subtitle: `Your Jul–Sep 2026 VAT return shows £4,218.40 due to HMRC on ${VAT_RETURN_DUE_DATE}.`,
        ctaLabel: "Review return",
        ctaPrompt:
          "Walk me through my current VAT return figures and anything I should check before filing with HMRC.",
      }),
      routePath: PRODUCT_SHELL_ROUTES.vat,
    },
  ];
}

/** First tasks shown on the Overview “For you” rail (see View feed for the rest). */
export function getBusinessFeedV2OverviewRailTasks(): BusinessFeedV2PriorityTask[] {
  return getBusinessFeedV2PriorityTasks().slice(0, BUSINESS_FEED_V2_OVERVIEW_RAIL_MAX);
}

/** Full feed list — same tasks (checklists stay hidden on the home rail). */
export function getBusinessFeedV2PriorityTaskPods(): AgentHubPriorityPod[] {
  return getBusinessFeedV2PriorityTasks().map((entry) => entry.pod);
}
