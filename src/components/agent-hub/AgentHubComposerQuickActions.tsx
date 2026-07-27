import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../product-shell/ShellIcon";
import {
  AGENT_HUB_COMPOSER_QUICK_ACTIONS_V3,
  type AgentHubComposerQuickAction,
} from "../../data/agentHubComposerQuickActions";

const QUICK_ACTION_ICON_SIZE = 16;

type AgentHubComposerQuickActionsProps = {
  actions?: AgentHubComposerQuickAction[];
  activeActionId?: string | null;
  onActionClick: (action: AgentHubComposerQuickAction) => void;
};

/** v3 — subtle intent chips under the Copilot ask box (GitHub-style quick actions). */
export function AgentHubComposerQuickActions({
  actions = AGENT_HUB_COMPOSER_QUICK_ACTIONS_V3,
  activeActionId,
  onActionClick,
}: AgentHubComposerQuickActionsProps) {
  return (
    <div className="agent-hub-composer-quick-actions" role="group" aria-label="Quick Copilot actions">
      {actions.map((action) => {
        const isActive = activeActionId === action.id;

        return (
          <ButtonNext
            key={action.id}
            className="agent-hub-composer-quick-actions__button"
            variant="default"
            variantType="subtle"
            size="small"
            aria-pressed={isActive}
            onClick={() => onActionClick(action)}
          >
            <span className="agent-hub-composer-quick-actions__label">
              <ShellIcon icon={action.icon} size={QUICK_ACTION_ICON_SIZE} />
              {action.label}
            </span>
          </ButtonNext>
        );
      })}
    </div>
  );
}
