import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import { AgentHubComposer } from "../components/agent-hub/AgentHubComposer";
import { AgentHubTaskTile } from "../components/agent-hub/AgentHubTaskTile";
import { AGENT_HUB_TASK_SECTIONS } from "../data/agentHubData";
import "../components/agent-hub/agent-hub.css";

export default function DesignPlaygroundPage() {
  return (
    <Box className="agent-hub-page">
      <Box className="agent-hub-page__hero">
        <Box className="agent-hub-page__intro">
          <Typography variant="h1" as="h1">
            Hello, welcome to the Sage Copilot Agent Hub
          </Typography>
          <Typography variant="p" as="p">
            Track what your agents are working on, review tasks that need attention, and ask Copilot to
            get work done.
          </Typography>
        </Box>

        <AgentHubComposer />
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
                <AgentHubTaskTile key={task.id} task={task} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </Box>
  );
}
