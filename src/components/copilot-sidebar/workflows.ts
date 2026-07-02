// MOCK DATA — replace with real API / orchestration responses

import type { ActiveWorkflowState, CopilotMessage, CopilotWorkflowDefinition, CopilotWorkflowId } from "./types";

/** Primary demo workflows — shown as welcome suggestion buttons */
export const FEATURED_WORKFLOW_PROMPTS = [
  "Show outstanding invoices from last month",
  "Create an invoice to Canny Cakes",
] as const;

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
        id: "start",
        opensCanvas: false,
        buildAssistantMessage: () => ({
          content:
            "I can help you create an invoice for Canny Cakes. We'll add the line items and details in the next steps.",
          cardTitle: "Create invoice — Canny Cakes",
          cardTimestamp: "Today, 4:52 p.m.",
          workflowId: "create-invoice-canny-cakes",
          workflowStepId: "start",
        }),
      },
      // PROTOTYPE: additional steps will be added in follow-up prompts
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
