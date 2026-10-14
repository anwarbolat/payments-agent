import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import type { WorkQueuePriorityTask } from "../../data/businessFeedWorkQueueData";
import type { BusinessFeedOverviewTask } from "../../data/businessFeedOverviewTasks";
import BusinessFeedTaskMenu from "./BusinessFeedTaskMenu";
import WorkQueueTransactionSteps from "./WorkQueueTransactionSteps";

type WorkQueuePriorityTaskCardProps = {
  task: WorkQueuePriorityTask;
  onOpen: (task: BusinessFeedOverviewTask) => void;
  onDetails: (task: BusinessFeedOverviewTask) => void;
  onDismiss: (taskId: string) => void;
};

export default function WorkQueuePriorityTaskCard({
  task,
  onOpen,
  onDetails,
  onDismiss,
}: WorkQueuePriorityTaskCardProps) {
  const contentTask = task.task;

  return (
    <section className="work-queue-priority-task" aria-labelledby={`${task.id}-title`}>
      <div className="work-queue-priority-task__content">
        <div className="work-queue-title-row">
          <Typography id={`${task.id}-title`} variant="h3" as="h3" mb={0}>
            {contentTask.title}
          </Typography>
          {task.statusLabels.map((label) => {
            const isOverdue = label === "Overdue";

            return (
              <Pill
                key={label}
                data-role="agent-hub-priority-pill"
                data-visual-tone={isOverdue ? "negative-fill" : "neutral"}
                pillRole="status"
                size="S"
                colorVariant={isOverdue ? "negative" : "neutral"}
                fill={isOverdue}
              >
                {label}
              </Pill>
            );
          })}
        </div>
        <Typography className="work-queue-supporting-copy" variant="small" as="p" mb={0}>
          {contentTask.summaryBeforeEmphasis}
          <strong>{contentTask.summaryEmphasis}</strong>
          {contentTask.summaryAfterEmphasis}
        </Typography>
        <WorkQueueTransactionSteps />
      </div>
      <div className="work-queue-card-actions">
        <ButtonNext variantType="primary" size="medium" onClick={() => onOpen(contentTask)}>
          {contentTask.primaryActionLabel}
        </ButtonNext>
        <BusinessFeedTaskMenu
          taskId={task.id}
          title={contentTask.title}
          onViewTask={() => onDetails(contentTask)}
          onMarkDone={() => onDismiss(task.id)}
          onDelete={() => onDismiss(task.id)}
        />
      </div>
    </section>
  );
}
