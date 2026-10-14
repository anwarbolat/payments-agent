import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import type { BusinessFeedOverviewTask } from "../../data/businessFeedOverviewTasks";
import BusinessFeedTaskMenu from "./BusinessFeedTaskMenu";
import WorkQueueTransactionSteps from "./WorkQueueTransactionSteps";
import "./business-feed-task-list.css";

type BusinessFeedTaskListProps = {
  tasks: readonly BusinessFeedOverviewTask[];
  onDetails: (task: BusinessFeedOverviewTask) => void;
  onPrimaryAction: (task: BusinessFeedOverviewTask) => void;
  onDismiss: (task: BusinessFeedOverviewTask) => void;
  variant?: "surface" | "embedded";
  showDetailsAction?: boolean;
};

type BusinessFeedTaskRowProps = Omit<BusinessFeedTaskListProps, "tasks"> & {
  task: BusinessFeedOverviewTask;
};

function BusinessFeedTaskRow({
  task,
  onDetails,
  onPrimaryAction,
  onDismiss,
  showDetailsAction = true,
}: BusinessFeedTaskRowProps) {
  const statusLabels = [task.statusLabel, task.secondaryStatusLabel].filter(
    (label): label is string => Boolean(label),
  );

  return (
    <li
      className={`business-feed-task-list__row${
        task.completedWork || task.showTransactionReviewSteps
          ? " business-feed-task-list__row--with-completed-work"
          : ""
      }`}
    >
      <div className="business-feed-task-list__content">
        <div className="business-feed-task-list__title-row">
          <Typography
            className="business-feed-task-list__title"
            variant="h3"
            as="h3"
            mb={0}
          >
            {task.title}
          </Typography>
          {statusLabels.map((label) => {
            const colorVariant =
              label === "Overdue" ? "negative" : label === "Due soon" ? "warning" : "neutral";
            const isFilled =
              label === "Overdue" || task.filledStatusLabels?.includes(label) === true;
            const visualTone = isFilled ? `${colorVariant}-fill` : colorVariant;

            return (
              <Pill
                key={label}
                data-role="agent-hub-priority-pill"
                data-visual-tone={visualTone}
                pillRole="status"
                size="S"
                colorVariant={colorVariant}
                fill={isFilled}
              >
                {label}
              </Pill>
            );
          })}
        </div>
        <Typography
          className="business-feed-task-list__summary"
          variant="small"
          as="p"
          mb={0}
        >
          {task.summaryBeforeEmphasis}
          <strong>{task.summaryEmphasis}</strong>
          {task.summaryAfterEmphasis}
        </Typography>
        {task.showTransactionReviewSteps ? <WorkQueueTransactionSteps /> : null}
        {task.completedWork ? (
          <div className="business-feed-task-list__completed-work">
            <Typography variant="strong" as="h4" mb={0}>
              What Sage has done
            </Typography>
            <ul>
              {task.completedWork.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="business-feed-task-list__actions">
        {showDetailsAction && task.detailsPath && !task.hideDetailsAction ? (
          <ButtonNext
            variantType="subtle"
            size="medium"
            onClick={() => onDetails(task)}
          >
            Details
          </ButtonNext>
        ) : null}
        <ButtonNext
          variantType={
            task.primaryActionVariant ?? (task.completedWork ? "primary" : "secondary")
          }
          size="medium"
          onClick={() => onPrimaryAction(task)}
        >
          {task.primaryActionLabel}
        </ButtonNext>
        <BusinessFeedTaskMenu
          taskId={task.id}
          title={task.title}
          onViewTask={() =>
            task.detailsPath ? onDetails(task) : onPrimaryAction(task)
          }
          onMarkDone={() => onDismiss(task)}
          onDelete={() => onDismiss(task)}
        />
      </div>
    </li>
  );
}

export default function BusinessFeedTaskList({
  tasks,
  onDetails,
  onPrimaryAction,
  onDismiss,
  variant = "surface",
  showDetailsAction = true,
}: BusinessFeedTaskListProps) {
  return (
    <ul
      className={`business-feed-task-list business-feed-task-list--${variant}`}
    >
      {tasks.map((task) => (
        <BusinessFeedTaskRow
          key={task.id}
          task={task}
          onDetails={onDetails}
          onPrimaryAction={onPrimaryAction}
          onDismiss={onDismiss}
          showDetailsAction={showDetailsAction}
        />
      ))}
    </ul>
  );
}
