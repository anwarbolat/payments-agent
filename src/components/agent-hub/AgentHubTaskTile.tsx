import { useContext, useState } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Icon from "carbon-react/lib/components/icon";
import Typography from "carbon-react/lib/components/typography";
import { Archive, Flag, FlagOff, Pencil, Trash2, type LucideIcon } from "lucide-react";
import { SidebarContext } from "../../context/SidebarContext";
import {
  getAgentHubTaskDateLabel,
  type AgentHubTask,
} from "../../data/agentHubData";
import ShellIcon from "../product-shell/ShellIcon";
import { buildSeededChatForWorkflow } from "../copilot-sidebar/workflows";

type AgentHubTaskTileProps = {
  task: AgentHubTask;
  onStartTask?: (task: AgentHubTask) => void;
  onToggleFlag?: (taskId: string) => void;
};

/**
 * Carbon types ActionPopoverItem children as `string`. We still render Lucide
 * icons (same set as the product shell) via a cast — runtime accepts React nodes.
 */
function menuItemLabel(icon: LucideIcon, label: string) {
  return (
    <span className="agent-hub-task-tile__menu-item">
      <ShellIcon icon={icon} size={16} />
      {label}
    </span>
  ) as unknown as string;
}

export function AgentHubTaskTile({
  task,
  onStartTask,
  onToggleFlag,
}: AgentHubTaskTileProps) {
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isFlagged = Boolean(task.flagged);
  // Flagged section always shows a date; Today (unflagged) keeps clock time
  const timestampLabel = isFlagged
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
        isFlagged ? "agent-hub-task-tile--flagged" : "",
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
              {task.lastMessage}
            </Typography>
          </span>
        </button>

        <span className="agent-hub-task-tile__end">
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
                onClick={() => onToggleFlag?.(task.id)}
              >
                {menuItemLabel(
                  isFlagged ? FlagOff : Flag,
                  isFlagged ? "Remove flag" : "Flag",
                )}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(Pencil, "Rename")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(Archive, "Archive")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {menuItemLabel(Trash2, "Delete")}
              </ActionPopoverItem>
            </ActionPopover>
          </span>
        </span>
      </div>
    </article>
  );
}
