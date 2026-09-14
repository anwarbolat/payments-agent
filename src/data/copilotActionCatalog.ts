// MOCK DATA — replace with real Copilot action registry / API responses

import type { Icon } from "@tabler/icons-react";
import {
  IconCash,
  IconFilePlus,
  IconMailForward,
  IconReportAnalytics,
  IconScale,
} from "@tabler/icons-react";

export type ActionCategory = "create" | "report" | "chase" | "reconcile" | "pay";

export type CopilotAction = {
  id: string;
  category: ActionCategory;
  name: string;
  description: string;
  starterPrompt: string;
  icon?: string;
};

export type WorkflowStep = {
  id: string;
  actionId: string;
};

export type CopilotWorkflow = {
  id: string;
  name: string;
  description: string;
  icon?: string;
  steps: WorkflowStep[];
  createdAt: string;
  updatedAt: string;
};

export type CopilotWorkflowIconId =
  | "clipboard-list"
  | "calendar-stats"
  | "chart-bar"
  | "cash"
  | "mail";

export const COPILOT_WORKFLOW_ICON_OPTIONS: {
  id: CopilotWorkflowIconId;
  label: string;
  icon: Icon;
}[] = [
  { id: "clipboard-list", label: "Checklist", icon: IconFilePlus },
  { id: "calendar-stats", label: "Calendar", icon: IconReportAnalytics },
  { id: "chart-bar", label: "Chart", icon: IconReportAnalytics },
  { id: "cash", label: "Payments", icon: IconCash },
  { id: "mail", label: "Chase", icon: IconMailForward },
];

export const COPILOT_ACTION_CATEGORIES: {
  id: ActionCategory;
  label: string;
  icon: Icon;
}[] = [
  { id: "create", label: "Create", icon: IconFilePlus },
  { id: "report", label: "Report", icon: IconReportAnalytics },
  { id: "chase", label: "Chase", icon: IconMailForward },
  { id: "reconcile", label: "Reconcile", icon: IconScale },
  { id: "pay", label: "Pay", icon: IconCash },
];

/** Product-defined catalogue — categories are not user-editable in this prototype */
export const COPILOT_ACTION_CATALOG: CopilotAction[] = [
  {
    id: "create-invoice",
    category: "create",
    name: "Create invoice",
    description: "Create a sales invoice with line items, due date, and customer details.",
    starterPrompt:
      "Create a sales invoice for a customer. Ask for line items, due date, and customer details.",
  },
  {
    id: "create-quote",
    category: "create",
    name: "Create quote",
    description: "Create a sales quote with products, validity period, and pricing.",
    starterPrompt:
      "Create a sales quote for a customer. Ask for products, validity period, and pricing.",
  },
  {
    id: "create-estimate",
    category: "create",
    name: "Create estimate",
    description: "Create an estimate for upcoming work and outline what may change later.",
    starterPrompt:
      "Create an estimate for upcoming work. Outline what may change later once scope is confirmed.",
  },
  {
    id: "create-credit-note",
    category: "create",
    name: "Create credit note",
    description: "Create a credit note against an existing invoice.",
    starterPrompt:
      "Create a credit note against an existing sales invoice. Ask which invoice and how much to credit.",
  },
  {
    id: "create-recurring-invoice",
    category: "create",
    name: "Create recurring invoice",
    description: "Set up an invoice that repeats on a schedule.",
    starterPrompt:
      "Set up a recurring sales invoice. Ask for the customer, amount, frequency, and start date.",
  },
  {
    id: "report-pl",
    category: "report",
    name: "Profit and loss",
    description: "Profit and loss for this month compared with last month.",
    starterPrompt:
      "Show me a profit and loss report for this month and compare it to last month. Highlight the biggest changes in revenue and costs.",
  },
  {
    id: "report-cashflow",
    category: "report",
    name: "Cash flow forecast",
    description: "Cash coming in and going out over the next few weeks.",
    starterPrompt:
      "Build a cash flow view for the business. Show expected money in from sales and money out for bills and payroll over the next 30 days.",
  },
  {
    id: "report-aged-debt",
    category: "report",
    name: "Aged debtors",
    description: "Who owes us money and how overdue each balance is.",
    starterPrompt:
      "Produce an aged debtors report. List customers with outstanding invoices grouped by how overdue they are, with totals in GBP.",
  },
  {
    id: "report-vat",
    category: "report",
    name: "VAT summary",
    description: "VAT collected and paid ready for the next return.",
    starterPrompt:
      "Summarise VAT for the current quarter. Show output tax on sales, input tax on purchases, and the net amount due to HMRC.",
  },
  {
    id: "chase-overdue",
    category: "chase",
    name: "Chase overdue",
    description: "Prioritise overdue invoices and draft polite chasers.",
    starterPrompt:
      "List all overdue sales invoices. Sort by amount and days late, then draft a friendly chase email for the largest balance first.",
  },
  {
    id: "chase-customer",
    category: "chase",
    name: "Chase customer",
    description: "Follow up one customer about their outstanding balance.",
    starterPrompt:
      "Help me chase a customer about their outstanding invoices. Ask which customer, then summarise what they owe and draft a payment reminder.",
  },
  {
    id: "chase-before-due",
    category: "chase",
    name: "Chase before due",
    description: "Remind customers before an invoice due date.",
    starterPrompt:
      "Find invoices due in the next seven days. Draft short reminder emails so customers can pay on time.",
  },
  {
    id: "chase-statement",
    category: "chase",
    name: "Chase statement",
    description: "Send a statement of account with everything they still owe.",
    starterPrompt:
      "Prepare a customer statement showing all open invoices and credits. Ask for the customer name, then draft an email to send with the statement attached.",
  },
  {
    id: "reconcile-autocategorised-since-login",
    category: "reconcile",
    name: "Review auto-reconciled",
    description: "Transactions Copilot reconciled since you last logged in.",
    starterPrompt:
      "Review transactions Copilot automatically reconciled since I last logged in.",
  },
  {
    id: "reconcile-unmatched",
    category: "reconcile",
    name: "Match bank transactions",
    description: "Work through bank lines that are not matched yet.",
    starterPrompt:
      "Show unmatched transactions on the business bank account. For each one, suggest the most likely invoice, bill, or transfer to match it to.",
  },
  {
    id: "reconcile-feed",
    category: "reconcile",
    name: "Review bank feed",
    description: "Review new bank feed items and confirm matches.",
    starterPrompt:
      "Walk me through new bank feed transactions from the last few days. Help me confirm or create the right matches in Sage.",
  },
  {
    id: "reconcile-expenses",
    category: "reconcile",
    name: "Review uncategorised expenses",
    description: "Code purchase receipts and expenses that still need a category.",
    starterPrompt:
      "List uncategorised purchase receipts and expenses. Suggest categories for each and ask me to confirm before posting.",
  },
  {
    id: "reconcile-month-end",
    category: "reconcile",
    name: "Month-end reconciliation",
    description: "Close the month with the bank reconciled to the ledger.",
    starterPrompt:
      "Check whether the main business bank account is fully reconciled for last month. List anything still outstanding and what I should do next.",
  },
  {
    id: "pay-bills-due",
    category: "pay",
    name: "Pay bills due",
    description: "Pay supplier bills that are due or overdue.",
    starterPrompt:
      "List supplier bills due this week and overdue. Show totals in GBP and help me prepare payment for the ones already approved.",
  },
  {
    id: "pay-batch",
    category: "pay",
    name: "Batch supplier payment",
    description: "Run a batch payment for several approved bills.",
    starterPrompt:
      "Help me pay a batch of approved supplier bills in one go. Ask which suppliers to include and confirm the payment date and bank account.",
  },
  {
    id: "pay-payroll",
    category: "pay",
    name: "Review payroll",
    description: "Review the payroll run before paying staff.",
    starterPrompt:
      "Review the upcoming payroll run. Summarise net pay, PAYE, and pension totals and confirm what will leave the bank account.",
  },
  {
    id: "pay-hmrc",
    category: "pay",
    name: "Pay HMRC",
    description: "Prepare PAYE or VAT payments to HMRC.",
    starterPrompt:
      "Help me prepare a payment to HMRC. Ask whether this is PAYE or VAT, show what is due, and remind me of the deadline.",
  },
];

const catalogById = new Map(COPILOT_ACTION_CATALOG.map((action) => [action.id, action]));

export function getCopilotActionById(actionId: string): CopilotAction | undefined {
  return catalogById.get(actionId);
}

export function getCopilotActionsForCategory(category: ActionCategory): CopilotAction[] {
  return COPILOT_ACTION_CATALOG.filter((action) => action.category === category);
}

export function buildWorkflowStarterPrompt(workflow: CopilotWorkflow): string {
  const stepLabels = workflow.steps
    .map((step) => getCopilotActionById(step.actionId)?.name)
    .filter(Boolean);
  const stepsPhrase =
    stepLabels.length > 0
      ? ` Work through these steps in order: ${stepLabels.join("; ")}.`
      : "";
  return `${workflow.description}${stepsPhrase}`.trim();
}

function isoNow(): string {
  return new Date().toISOString();
}

/** Default workflows when nothing is stored yet */
export function createDefaultCopilotWorkflows(): CopilotWorkflow[] {
  const now = isoNow();
  return [
    {
      id: "wf-afternoon-bookkeeping",
      name: "Afternoon bookkeeping",
      description: "Match bank transactions, review expenses, and chase overdue invoices.",
      icon: "clipboard-list",
      steps: [
        { id: "wf-ab-1", actionId: "reconcile-unmatched" },
        { id: "wf-ab-2", actionId: "reconcile-expenses" },
        { id: "wf-ab-3", actionId: "chase-overdue" },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "wf-month-end-review",
      name: "Month end review",
      description: "Reconcile all accounts and generate financial reports for the month.",
      icon: "calendar-stats",
      steps: [
        { id: "wf-me-1", actionId: "reconcile-month-end" },
        { id: "wf-me-2", actionId: "report-pl" },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "wf-weekly-credit-control",
      name: "Weekly credit control",
      description: "Review and chase all overdue and upcoming invoice payments.",
      icon: "mail",
      steps: [
        { id: "wf-wc-1", actionId: "chase-overdue" },
        { id: "wf-wc-2", actionId: "chase-before-due" },
        { id: "wf-wc-3", actionId: "chase-statement" },
        { id: "wf-wc-4", actionId: "report-aged-debt" },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}
