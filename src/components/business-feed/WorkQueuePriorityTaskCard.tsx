import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import { BUSINESS_FEED_COPILOT_COMPLETED_WORK_HEADING } from "../../data/businessFeedOverviewTasks";
import type { WorkQueuePriorityTask } from "../../data/businessFeedWorkQueueData";
import BusinessFeedTaskMenu from "./BusinessFeedTaskMenu";
import "./business-feed-task-list.css";

type WorkQueuePriorityTaskCardProps = {
  task: WorkQueuePriorityTask;
  onOpen: (task: WorkQueuePriorityTask) => void;
  onDismiss: (taskId: string) => void;
};

export default function WorkQueuePriorityTaskCard({
  task,
  onOpen,
  onDismiss,
}: WorkQueuePriorityTaskCardProps) {
  return (
    <section className="work-queue-priority-task" aria-labelledby={`${task.id}-title`}>
      <div className="work-queue-priority-task__content">
        <div className="work-queue-title-row">
          <Typography id={`${task.id}-title`} variant="h3" as="h3" mb={0}>
            {task.title}
          </Typography>
          {task.statusLabels.map((label) => {
            const colorVariant = label === "Overdue" ? "negative" : "neutral";

            return (
              <Pill
                key={label}
                data-role="agent-hub-priority-pill"
                data-visual-tone={colorVariant}
                pillRole="status"
                size="S"
                colorVariant={colorVariant}
              >
                {label}
              </Pill>
            );
          })}
        </div>
        <Typography className="work-queue-supporting-copy" variant="small" as="p" mb={0}>
          {task.summary}
        </Typography>
        <div className="work-queue-priority-task__completed-work">
          <Typography
            className="business-feed-task-list__completed-work-heading"
            variant="strong"
            as="h4"
            mb={0}
          >
            {BUSINESS_FEED_COPILOT_COMPLETED_WORK_HEADING}
          </Typography>
          <ul>
            {task.completedWork.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="work-queue-card-actions">
        <ButtonNext variantType="primary" size="medium" onClick={() => onOpen(task)}>
          {task.primaryActionLabel}
        </ButtonNext>
        <BusinessFeedTaskMenu
          taskId={task.id}
          title={task.title}
          onDismiss={() => onDismiss(task.id)}
        />
      </div>
    </section>
  );
}
