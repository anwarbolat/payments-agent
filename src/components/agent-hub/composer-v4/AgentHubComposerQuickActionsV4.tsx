import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  IconCash,
  IconFilePlus,
  IconMailForward,
  IconPlus,
  IconReportAnalytics,
  IconScale,
} from "@tabler/icons-react";
import ShellIcon from "../../product-shell/ShellIcon";
import {
  COPILOT_ACTION_CATEGORIES,
  type ActionCategory,
} from "../../../data/copilotActionCatalog";

const QUICK_ACTION_ICON_SIZE = 16;

export type ComposerQuickPanelId = ActionCategory | "workflow";

type AgentHubComposerQuickActionsV4Props = {
  activePanelId: ComposerQuickPanelId | null;
  onPanelToggle: (panelId: ComposerQuickPanelId) => void;
};

const CATEGORY_ICONS = {
  create: IconFilePlus,
  report: IconReportAnalytics,
  chase: IconMailForward,
  reconcile: IconScale,
  pay: IconCash,
} as const;

/** v4 — product categories plus workflow entry (not user-configurable). */
export function AgentHubComposerQuickActionsV4({
  activePanelId,
  onPanelToggle,
}: AgentHubComposerQuickActionsV4Props) {
  return (
    <div
      className="agent-hub-composer-quick-actions agent-hub-composer-quick-actions--v4"
      role="group"
      aria-label="Copilot action categories"
    >
      {COPILOT_ACTION_CATEGORIES.map((category) => {
        const isActive = activePanelId === category.id;
        const Icon = CATEGORY_ICONS[category.id];

        return (
          <ButtonNext
            key={category.id}
            className="agent-hub-composer-quick-actions__button"
            variant="default"
            variantType="subtle"
            size="small"
            aria-pressed={isActive}
            onClick={() => onPanelToggle(category.id)}
          >
            <span className="agent-hub-composer-quick-actions__label">
              <ShellIcon icon={Icon} size={QUICK_ACTION_ICON_SIZE} />
              {category.label}
            </span>
          </ButtonNext>
        );
      })}
      <ButtonNext
        className="agent-hub-composer-quick-actions__button agent-hub-composer-quick-actions__button--workflow"
        variant="default"
        variantType="subtle"
        size="small"
        aria-pressed={activePanelId === "workflow"}
        onClick={() => onPanelToggle("workflow")}
      >
        <span className="agent-hub-composer-quick-actions__label">
          <ShellIcon icon={IconPlus} size={QUICK_ACTION_ICON_SIZE} />
          Workflow
        </span>
      </ButtonNext>
    </div>
  );
}
