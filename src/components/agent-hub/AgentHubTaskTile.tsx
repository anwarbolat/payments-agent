import { useContext } from "react";
import Typography from "carbon-react/lib/components/typography";
import { ChevronRight } from "lucide-react";
import { SidebarContext } from "../../context/SidebarContext";
import type { AgentHubTask } from "../../data/agentHubData";
import { buildSeededChatForWorkflow } from "../copilot-sidebar/workflows";
import ShellIcon from "../product-shell/ShellIcon";

type AgentHubTaskTileProps = {
  task: AgentHubTask;
  onStartTask?: (task: AgentHubTask) => void;
};

export function AgentHubTaskTile({ task, onStartTask }: AgentHubTaskTileProps) {
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);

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

  const taskDetails = (
    <>
      <div className="agent-hub-task-tile__main">
        <span className="agent-hub-task-tile__title">{task.title}</span>
        <Typography
          className="agent-hub-task-tile__timestamp"
          variant="small"
          as="p"
          mb={0}
        >
          {task.timestamp}
        </Typography>
      </div>
      <span className="agent-hub-task-tile__end" aria-hidden>
        <span className="agent-hub-task-tile__action-label">{actionLabel}</span>
        <ShellIcon icon={ChevronRight} size={16} />
      </span>
    </>
  );

  return (
    <article className={`agent-hub-task-tile agent-hub-task-tile--${task.status}`}>
      <button
        type="button"
        className="agent-hub-task-tile__body agent-hub-task-tile__body--interactive"
        onClick={handleTaskClick}
        aria-label={`${actionLabel}: ${task.title}`}
      >
        {taskDetails}
      </button>
    </article>
  );
}
