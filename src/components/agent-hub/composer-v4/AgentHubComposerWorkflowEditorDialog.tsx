import { useMemo, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Dialog from "carbon-react/lib/components/dialog";
import Textbox from "carbon-react/lib/components/textbox";
import Textarea from "carbon-react/lib/components/textarea";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowDown, IconArrowUp, IconTrash, IconPlus } from "@tabler/icons-react";
import ShellIcon from "../../product-shell/ShellIcon";
import {
  COPILOT_ACTION_CATALOG,
  COPILOT_WORKFLOW_ICON_OPTIONS,
} from "../../../data/copilotActionCatalog";
import { reorderWorkflowSteps } from "../../../utils/reorderWorkflowSteps";
import type { WorkflowEditorDraft } from "../../../utils/copilotWorkflowEditor";

type AgentHubComposerWorkflowEditorDialogProps = {
  draft: WorkflowEditorDraft;
  onChange: (draft: WorkflowEditorDraft) => void;
  onCancel: () => void;
  onSave: () => void;
};

function createStepId(): string {
  return `step-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function AgentHubComposerWorkflowEditorDialog({
  draft,
  onChange,
  onCancel,
  onSave,
}: AgentHubComposerWorkflowEditorDialogProps) {
  const [nameError, setNameError] = useState<string | null>(null);
  const actionOptions = useMemo(
    () =>
      COPILOT_ACTION_CATALOG.map((action) => ({
        value: action.id,
        label: action.name,
      })),
    [],
  );

  const validateAndSave = () => {
    if (!draft.name.trim()) {
      setNameError("Enter a workflow name.");
      return;
    }
    if (!draft.description.trim()) {
      setNameError("Enter a short description.");
      return;
    }
    if (draft.steps.length === 0) {
      setNameError("Add at least one step.");
      return;
    }
    setNameError(null);
    onSave();
  };

  const updateStep = (stepId: string, actionId: string) => {
    onChange({
      ...draft,
      steps: draft.steps.map((step) => (step.id === stepId ? { ...step, actionId } : step)),
    });
  };

  const removeStep = (stepId: string) => {
    onChange({
      ...draft,
      steps: draft.steps.filter((step) => step.id !== stepId),
    });
  };

  const addStep = () => {
    onChange({
      ...draft,
      steps: [
        ...draft.steps,
        { id: createStepId(), actionId: COPILOT_ACTION_CATALOG[0]?.id ?? "create-invoice" },
      ],
    });
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    onChange({ ...draft, steps: reorderWorkflowSteps(draft.steps, index, direction) });
  };

  return (
    <Dialog
      open
      size="medium"
      title={draft.id ? "Edit workflow" : "New workflow"}
      subtitle="Add steps from the Copilot action catalogue."
      onCancel={onCancel}
      footer={
        <div className="agent-hub-composer-v4-workflow-editor__footer">
          <ButtonNext variantType="tertiary" size="medium" onClick={onCancel}>
            Cancel
          </ButtonNext>
          <ButtonNext variantType="primary" size="medium" onClick={validateAndSave}>
            Save workflow
          </ButtonNext>
        </div>
      }
    >
      <div className="agent-hub-composer-v4-workflow-editor">
        <Textbox
          label="Workflow name"
          value={draft.name}
          onChange={(event) => {
            setNameError(null);
            onChange({ ...draft, name: event.target.value });
          }}
          required
        />
        <Textarea
          label="Description"
          value={draft.description}
          onChange={(event) => {
            setNameError(null);
            onChange({ ...draft, description: event.target.value });
          }}
          rows={2}
          required
        />
        <fieldset className="agent-hub-composer-v4-workflow-editor__icons">
          <legend>
            <Typography variant="strong" as="span">
              Icon
            </Typography>
          </legend>
          <div className="agent-hub-composer-v4-workflow-editor__icon-options" role="radiogroup">
            {COPILOT_WORKFLOW_ICON_OPTIONS.map((option) => (
              <label key={option.id} className="agent-hub-composer-v4-workflow-editor__icon-option">
                <input
                  type="radio"
                  name="workflow-icon"
                  value={option.id}
                  checked={draft.icon === option.id}
                  onChange={() => onChange({ ...draft, icon: option.id })}
                />
                <ShellIcon icon={option.icon} size={18} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="agent-hub-composer-v4-workflow-editor__steps">
          <Typography variant="strong" as="p" mb={1}>
            Steps
          </Typography>
          <ol className="agent-hub-composer-v4-workflow-editor__step-list">
            {draft.steps.map((step, index) => (
              <li key={step.id} className="agent-hub-composer-v4-workflow-editor__step">
                <label className="agent-hub-composer-v4-workflow-editor__step-label">
                  <span className="agent-hub-composer-v4-workflow-editor__step-index">
                    {index + 1}
                  </span>
                  <select
                    className="agent-hub-composer-v4-workflow-editor__step-select"
                    value={step.actionId}
                    aria-label={`Step ${index + 1} action`}
                    onChange={(event) => updateStep(step.id, event.target.value)}
                  >
                    {actionOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="agent-hub-composer-v4-workflow-editor__step-controls">
                  <ButtonNext
                    variantType="tertiary"
                    size="small"
                    aria-label={`Move step ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => moveStep(index, -1)}
                  >
                    <ShellIcon icon={IconArrowUp} size={16} />
                  </ButtonNext>
                  <ButtonNext
                    variantType="tertiary"
                    size="small"
                    aria-label={`Move step ${index + 1} down`}
                    disabled={index === draft.steps.length - 1}
                    onClick={() => moveStep(index, 1)}
                  >
                    <ShellIcon icon={IconArrowDown} size={16} />
                  </ButtonNext>
                  <ButtonNext
                    variantType="tertiary"
                    size="small"
                    aria-label={`Remove step ${index + 1}`}
                    disabled={draft.steps.length <= 1}
                    onClick={() => removeStep(step.id)}
                  >
                    <ShellIcon icon={IconTrash} size={16} />
                  </ButtonNext>
                </div>
              </li>
            ))}
          </ol>
          <ButtonNext variantType="tertiary" size="small" onClick={addStep}>
            <ShellIcon icon={IconPlus} size={16} />
            Add step
          </ButtonNext>
        </div>
        {nameError ? (
          <Typography variant="small" as="p" color="errorRed" mb={0} mt={2}>
            {nameError}
          </Typography>
        ) : null}
      </div>
    </Dialog>
  );
}
