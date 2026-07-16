import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import { AGENT_HUB_TASK_SECTIONS, type AgentHubTask } from "../../data/agentHubData";
import { AgentHubComposer } from "./AgentHubComposer";
import { AgentHubTaskTile } from "./AgentHubTaskTile";
import "./agent-hub.css";

type AgentHubContentProps = {
  onSendPrompt: (prompt: string) => void;
  onStartTask: (task: AgentHubTask) => void;
  title?: string;
  description?: string;
  className?: string;
};

export function AgentHubContent({
  onSendPrompt,
  onStartTask,
  title = "Hello, welcome to the Sage Copilot Agent Hub",
  description = "Track what your agents are working on, review tasks that need attention, and ask Copilot to get work done.",
  className = "agent-hub-page",
}: AgentHubContentProps) {
  return (
    <Box className={className}>
      <Box className="agent-hub-page__hero">
        <Box className="agent-hub-page__intro">
          <Typography variant="h1" as="h1">
            {title}
          </Typography>
          <Typography variant="p" as="p">
            {description}
          </Typography>
        </Box>

        <AgentHubComposer onSend={onSendPrompt} />
      </Box>

      <div className="agent-hub-tasks">
        {AGENT_HUB_TASK_SECTIONS.map((section) => (
          <section
            key={section.id}
            className="agent-hub-task-section"
            aria-labelledby={`agent-hub-section-${section.id}`}
          >
            <Typography
              id={`agent-hub-section-${section.id}`}
              className="agent-hub-task-section__title"
              variant="strong"
              as="h2"
              mb={0}
            >
              {section.title}
            </Typography>
            <div className="agent-hub-task-section__list">
              {section.tasks.map((task) => (
                <AgentHubTaskTile key={task.id} task={task} onStartTask={onStartTask} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </Box>
  );
}
