// MOCK DATA — replace with real API / orchestration responses

import type {
  ActiveWorkflowState,
  CopilotMessage,
  CopilotWorkflowDefinition,
  CopilotWorkflowId,
  InvoiceDocument,
} from "./types";

/** Primary demo workflows — shown as welcome suggestion buttons */
export const FEATURED_WORKFLOW_PROMPTS = [
  "Show outstanding invoices from last month",
  "Create an invoice to Canny Cakes",
] as const;

const CANNY_CAKES_INVOICE: InvoiceDocument = {
  invoiceNumber: "SI-2847",
  issueDate: "02 Jul 2026",
  dueDate: "16 Jul 2026",
  status: "Unpaid",
  sentStatus: "Unsent",
  from: {
    name: "Rose & Rye Bakery Ltd",
    addressLines: ["14 Mill Lane", "Leeds", "LS1 4DY"],
    email: "accounts@roseandrye.co.uk",
  },
  billTo: {
    name: "Canny Cakes Ltd",
    addressLines: ["Unit 3, Harbour Trade Park", "Hull", "HU1 2BN"],
    email: "finance@cannycakes.co.uk",
  },
  deliverTo: {
    name: "Canny Cakes Ltd",
    addressLines: ["Unit 3, Harbour Trade Park", "Hull", "HU1 2BN"],
    email: "finance@cannycakes.co.uk",
  },
  lineItems: [
    {
      description: "Three-tier celebration cake",
      quantity: 1,
      unitPrice: "£320.00",
      amount: "£320.00",
      vatRate: "20%",
      vatAmount: "£64.00",
    },
    {
      description: "Custom fondant decoration",
      quantity: 1,
      unitPrice: "£85.00",
      amount: "£85.00",
      vatRate: "20%",
      vatAmount: "£17.00",
    },
    {
      description: "Display and setup",
      quantity: 1,
      unitPrice: "£25.00",
      amount: "£25.00",
      vatRate: "20%",
      vatAmount: "£5.00",
    },
  ],
  subtotal: "£430.00",
  deliveryFee: "£5.95",
  vatRate: "20%",
  vatAmount: "£87.19",
  total: "£523.14",
  notes: "Payment due within 14 days. Please quote invoice number on transfer.",
};

const OUTSTANDING_INVOICES_LAST_MONTH: Omit<CopilotMessage, "role"> = {
  content:
    "There are 24 invoices from June 2026 that remain outstanding, totalling £18,420.",
  cardTitle: "Unpaid invoices for June 2026",
  cardTimestamp: "Today, 4:49 p.m.",
  canvasTitle: "Unpaid invoices for June 2026",
  invoices: [
    { id: "SI-101", date: "02/06/2026", customer: "Cafe A", total: "£45.00", outstanding: "£45.00", issued: "Yes", status: "Unpaid" },
    { id: "SI-102", date: "03/06/2026", customer: "Cafe B", total: "£78.50", outstanding: "£78.50", issued: "Yes", status: "Unpaid" },
    { id: "SI-103", date: "04/06/2026", customer: "Cafe C", total: "£92.00", outstanding: "£92.00", issued: "Yes", status: "Unpaid" },
    { id: "SI-482", date: "05/06/2026", customer: "Whisk & Whip", total: "£200.50", outstanding: "£200.50", issued: "Yes", status: "Unpaid" },
    { id: "SI-193", date: "08/06/2026", customer: "The Cookie Jar", total: "£175.25", outstanding: "£175.25", issued: "Yes", status: "Unpaid" },
    { id: "SI-521", date: "12/06/2026", customer: "Savory Sweets", total: "£300.00", outstanding: "£300.00", issued: "Yes", status: "Unpaid" },
    { id: "SI-334", date: "15/06/2026", customer: "Culinary Creations", total: "£425.75", outstanding: "£425.75", issued: "Yes", status: "Unpaid" },
  ],
  totalRecords: 24,
};

function normalizeMessage(text: string) {
  return text.trim().toLowerCase();
}

function matchesOutstandingInvoicesLastMonth(text: string) {
  const normalized = normalizeMessage(text);
  if (normalized === normalizeMessage(FEATURED_WORKFLOW_PROMPTS[0])) {
    return true;
  }
  return (
    (normalized.includes("outstanding") || normalized.includes("unpaid")) &&
    (normalized.includes("last month") || normalized.includes("previous month"))
  );
}

function matchesCreateInvoiceCannyCakes(text: string) {
  const normalized = normalizeMessage(text);
  if (normalized === normalizeMessage(FEATURED_WORKFLOW_PROMPTS[1])) {
    return true;
  }
  return (
    normalized.includes("create") &&
    normalized.includes("invoice") &&
    normalized.includes("canny cakes")
  );
}

function matchesEmailInvoiceFollowUp(text: string) {
  return normalizeMessage(text) === normalizeMessage("Email invoice");
}

/** Ordered workflow definitions — add steps to each array as the flows grow */
export const COPILOT_WORKFLOWS: CopilotWorkflowDefinition[] = [
  {
    id: "outstanding-invoices-last-month",
    label: FEATURED_WORKFLOW_PROMPTS[0],
    matchUserMessage: matchesOutstandingInvoicesLastMonth,
    steps: [
      {
        id: "show-invoice-table",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          ...OUTSTANDING_INVOICES_LAST_MONTH,
          workflowId: "outstanding-invoices-last-month",
          workflowStepId: "show-invoice-table",
        }),
      },
    ],
  },
  {
    id: "create-invoice-canny-cakes",
    label: FEATURED_WORKFLOW_PROMPTS[1],
    matchUserMessage: matchesCreateInvoiceCannyCakes,
    steps: [
      {
        id: "show-created-invoice",
        opensCanvas: true,
        buildAssistantMessage: () => ({
          content:
            "I've created sales invoice SI-2847 for Canny Cakes Ltd. The total is £523.14 including VAT.",
          cardTitle: "Invoice SI-2847 created",
          cardTimestamp: "Today, 4:53 p.m.",
          canvasTitle: "Sales invoice SI-2847",
          invoiceDocument: CANNY_CAKES_INVOICE,
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "show-created-invoice",
        }),
      },
      {
        id: "email-invoice",
        matchUserMessage: matchesEmailInvoiceFollowUp,
        buildAssistantMessage: () => ({
          content:
            "I've sent invoice SI-2847 to finance@cannycakes.co.uk. They'll receive it shortly.",
          cardTitle: "Invoice emailed",
          cardTimestamp: "Today, 4:54 p.m.",
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "email-invoice",
        }),
      },
    ],
  },
];

export function findWorkflowForMessage(text: string): CopilotWorkflowDefinition | undefined {
  return COPILOT_WORKFLOWS.find((workflow) => workflow.matchUserMessage(text));
}

export function getWorkflowById(id: CopilotWorkflowId): CopilotWorkflowDefinition | undefined {
  return COPILOT_WORKFLOWS.find((workflow) => workflow.id === id);
}

type WorkflowStepResult = {
  assistantMessage: Omit<CopilotMessage, "role">;
  opensCanvas: boolean;
  nextWorkflowState: ActiveWorkflowState | null;
};

/** Resolve the assistant reply for the current workflow turn */
export function resolveWorkflowStep(
  activeWorkflow: ActiveWorkflowState,
  userText: string
): WorkflowStepResult | null {
  const workflow = getWorkflowById(activeWorkflow.workflowId);
  if (!workflow) {
    return null;
  }

  const nextStepIndex = activeWorkflow.stepIndex + 1;
  const step = workflow.steps[nextStepIndex];
  if (!step) {
    return null;
  }

  if (step.matchUserMessage && !step.matchUserMessage(userText)) {
    return null;
  }

  return {
    assistantMessage: step.buildAssistantMessage(userText),
    opensCanvas: step.opensCanvas ?? false,
    nextWorkflowState: {
      workflowId: workflow.id,
      stepIndex: nextStepIndex,
    },
  };
}

/** Begin a workflow from the user's opening message */
export function startWorkflow(
  workflow: CopilotWorkflowDefinition,
  userText: string
): WorkflowStepResult | null {
  const step = workflow.steps[0];
  if (!step) {
    return null;
  }

  return {
    assistantMessage: step.buildAssistantMessage(userText),
    opensCanvas: step.opensCanvas ?? false,
    nextWorkflowState: {
      workflowId: workflow.id,
      stepIndex: 0,
    },
  };
}

export function workflowHasMoreSteps(
  workflowId: CopilotWorkflowId,
  stepIndex: number
): boolean {
  const workflow = getWorkflowById(workflowId);
  if (!workflow) {
    return false;
  }
  return stepIndex + 1 < workflow.steps.length;
}
