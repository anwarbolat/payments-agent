import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import { Link } from "react-router-dom";
import { AGENT_HUB_TASK_SECTIONS, type AgentHubTask } from "../../data/agentHubData";
import { PRODUCT_SHELL_BUSINESS_FEED, PRODUCT_SHELL_ORG } from "../../data/productShellNav";
import { AgentHubComposer } from "./AgentHubComposer";
import { AgentHubSettingsPanel } from "./AgentHubSettingsPanel";
import { AgentHubTaskTile } from "./AgentHubTaskTile";
import "./agent-hub.css";

type AgentHubContentProps = {
  onSendPrompt: (prompt: string) => void;
  onStartTask: (task: AgentHubTask) => void;
  title?: string;
  description?: string;
  businessName?: string;
  className?: string;
};

export function AgentHubContent({
  onSendPrompt,
  onStartTask,
  title = PRODUCT_SHELL_BUSINESS_FEED.label,
  description = PRODUCT_SHELL_BUSINESS_FEED.pageDescription,
  businessName = PRODUCT_SHELL_ORG.name,
  className = "agent-hub-page",
}: AgentHubContentProps) {
  return (
    <Box className={className}>
      <Box className="agent-hub-page__hero">
        <Box className="agent-hub-page__intro">
          <div className="agent-hub-page__title-block">
            <Typography
              variant="small"
              as="p"
              className="agent-hub-page__business-name"
              mb={0}
            >
              {businessName}
            </Typography>
            <Typography variant="h1" as="h1">
              {title}
            </Typography>
          </div>
          <Typography variant="p" as="p">
            {description}
          </Typography>
        </Box>
      </Box>

      <div className="agent-hub-workspace">
        <AgentHubSettingsPanel />
        <div className="agent-hub-work-column">
          <AgentHubComposer onSend={onSendPrompt} />
          <div className="agent-hub-tasks">
            {AGENT_HUB_TASK_SECTIONS.map((section) => (
              <section
                key={section.id}
                className={`agent-hub-task-section agent-hub-task-section--${section.id}`}
                aria-labelledby={`agent-hub-section-${section.id}`}
              >
                <header className="agent-hub-task-section__header">
                  <div className="agent-hub-task-section__heading">
                    <div className="agent-hub-task-section__title-line">
                      <Typography
                        id={`agent-hub-section-${section.id}`}
                        className="agent-hub-task-section__title"
                        variant="strong"
                        as="h2"
                        mb={0}
                      >
                        {section.title}
                      </Typography>
                      <span
                        className="agent-hub-task-section__count"
                        aria-label={`${section.tasks.length} ${
                          section.tasks.length === 1 ? "task" : "tasks"
                        }`}
                      >
                      {section.tasks.length} {section.tasks.length === 1 ? "task" : "tasks"}
                      </span>
                    </div>
                    <Typography
                      className="agent-hub-task-section__description"
                      variant="small"
                      as="p"
                      mb={0}
                    >
                      {section.description}
                    </Typography>
                  </div>
                </header>
                <div className="agent-hub-task-section__list">
                  {section.tasks.map((task) => (
                    <AgentHubTaskTile key={task.id} task={task} onStartTask={onStartTask} />
                  ))}
                </div>
                {section.viewAllLabel ? (
                  <div className="agent-hub-task-section__footer">
                    <Link
                      to={section.viewAllPath ?? "#"}
                      className="agent-hub-task-section__view-all"
                    >
                      {section.viewAllLabel}
                    </Link>
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        </div>
      </div>
    </Box>
  );
}
