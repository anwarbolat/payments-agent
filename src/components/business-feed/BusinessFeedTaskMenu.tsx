import { useRef, useState } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import { IconDotsVertical } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useAgentHubComposerContext } from "../agent-hub/agentHubComposerContext";

type BusinessFeedTaskMenuProps = {
  taskId: string;
  title: string;
  onDetails?: () => void;
  onDismiss: () => void;
};

/** Shared overflow menu for Home and full Work queue tasks. */
export default function BusinessFeedTaskMenu({
  taskId,
  title,
  onDetails,
  onDismiss,
}: BusinessFeedTaskMenuProps) {
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const composerContext = useAgentHubComposerContext();

  const addToCopilot = () => {
    composerContext?.addContextPill({
      id: `business-feed-${taskId}`,
      label: title,
      subtitle: "Business feed task",
    });
  };

  return (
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
            className={`business-feed-task-list__menu-button${
              isMenuOpen ? " business-feed-task-list__menu-button--open" : ""
            }`}
            tabIndex={tabIndex}
            data-element={dataElement}
            aria-label={`More actions for ${title}`}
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
        <ActionPopoverItem onClick={addToCopilot}>Add to Copilot</ActionPopoverItem>
      ) : null}
      {onDetails ? (
        <ActionPopoverItem onClick={onDetails}>View details</ActionPopoverItem>
      ) : null}
      <ActionPopoverItem onClick={onDismiss}>Dismiss</ActionPopoverItem>
    </ActionPopover>
  );
}
