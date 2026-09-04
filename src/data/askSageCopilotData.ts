import type { CopilotWorkflowId } from "../components/copilot-sidebar/types";

export type AskSageChatItem = {
  id: string;
  title: string;
  meta: string;
  initials: string;
  /** Prompt sent into the embedded Copilot chat when the history item is clicked. */
  prompt: string;
  /**
   * When set, opening this chat resumes a mid-workflow thread with the canvas
   * already open — same pattern as Business feed tasks.
   */
  seededWorkflowId?: CopilotWorkflowId;
};

/** Recent chat history for the Copilot secondary nav / Universal search. */
export const ASK_SAGE_CHAT_HISTORY: AskSageChatItem[] = [
  {
    id: "hist-paying-suppliers",
    title: "Anderton Fuels payment held: verify bank details",
    meta: "Today",
    initials: "PS",
    prompt: "Review the Anderton Fuels payment hold",
    seededWorkflowId: "paying-suppliers",
  },
  {
    id: "hist-bank-review",
    title: "Review 7 bank transactions",
    meta: "Today",
    initials: "BK",
    prompt: "Help me review today's bank transactions",
    seededWorkflowId: "bank-transactions-review",
  },
  {
    id: "hist-1",
    title: "Daily business brief",
    meta: "Today",
    initials: "BF",
    prompt: "Show me today’s business health brief",
    seededWorkflowId: "daily-health-brief",
  },
  {
    id: "hist-2",
    title: "Draft invoice for Canny Cakes",
    meta: "2 days ago",
    initials: "CC",
    prompt: "Create an invoice to Canny Cakes",
    seededWorkflowId: "create-invoice-canny-cakes",
  },
  {
    id: "hist-3",
    title: "Review VAT return",
    meta: "Last week",
    initials: "VAT",
    prompt: "Help me review and submit this VAT return",
    seededWorkflowId: "review-vat-return",
  },
  {
    id: "hist-4",
    title: "Who owes Rose & Rye money?",
    meta: "Last week",
    initials: "AR",
    prompt: "Who owes me money?",
  },
  {
    id: "hist-5",
    title: "Outstanding invoices last month",
    meta: "Last week",
    initials: "INV",
    prompt: "Show outstanding invoices from last month",
  },
  {
    id: "hist-6",
    title: "Reconcile Starling account for March",
    meta: "Last week",
    initials: "ST",
    prompt: "Help me reconcile my Starling account for March",
    seededWorkflowId: "bank-transactions-review",
  },
  {
    id: "hist-7",
    title: "Chase overdue payment from Northbridge Ltd",
    meta: "2 weeks ago",
    initials: "CH",
    prompt: "Draft a chase email for the overdue Northbridge Ltd invoice",
  },
  {
    id: "hist-8",
    title: "Prepare month-end P&L summary",
    meta: "2 weeks ago",
    initials: "PL",
    prompt: "Summarise this month's profit and loss",
    seededWorkflowId: "daily-health-brief",
  },
  {
    id: "hist-9",
    title: "Upload receipts from last week's expenses",
    meta: "3 weeks ago",
    initials: "RC",
    prompt: "Help me match and upload receipts for last week's expenses",
  },
];
