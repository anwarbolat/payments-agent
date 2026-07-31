import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconHierarchy2 } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";

const EMPTY_ICON_SIZE = 20;

type AgentHubComposerMySkillsEmptyProps = {
  onCreateSkill: () => void;
};

/** Business feed v2 — empty saved-workflows panel under “My workflows”. */
export function AgentHubComposerMySkillsEmpty({ onCreateSkill }: AgentHubComposerMySkillsEmptyProps) {
  return (
    <div className="agent-hub-composer-skills-panel" role="status">
      <div className="agent-hub-composer-my-skills-empty">
        <span className="agent-hub-composer-my-skills-empty__icon" aria-hidden="true">
          <ShellIcon icon={IconHierarchy2} size={EMPTY_ICON_SIZE} />
        </span>
        <p className="agent-hub-composer-my-skills-empty__lead">No workflows yet.</p>
        <p className="agent-hub-composer-my-skills-empty__hint">
          Create a reusable workflow for tasks you run often.
        </p>
        <ButtonNext variant="default" variantType="subtle" size="small" onClick={onCreateSkill}>
          Create a workflow
        </ButtonNext>
      </div>
    </div>
  );
}
