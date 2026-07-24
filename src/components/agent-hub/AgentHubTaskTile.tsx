import { memo, useContext, useState } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Icon from "carbon-react/lib/components/icon";
import Typography from "carbon-react/lib/components/typography";
import { IconArchive, IconPencil, IconPin, IconPinnedOff, IconTrash, type Icon as TablerIcon } from "@tabler/icons-react";
import { SidebarContext } from "../../context/SidebarContext";
import {
  getAgentHubTaskDateLabel,
  type AgentHubTask,
} from "../../data/agentHubData";
import ShellIcon from "../product-shell/ShellIcon";
import { linkifyMessageContent } from "../copilot-sidebar/linkifyMessageContent";
import { buildSeededChatForWorkflow } from "../copilot-sidebar/workflows";

type AgentHubTaskTileProps = {
  task: AgentHubTask;
  onStartTask?: (task: AgentHubTask) => void;
  onTogglePin?: (taskId: string) => void;
};

/**
 * Carbon types ActionPopoverItem children as `string`. We still render Tabler
 * icons (same set as the product shell) via a cast — runtime accepts React nodes.
 */
function menuItemLabel(icon: TablerIcon, label: string) {
  return (
    <span className="agent-hub-task-tile__menu-item">
      <ShellIcon icon={icon} size={16} />
      {label}
    </span>
  ) as unknown as string;
}

export const AgentHubTaskTile = memo(function AgentHubTaskTile({
  task,
  onStartTask,
  onTogglePin,
}: AgentHubTaskTileProps) {
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isPinned = Boolean(task.pinned);
  // IconPin section always shows a date; Today (unpinned) keeps clock time
  const timestampLabel = isPinned
    ? getAgentHubTaskDateLabel(task)
    : task.timestamp;

  const handleTaskClick = () => {
    if (onStartTask) {
      onStartTask(task);
      return;
    }

    const seededState = task.seededWorkflowId
      ? buildSeededChatForWorkflow(task.seededWorkflowId)
      : null;

    setChatScenario({
      id: `agent-hub-task-${task.id}`,
      title: task.title,
      intro: "",
      starterQuestion: task.workflowPrompt ?? `Show me details for ${task.title}`,
      ...(seededState
        ? { seededState }
        : { autoSend: true }),
    });
    setSidebarMode("chat");
    setOpen(true);
  };

  const actionLabel = task.status === "attention" ? "Review" : "View details";

  return (
    <article
      className={[
        "agent-hub-task-tile",
        `agent-hub-task-tile--${task.status}`,
        isPinned ? "agent-hub-task-tile--pinned" : "",
        isMenuOpen ? "agent-hub-task-tile--menu-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/*
        Body is a layout shell (not a button) so the ActionPopover trigger can sit
        beside the main click target without nesting interactive elements.
      */}
      <div className="agent-hub-task-tile__body agent-hub-task-tile__body--interactive">
        <button
          type="button"
          className="agent-hub-task-tile__main agent-hub-task-tile__main--interactive"
          onClick={handleTaskClick}
          aria-label={`${actionLabel}: ${task.title}`}
        >
          {/* Fixed-width leading slot so title/preview align with or without a dot */}
          <span className="agent-hub-task-tile__leading" aria-hidden="true">
            {task.status === "attention" ? (
              <span className="agent-hub-task-tile__notification-dot" />
            ) : null}
          </span>
          <span className="agent-hub-task-tile__copy">
            <span className="agent-hub-task-tile__title">{task.title}</span>
            <Typography
              className="agent-hub-task-tile__preview"
              variant="small"
              as="p"
              mb={0}
            >
              {linkifyMessageContent(task.lastMessage)}
            </Typography>
          </span>
        </button>

        <span className="agent-hub-task-tile__end">
          {task.mentionIndicator ? (
            <span
              className={[
                "agent-hub-task-tile__mention",
                task.mentionIndicator === "read"
                  ? "agent-hub-task-tile__mention--read"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-hidden
            >
              @
            </span>
          ) : null}
          <span className="agent-hub-task-tile__stamp">
            <Typography
              className="agent-hub-task-tile__timestamp"
              variant="small"
              as="span"
              mb={0}
            >
              {timestampLabel}
            </Typography>

            {/* Stacked over the date on hover — icon only, no sibling actions */}
            <span className="agent-hub-task-tile__menu">
            <ActionPopover
              aria-label={`More actions for ${task.title}`}
              rightAlignMenu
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
                    type="button"
                    className="agent-hub-task-tile__menu-button"
                    tabIndex={tabIndex}
                    data-element={dataElement}
                    aria-haspopup={ariaHasPopup as "true"}
                    aria-expanded={ariaExpanded === "true"}
                    {...restAria}
                  >
                    <Icon type="ellipsis_horizontal" />
                  </button>
                );
              }}
            >
              <ActionPopoverItem
                onClick={() => onTogglePin?.(task.id)}
              >
                {menuItemLabel(
                  isPinned ? IconPinnedOff : IconPin,
                  isPinned ? "Unpin" : "Pin",
                )}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconPencil, "Rename")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconArchive, "Archive")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(IconTrash, "Delete")}
              </ActionPopoverItem>
            </ActionPopover>
          </span>
          </span>
        </span>
      </div>
    </article>
  );
});
