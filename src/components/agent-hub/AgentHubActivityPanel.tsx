import Typography from "carbon-react/lib/components/typography";
import { Link } from "react-router-dom";
import { IconArrowRight } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import type { AgentHubTask, AgentHubTaskActor } from "../../data/agentHubData";
import "./agent-hub.css";

const DEFAULT_MAX_ITEMS = 4;

const DEFAULT_ACTIVITY_ACTOR: AgentHubTaskActor = {
  type: "copilot",
  label: "Copilot",
};

type AgentHubActivityPanelProps = {
  /** Completed history items, newest first (see filterAgentHubSectionsForFeedTab "activity") */
  tasks: AgentHubTask[];
  maxItems?: number;
  /** Opens the task's seeded Copilot chat + canvas (same as feed task tiles) */
  onStartTask?: (task: AgentHubTask) => void;
  /** PROTOTYPE: no full activity page yet — defaults to a placeholder link */
  viewAllPath?: string;
  viewAllLabel?: string;
};

/**
 * v3 — quiet "what Sage did recently" timeline beside the For you feed.
 * Maps to the Activity tab history from v2, condensed into a side panel.
 */
export function AgentHubActivityPanel({
  tasks,
  maxItems = DEFAULT_MAX_ITEMS,
  onStartTask,
  viewAllPath = PRODUCT_SHELL_ROUTES.activity,
  viewAllLabel = "View activity",
}: AgentHubActivityPanelProps) {
  const visibleTasks = tasks.slice(0, maxItems);

  return (
    <section
      className="agent-hub-activity-panel"
      aria-labelledby="agent-hub-activity-panel-title"
    >
      <Typography
        id="agent-hub-activity-panel-title"
        className="agent-hub-activity-panel__heading"
        variant="strong"
        as="h2"
        mb={0}
      >
        Recent activity
      </Typography>

      <div className="agent-hub-activity-panel__timeline">
        {visibleTasks.length === 0 ? (
          <Typography variant="small" as="p" mb={0} color="blackOpacity65">
            Completed work will show up here.
          </Typography>
        ) : (
          <ol className="agent-hub-activity-panel__list">
            {visibleTasks.map((task) => {
              const actor = task.actionedBy ?? DEFAULT_ACTIVITY_ACTOR;

              return (
                <li key={task.id} className="agent-hub-activity-panel__item">
                  <button
                    type="button"
                    className="agent-hub-activity-panel__item-button"
                    onClick={() => onStartTask?.(task)}
                    aria-label={`View conversation: ${task.title}. Actioned by ${actor.label}. Last message: ${task.lastMessage}`}
                  >
                    <span className="agent-hub-activity-panel__metadata">
                      <span className="agent-hub-activity-panel__actor-label">
                        {actor.label}
                      </span>
                      <Typography
                        className="agent-hub-activity-panel__time"
                        variant="small"
                        as="span"
                        mb={0}
                      >
                        {task.timestamp}
                      </Typography>
                    </span>
                    <Typography
                      className="agent-hub-activity-panel__title"
                      variant="p"
                      as="span"
                      mb={0}
                    >
                      {task.title}
                    </Typography>
                    {task.activityLinks?.length ? (
                      <span className="agent-hub-activity-panel__preview agent-hub-activity-panel__preview--links">
                        {task.activityLinks.map((link) => (
                          <span key={link} className="agent-hub-activity-panel__preview-link">
                            {link}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="agent-hub-activity-panel__preview">
                        {task.lastMessage}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        <Link to={viewAllPath} className="agent-hub-activity-panel__view-all">
          {viewAllLabel}
          <ShellIcon icon={IconArrowRight} size={16} />
        </Link>
      </div>
    </section>
  );
}
