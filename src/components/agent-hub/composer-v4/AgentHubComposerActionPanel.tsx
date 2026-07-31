import { useMemo, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconPin, IconPinnedOff } from "@tabler/icons-react";
import ShellIcon from "../../product-shell/ShellIcon";
import {
  getCopilotActionsForCategory,
  type ActionCategory,
  type CopilotAction,
} from "../../../data/copilotActionCatalog";
import { buildActionPanelSections } from "../../../utils/copilotActionPanelSections";

type AgentHubComposerActionPanelProps = {
  category: ActionCategory;
  pinnedActionIds: ReadonlySet<string>;
  recentActionIds: readonly string[];
  actionsById: ReadonlyMap<string, CopilotAction>;
  onSelectAction: (action: CopilotAction) => void;
  onTogglePin: (actionId: string) => void;
};

export function AgentHubComposerActionPanel({
  category,
  pinnedActionIds,
  recentActionIds,
  actionsById,
  onSelectAction,
  onTogglePin,
}: AgentHubComposerActionPanelProps) {
  const [focusedActionId, setFocusedActionId] = useState<string | null>(null);

  const sections = useMemo(
    () =>
      buildActionPanelSections({
        categoryActions: getCopilotActionsForCategory(category),
        pinnedActionIds,
        recentActionIds,
        actionsById,
      }),
    [actionsById, category, pinnedActionIds, recentActionIds],
  );

  return (
    <div
      className="agent-hub-composer-v4-panel agent-hub-composer-v4-action-panel"
      role="region"
      aria-label={`${category} actions`}
    >
      {sections.map((section) => (
        <div key={section.id} className="agent-hub-composer-v4-action-panel__section">
          <Typography
            variant="strong"
            as="p"
            mb={1}
            className="agent-hub-composer-v4-action-panel__section-title"
          >
            {section.title}
          </Typography>
          <ul className="agent-hub-composer-v4-action-panel__list" role="list">
            {section.actions.map((action) => {
              const isPinned = pinnedActionIds.has(action.id);
              const isFocused = focusedActionId === action.id;

              return (
                <li key={action.id} className="agent-hub-composer-v4-action-panel__item">
                  <div
                    className={`agent-hub-composer-v4-action-panel__row${
                      isFocused ? " agent-hub-composer-v4-action-panel__row--focused" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="agent-hub-composer-v4-action-panel__select"
                      onClick={() => onSelectAction(action)}
                      onFocus={() => setFocusedActionId(action.id)}
                      onBlur={() => setFocusedActionId((current) => (current === action.id ? null : current))}
                    >
                      <span className="agent-hub-composer-v4-action-panel__name">{action.name}</span>
                      <span className="agent-hub-composer-v4-action-panel__description">
                        {action.description}
                      </span>
                    </button>
                    <ButtonNext
                      className="agent-hub-composer-v4-action-panel__pin"
                      variantType="tertiary"
                      size="small"
                      aria-label={isPinned ? `Unpin ${action.name}` : `Pin ${action.name}`}
                      aria-pressed={isPinned}
                      onClick={(event) => {
                        event.stopPropagation();
                        onTogglePin(action.id);
                      }}
                    >
                      <ShellIcon icon={isPinned ? IconPin : IconPinnedOff} size={16} />
                    </ButtonNext>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
