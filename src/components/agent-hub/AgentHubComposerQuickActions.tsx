import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../product-shell/ShellIcon";
import {
  AGENT_HUB_COMPOSER_QUICK_ACTIONS_V3,
  type AgentHubComposerQuickAction,
} from "../../data/agentHubComposerQuickActions";

const QUICK_ACTION_ICON_SIZE = 16;

type AgentHubComposerQuickActionsProps = {
  actions?: AgentHubComposerQuickAction[];
  /** Rendered before category chips (e.g. Business feed v2 “My workflows”). */
  prependActions?: AgentHubComposerQuickAction[];
  activeActionId?: string | null;
  onActionClick: (action: AgentHubComposerQuickAction) => void;
};

/** v3 — subtle Carbon buttons under the Copilot ask box. */
function renderQuickActionButton(
  action: AgentHubComposerQuickAction,
  activeActionId: string | null | undefined,
  onActionClick: (action: AgentHubComposerQuickAction) => void,
) {
  const isActive = activeActionId === action.id;

  return (
    <ButtonNext
      key={action.id}
      className="agent-hub-composer-quick-actions__button"
      variant="default"
      variantType="subtle"
      size="small"
      aria-pressed={action.opensSkillPicker ? isActive : undefined}
      onClick={() => onActionClick(action)}
    >
      <span className="agent-hub-composer-quick-actions__label">
        <ShellIcon icon={action.icon} size={QUICK_ACTION_ICON_SIZE} />
        {action.label}
      </span>
    </ButtonNext>
  );
}

export function AgentHubComposerQuickActions({
  actions = AGENT_HUB_COMPOSER_QUICK_ACTIONS_V3,
  prependActions,
  activeActionId,
  onActionClick,
}: AgentHubComposerQuickActionsProps) {
  return (
    <div className="agent-hub-composer-quick-actions" role="group" aria-label="Quick Copilot actions">
      {prependActions?.map((action) => renderQuickActionButton(action, activeActionId, onActionClick))}
      {actions.map((action) => {
        return renderQuickActionButton(action, activeActionId, onActionClick);
      })}
    </div>
  );
}
