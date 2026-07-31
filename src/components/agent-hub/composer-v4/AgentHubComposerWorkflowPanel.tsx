import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import { IconDotsVertical, IconPlayerPlay } from "@tabler/icons-react";
import ShellIcon from "../../product-shell/ShellIcon";
import type { CopilotWorkflow } from "../../../data/copilotActionCatalog";

type AgentHubComposerWorkflowPanelProps = {
  workflows: CopilotWorkflow[];
  onRunWorkflow: (workflow: CopilotWorkflow) => void;
  onNewWorkflow: () => void;
  onEditWorkflow: (workflow: CopilotWorkflow) => void;
  onDuplicateWorkflow: (workflowId: string) => void;
  onDeleteWorkflow: (workflowId: string) => void;
};

export function AgentHubComposerWorkflowPanel({
  workflows,
  onRunWorkflow,
  onNewWorkflow,
  onEditWorkflow,
  onDuplicateWorkflow,
  onDeleteWorkflow,
}: AgentHubComposerWorkflowPanelProps) {
  return (
    <div
      className="agent-hub-composer-v4-panel agent-hub-composer-v4-workflow-panel"
      role="region"
      aria-label="My workflows"
    >
      <header className="agent-hub-composer-v4-workflow-panel__header">
        <Typography variant="strong" as="h3" mb={0}>
          My workflows
        </Typography>
        <ButtonNext variantType="primary" size="small" onClick={onNewWorkflow}>
          + New workflow
        </ButtonNext>
      </header>
      <ul className="agent-hub-composer-v4-workflow-panel__list" role="list">
        {workflows.map((workflow) => {
          const stepCount = workflow.steps.length;
          const stepLabel = `${stepCount} step${stepCount === 1 ? "" : "s"}`;

          return (
            <li key={workflow.id} className="agent-hub-composer-v4-workflow-panel__item">
              <div className="agent-hub-composer-v4-workflow-panel__row">
                <button
                  type="button"
                  className="agent-hub-composer-v4-workflow-panel__select"
                  onClick={() => onRunWorkflow(workflow)}
                >
                  <span className="agent-hub-composer-v4-workflow-panel__name">{workflow.name}</span>
                  <span className="agent-hub-composer-v4-workflow-panel__description">
                    {workflow.description}
                  </span>
                  <span className="agent-hub-composer-v4-workflow-panel__meta">{stepLabel}</span>
                </button>
                <div className="agent-hub-composer-v4-workflow-panel__actions">
                  <ButtonNext
                    variantType="tertiary"
                    size="small"
                    aria-label={`Add ${workflow.name} to composer`}
                    onClick={() => onRunWorkflow(workflow)}
                  >
                    <ShellIcon icon={IconPlayerPlay} size={16} />
                    Run
                  </ButtonNext>
                  <ActionPopover
                    aria-label={`More actions for ${workflow.name}`}
                    rightAlignMenu
                    renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
                      const {
                        "aria-expanded": ariaExpanded,
                        "aria-haspopup": ariaHasPopup,
                        ...restAria
                      } = ariaAttributes;

                      return (
                        <button
                          type="button"
                          className="agent-hub-composer-v4-workflow-panel__menu-button"
                          tabIndex={tabIndex}
                          data-element={dataElement}
                          aria-haspopup={ariaHasPopup as "true"}
                          aria-expanded={ariaExpanded === "true"}
                          {...restAria}
                        >
                          <ShellIcon icon={IconDotsVertical} size={16} />
                        </button>
                      );
                    }}
                  >
                    <ActionPopoverItem onClick={() => onEditWorkflow(workflow)}>
                      Edit
                    </ActionPopoverItem>
                    <ActionPopoverItem onClick={() => onDuplicateWorkflow(workflow.id)}>
                      Duplicate
                    </ActionPopoverItem>
                    <ActionPopoverItem onClick={() => onDeleteWorkflow(workflow.id)}>
                      Delete
                    </ActionPopoverItem>
                  </ActionPopover>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
