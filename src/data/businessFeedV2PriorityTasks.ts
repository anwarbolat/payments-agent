// MOCK DATA — July target business feed (priority tasks, one primary CTA each).

import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";
import type { AgentHubPriorityPod } from "./agentHubPriorityPodData";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";
import { formatDDMMMYYYY } from "../utils/mockDates";
import { BANK_REVIEW_WORKFLOW_PROMPT } from "../components/copilot-sidebar/constants";

/** PRD — transactions awaiting category review on the home feed. */
export const BUSINESS_FEED_V2_TRANSACTIONS_REVIEW_COUNT = 28;

/** Home card with the expandable Copilot-assisted VAT review journey. */
export const BUSINESS_FEED_V2_VAT_TASK_ID = "feed-vat-return-check";

/** First Home tile with the two-step Copilot transaction-review journey. */
export const BUSINESS_FEED_V2_TRANSACTION_REVIEW_TASK_ID = "feed-transaction-review";

/** Overview Home rail uses three independent copies of the VAT task tile. */
export const BUSINESS_FEED_V2_OVERVIEW_RAIL_MAX = 3;

export function isBusinessFeedV2VatTaskId(podId: string | undefined): boolean {
  return podId?.startsWith(BUSINESS_FEED_V2_VAT_TASK_ID) ?? false;
}

export function isBusinessFeedV2TransactionReviewTaskId(podId: string | undefined): boolean {
  return podId === BUSINESS_FEED_V2_TRANSACTION_REVIEW_TASK_ID;
}

const JENNIFER_HALL_INVOICE_REF = "INV-1184";
const JENNIFER_HALL_AMOUNT_GBP = "£640.00";
const JENNIFER_HALL_DUE_DATE = formatDDMMMYYYY(new Date(2026, 7, 28));

export type BusinessFeedV2PriorityTask = {
  pod: AgentHubPriorityPod;
  /** Primary CTA opens a route instead of Copilot when set. */
  routePath?: string;
  seededWorkflowId?: CopilotWorkflowId;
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
      routePath: PRODUCT_SHELL_ROUTES.connections,
    },
    {
      pod: railTaskPod({
        id: "feed-jennifer-hall-reminder",
        title: "Send payment reminder",
        subtitle: `Jennifer Hall is nine days late paying invoice ${JENNIFER_HALL_INVOICE_REF} and owes ${JENNIFER_HALL_AMOUNT_GBP}. Due ${JENNIFER_HALL_DUE_DATE}.`,
        ctaLabel: "Send reminder",
        ctaPrompt: `Draft a friendly payment reminder for Jennifer Hall on ${JENNIFER_HALL_INVOICE_REF} (${JENNIFER_HALL_AMOUNT_GBP}, due ${JENNIFER_HALL_DUE_DATE}).`,
      }),
      seededWorkflowId: "chase-overdue-invoices",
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
      routePath: PRODUCT_SHELL_ROUTES.incomeTax,
    },
    {
      pod: railTaskPod({
        id: "feed-bank-transactions-review",
        title: "Review bank transactions",
        subtitle: `${BUSINESS_FEED_V2_TRANSACTIONS_REVIEW_COUNT} transactions need category review.`,
        ctaLabel: "Review transactions",
        ctaPrompt: BANK_REVIEW_WORKFLOW_PROMPT,
      }),
      routePath: PRODUCT_SHELL_ROUTES.bankTransactions,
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
        id: BUSINESS_FEED_V2_VAT_TASK_ID,
        title: "VAT return due",
        titleStatusPill: "Review",
        subtitle:
          "Your VAT Return for the period 1 July – 30 September is due on 7 October. Copilot can review your transactions before you start.",
        ctaLabel: "Yes",
        ctaPrompt:
          "Review my transactions before I start the VAT Return for 1 July – 30 September.",
      }),
      routePath: PRODUCT_SHELL_ROUTES.vat,
    },
  ];
}

/** Three independent VAT task instances shown across the Overview Home rail. */
export function getBusinessFeedV2OverviewRailTasks(): BusinessFeedV2PriorityTask[] {
  const tasks = getBusinessFeedV2PriorityTasks();
  const vatTask = tasks.find((entry) => entry.pod.id === BUSINESS_FEED_V2_VAT_TASK_ID);
  if (!vatTask) return [];

  return Array.from({ length: BUSINESS_FEED_V2_OVERVIEW_RAIL_MAX }, (_, index) => {
    if (index === 0) {
      return {
        ...vatTask,
        routePath: PRODUCT_SHELL_ROUTES.bankTransactions,
        pod: {
          ...vatTask.pod,
          id: BUSINESS_FEED_V2_TRANSACTION_REVIEW_TASK_ID,
          title: "Transaction review",
          titleStatusPill: "Needs review",
          subtitle:
            "Copilot has completed this weeks daily processing, week ending 27 September and prepared the transactions that still need your attention.",
          ctaLabel: "Yes, review transactions",
          ctaPrompt: "Review the transactions that still need my attention.",
        },
      };
    }

    if (index === 1) {
      return {
        ...vatTask,
        pod: {
          ...vatTask.pod,
          id: `${BUSINESS_FEED_V2_VAT_TASK_ID}-${index + 1}`,
          title: "VAT Return due in 14 days",
          titleStatusPill: "Needs review",
          ctaLabel: "Yes, review transactions",
        },
      };
    }

    return {
      ...vatTask,
      pod: {
        ...vatTask.pod,
        id: `${BUSINESS_FEED_V2_VAT_TASK_ID}-${index + 1}`,
        title: "MTD Income Tax quarterly update due in 7 days",
        titleStatusPill: "Needs review",
        subtitle:
          "Your VAT Return for the period 6 April – 5 July is due on 7 October. Copilot can review your transactions before you start.",
      },
    };
  });
}

/** Full feed list — same tasks (checklists stay hidden on the home rail). */
export function getBusinessFeedV2PriorityTaskPods(): AgentHubPriorityPod[] {
  return getBusinessFeedV2PriorityTasks().map((entry) => entry.pod);
}
