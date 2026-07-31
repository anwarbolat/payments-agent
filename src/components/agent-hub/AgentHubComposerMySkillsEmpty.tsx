import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconPin } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";

const EMPTY_ICON_SIZE = 20;

type AgentHubComposerMySkillsEmptyProps = {
  onCreateSkill: () => void;
};

/** Business feed v2 — empty pinned-skills panel under “My skills”. */
export function AgentHubComposerMySkillsEmpty({ onCreateSkill }: AgentHubComposerMySkillsEmptyProps) {
  return (
    <div className="agent-hub-composer-skills-panel" role="status">
      <div className="agent-hub-composer-my-skills-empty">
        <span className="agent-hub-composer-my-skills-empty__icon" aria-hidden="true">
          <ShellIcon icon={IconPin} size={EMPTY_ICON_SIZE} />
        </span>
        <p className="agent-hub-composer-my-skills-empty__lead">Pinned skills will appear here.</p>
        <p className="agent-hub-composer-my-skills-empty__hint">
          Save a prompt you use often so you can run it in one tap.
        </p>
        <ButtonNext variant="default" variantType="subtle" size="small" onClick={onCreateSkill}>
          Create a skill
        </ButtonNext>
      </div>
    </div>
  );
}
