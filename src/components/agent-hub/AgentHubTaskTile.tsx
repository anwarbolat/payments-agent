import { useContext, type MouseEvent } from "react";
import Button from "carbon-react/lib/components/button";
import Link from "carbon-react/lib/components/link";
import Typography from "carbon-react/lib/components/typography";
import { SidebarContext } from "../../context/SidebarContext";
import type { AgentHubTask } from "../../data/agentHubData";
import { buildSeededChatForWorkflow } from "../copilot-sidebar/workflows";

type AgentHubTaskTileProps = {
  task: AgentHubTask;
  onStartTask?: (task: AgentHubTask) => void;
};

export function AgentHubTaskTile({ task, onStartTask }: AgentHubTaskTileProps) {
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);

  const handleTaskClick = (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>
  ) => {
    event.preventDefault();
    if (!task.workflowPrompt && !task.seededWorkflowId) return;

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
      starterQuestion: task.workflowPrompt ?? "",
      ...(seededState
        ? { seededState }
        : { autoSend: true }),
    });
    setSidebarMode("chat");
    setOpen(true);
  };

  return (
    <article className={`agent-hub-task-tile agent-hub-task-tile--${task.status}`}>
      <div className="agent-hub-task-tile__highlight" aria-hidden />
      <div className="agent-hub-task-tile__body">
        <div className="agent-hub-task-tile__main">
          <Link
            className="agent-hub-task-tile__link"
            href="#"
            onClick={handleTaskClick}
          >
            {task.title}
          </Link>
          <Typography
            className="agent-hub-task-tile__timestamp"
            variant="small"
            as="p"
            mb={0}
            color="var(--colorsUtilityYin065)"
          >
            {task.timestamp}
          </Typography>
        </div>
        <div className="agent-hub-task-tile__actions">
          <Button
            buttonType="tertiary"
            size="small"
            iconType="ellipsis_vertical"
            aria-label={`Actions for ${task.title}`}
          />
        </div>
      </div>
    </article>
  );
}
