import Typography from "carbon-react/lib/components/typography";
import { FlatTableCell, FlatTableRow } from "carbon-react/lib/components/flat-table";
import type { AgentHubTask } from "../../data/agentHubData";
import { getActivityActorLabel } from "../../utils/activityListFilters";
import { linkifyMessageContent } from "../copilot-sidebar/linkifyMessageContent";

type ActivityTableRowProps = {
  task: AgentHubTask;
  isHighlighted?: boolean;
  onOpen: (task: AgentHubTask) => void;
};

export default function ActivityTableRow({
  task,
  isHighlighted = false,
  onOpen,
}: ActivityTableRowProps) {
  return (
    <FlatTableRow
      className={
        isHighlighted ? "activity-table-row activity-table-row--highlighted" : "activity-table-row"
      }
      data-activity-id={task.id}
    >
      <FlatTableCell align="left" data-role="activity-item-column">
        <button
          type="button"
          className="activity-table-row__button"
          onClick={() => onOpen(task)}
          aria-label={`View activity: ${task.title}`}
        >
          <span className="activity-table-row__main">
            <span className="activity-table-row__leading" aria-hidden="true">
              {isHighlighted ? <span className="activity-table-row__unread-dot" /> : null}
            </span>
            <span className="activity-table-row__copy">
              <span
                className={[
                  "activity-table-row__title",
                  isHighlighted ? "activity-table-row__title--highlighted" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {task.title}
              </span>
              <Typography
                className="activity-table-row__preview"
                variant="small"
                as="span"
                mb={0}
              >
                {linkifyMessageContent(task.lastMessage)}
              </Typography>
            </span>
          </span>
        </button>
      </FlatTableCell>
      <FlatTableCell align="left" data-role="activity-actor-column">
        {getActivityActorLabel(task)}
      </FlatTableCell>
      <FlatTableCell align="right" data-role="activity-time-column">
        <span className="activity-table-row__timestamp">{task.timestamp}</span>
      </FlatTableCell>
    </FlatTableRow>
  );
}
