import { useRef, useState, type ReactElement } from "react";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
  ActionPopoverMenu,
} from "carbon-react/lib/components/action-popover";
import { IconDotsVertical } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useAgentHubComposerContext } from "../agent-hub/agentHubComposerContext";

/** Main menu + Snooze flyout — flip upward when the list would run past the viewport. */
const MENU_SPACE_BELOW_PX = 480;

function resolveMenuPlacement(trigger: HTMLElement | null): "top" | "bottom" {
  if (!trigger) return "bottom";
  const spaceBelow = window.innerHeight - trigger.getBoundingClientRect().bottom;
  return spaceBelow < MENU_SPACE_BELOW_PX ? "top" : "bottom";
}

/** Carbon drops inner-text padding only for an only-child; submenu rows need the same reset. */
function snoozeMenuLabel() {
  return (
    <span className="business-feed-task-menu__submenu-label">Snooze</span>
  ) as unknown as string;
}

function createBusinessFeedSnoozeMenuItem(): ReactElement {
  return (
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
      {snoozeMenuLabel()}
    </ActionPopoverItem>
  );
}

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
  const [menuPlacement, setMenuPlacement] = useState<"top" | "bottom">("bottom");
  const composerContext = useAgentHubComposerContext();

  const refreshMenuPlacement = () => {
    setMenuPlacement(resolveMenuPlacement(menuTriggerRef.current));
  };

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
      placement={menuPlacement}
      submenuPosition="left"
      onOpen={() => {
        refreshMenuPlacement();
        setIsMenuOpen(true);
      }}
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
            onPointerEnter={refreshMenuPlacement}
            onFocus={refreshMenuPlacement}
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
      {createBusinessFeedSnoozeMenuItem()}
      <ActionPopoverItem onClick={onMarkDone}>Mark as done</ActionPopoverItem>
      {composerContext ? (
        <ActionPopoverItem onClick={addToCopilot}>Add to Copilot</ActionPopoverItem>
      ) : null}
      <ActionPopoverItem onClick={onDelete}>Delete</ActionPopoverItem>
    </ActionPopover>
  );
}
