import { useRef, useState } from "react";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
  ActionPopoverMenu,
} from "carbon-react/lib/components/action-popover";
import { IconDotsVertical } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useAgentHubComposerContext } from "../agent-hub/agentHubComposerContext";

type BusinessFeedTaskMenuProps = {
  taskId: string;
  title: string;
  onViewTask: () => void;
  onMarkDone: () => void;
  onDelete: () => void;
};

/** Shared overflow menu for Home and full Work queue tasks. */
export default function BusinessFeedTaskMenu({
  taskId,
  title,
  onViewTask,
  onMarkDone,
  onDelete,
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
      submenuPosition="right"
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
      <ActionPopoverItem onClick={onViewTask}>View task</ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem onClick={() => undefined}>Postpone due date</ActionPopoverItem>
      <ActionPopoverItem onClick={() => undefined}>Change status</ActionPopoverItem>
      <ActionPopoverDivider />
      <ActionPopoverItem onClick={() => undefined}>Edit assigned users</ActionPopoverItem>
      <ActionPopoverItem onClick={() => undefined}>Edit task details</ActionPopoverItem>
      <ActionPopoverItem onClick={() => undefined}>Set as high priority</ActionPopoverItem>
      <ActionPopoverItem
        submenu={
          <ActionPopoverMenu>
            <ActionPopoverItem onClick={() => undefined}>Later today</ActionPopoverItem>
            <ActionPopoverItem onClick={() => undefined}>Tomorrow</ActionPopoverItem>
            <ActionPopoverItem onClick={() => undefined}>Next week</ActionPopoverItem>
            <ActionPopoverItem onClick={() => undefined}>Choose a date</ActionPopoverItem>
          </ActionPopoverMenu>
        }
      >
        Snooze
      </ActionPopoverItem>
      <ActionPopoverItem onClick={onMarkDone}>Mark as done</ActionPopoverItem>
      {composerContext ? (
        <ActionPopoverItem onClick={addToCopilot}>Add to Copilot</ActionPopoverItem>
      ) : null}
      <ActionPopoverItem onClick={onDelete}>Delete</ActionPopoverItem>
    </ActionPopover>
  );
}
