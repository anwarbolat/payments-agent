import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import type { WorkQueuePriorityTask } from "../../data/businessFeedWorkQueueData";
import BusinessFeedTaskMenu from "./BusinessFeedTaskMenu";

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
          {task.summary}
        </Typography>
        <div className="work-queue-priority-task__completed-work">
          <Typography variant="strong" as="h4" mb={0}>
            What Sage has done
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
