import { useContext, useState } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Icon from "carbon-react/lib/components/icon";
import Typography from "carbon-react/lib/components/typography";
import { Archive, Pencil, Trash2 } from "lucide-react";
import { SidebarContext } from "../../context/SidebarContext";
import type { AgentHubTask } from "../../data/agentHubData";
import ShellIcon from "../product-shell/ShellIcon";
import { buildSeededChatForWorkflow } from "../copilot-sidebar/workflows";

type AgentHubTaskTileProps = {
  task: AgentHubTask;
  onStartTask?: (task: AgentHubTask) => void;
};

export function AgentHubTaskTile({ task, onStartTask }: AgentHubTaskTileProps) {
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  const actionLabel =
    task.status === "attention"
      ? "Review"
      : task.status === "in-process"
        ? "View progress"
        : "View details";

  return (
    <article
      className={[
        "agent-hub-task-tile",
        `agent-hub-task-tile--${task.status}`,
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
          <span className="agent-hub-task-tile__title">{task.title}</span>
          <Typography
            className="agent-hub-task-tile__preview"
            variant="small"
            as="p"
            mb={0}
          >
            {task.lastMessage}
          </Typography>
        </button>

        <span className="agent-hub-task-tile__end">
          <Typography
            className="agent-hub-task-tile__timestamp"
            variant="small"
            as="span"
            mb={0}
          >
            {task.timestamp}
          </Typography>

          {/* Stacked over the date on hover — icon only, no sibling actions */}
          <span className="agent-hub-task-tile__menu">
            <ActionPopover
              aria-label={`More actions for ${task.title}`}
              rightAlignMenu
              onOpen={() => setIsMenuOpen(true)}
              onClose={() => setIsMenuOpen(false)}
              renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => (
                <button
                  type="button"
                  className="agent-hub-task-tile__menu-button"
                  tabIndex={tabIndex}
                  data-element={dataElement}
                  {...ariaAttributes}
                >
                  <Icon type="ellipsis_horizontal" />
                </button>
              )}
            >
              <ActionPopoverItem onClick={() => undefined}>
                <span className="agent-hub-task-tile__menu-item">
                  <ShellIcon icon={Pencil} size={16} />
                  Rename
                </span>
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                <span className="agent-hub-task-tile__menu-item">
                  <ShellIcon icon={Archive} size={16} />
                  Archive
                </span>
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                <span className="agent-hub-task-tile__menu-item">
                  <ShellIcon icon={Trash2} size={16} />
                  Delete
                </span>
              </ActionPopoverItem>
            </ActionPopover>
          </span>
        </span>
      </div>
    </article>
  );
}
