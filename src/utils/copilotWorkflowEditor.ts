import {
  COPILOT_ACTION_CATALOG,
  type CopilotWorkflow,
  type CopilotWorkflowIconId,
  type WorkflowStep,
} from "../data/copilotActionCatalog";

export type WorkflowEditorDraft = {
  id: string | null;
  name: string;
  description: string;
  icon: CopilotWorkflowIconId;
  steps: WorkflowStep[];
};

function createStepId(): string {
  return `step-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyWorkflowDraft(): WorkflowEditorDraft {
  return {
    id: null,
    name: "",
    description: "",
    icon: "clipboard-list",
    steps: [{ id: createStepId(), actionId: COPILOT_ACTION_CATALOG[0]?.id ?? "create-invoice" }],
  };
}

export function workflowDraftToWorkflow(draft: WorkflowEditorDraft): CopilotWorkflow | null {
  const trimmedName = draft.name.trim();
  const trimmedDescription = draft.description.trim();
  if (!trimmedName || !trimmedDescription || draft.steps.length === 0) {
    return null;
  }

  const now = new Date().toISOString();
  return {
    id: draft.id ?? `wf-${Date.now().toString(36)}`,
    name: trimmedName,
    description: trimmedDescription,
    icon: draft.icon,
    steps: draft.steps.filter((step) => step.actionId),
    createdAt: now,
    updatedAt: now,
  };
}
