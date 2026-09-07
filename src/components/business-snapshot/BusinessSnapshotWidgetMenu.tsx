import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import { IconDotsVertical } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useAgentHubComposerContext } from "../agent-hub/agentHubComposerContext";

type BusinessSnapshotWidgetMenuProps = {
  title: string;
  menuActionLabel: string;
  menuActionHref: string;
};

export default function BusinessSnapshotWidgetMenu({
  title,
  menuActionLabel,
  menuActionHref,
}: BusinessSnapshotWidgetMenuProps) {
  const navigate = useNavigate();
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const composerContext = useAgentHubComposerContext();

  const handleAddToCopilot = () => {
    composerContext?.addContextPill({
      id: `business-snapshot-${title}`,
      label: title,
      subtitle: "Business snapshot",
    });
  };

  return (
    <div className="business-snapshot-panel__widget-menu">
      <ActionPopover
        aria-label={`More actions for ${title}`}
        rightAlignMenu
        placement="bottom"
        onOpen={() => setIsMenuOpen(true)}
        onClose={() => setIsMenuOpen(false)}
        renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
          const {
            "aria-expanded": ariaExpanded,
            "aria-haspopup": ariaHasPopup,
            ...restAria
          } = ariaAttributes;

          return (
            <button
              ref={menuTriggerRef}
              type="button"
              className={`business-snapshot-panel__widget-menu-button${
                isMenuOpen ? " business-snapshot-panel__widget-menu-button--open" : ""
              }`}
              tabIndex={tabIndex}
              data-element={dataElement}
              aria-haspopup={ariaHasPopup as "true"}
              aria-expanded={ariaExpanded === "true"}
              {...restAria}
            >
              <ShellIcon icon={IconDotsVertical} size={20} />
            </button>
          );
        }}
      >
        {composerContext ? (
          <ActionPopoverItem onClick={handleAddToCopilot}>Add to Copilot</ActionPopoverItem>
        ) : null}
        <ActionPopoverItem onClick={() => navigate(menuActionHref)}>
          {menuActionLabel}
        </ActionPopoverItem>
        <ActionPopoverItem onClick={() => undefined}>Customise widget</ActionPopoverItem>
        <ActionPopoverItem onClick={() => undefined}>Remove from snapshot</ActionPopoverItem>
      </ActionPopover>
    </div>
  );
}
