import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import type { BusinessFeedOverviewTask } from "../../data/businessFeedOverviewTasks";
import BusinessFeedTaskMenu from "./BusinessFeedTaskMenu";
import WorkQueueTransactionSteps from "./WorkQueueTransactionSteps";

type WorkQueueExpandedTaskCardProps = {
  task: BusinessFeedOverviewTask;
  onOpen: (task: BusinessFeedOverviewTask) => void;
  onDetails: (task: BusinessFeedOverviewTask) => void;
  onDismiss: (taskId: string) => void;
};

export default function WorkQueueExpandedTaskCard({
  task,
  onOpen,
  onDetails,
  onDismiss,
}: WorkQueueExpandedTaskCardProps) {
  return (
    <section className="work-queue-expanded-task" aria-labelledby={`${task.id}-title`}>
      <header className="work-queue-expanded-task__header">
        <div className="work-queue-title-row">
          <Typography id={`${task.id}-title`} variant="h3" as="h3" mb={0}>
            {task.title}
          </Typography>
          {[task.statusLabel, task.secondaryStatusLabel]
            .filter((label): label is string => Boolean(label))
            .map((label) => {
              const isDueSoon = label === "Due soon";

              return (
                <Pill
                  key={label}
                  data-role="agent-hub-priority-pill"
                  data-visual-tone={isDueSoon ? "warning" : "neutral"}
                  pillRole="status"
                  size="S"
                  colorVariant={isDueSoon ? "warning" : "neutral"}
                >
                  {label}
                </Pill>
              );
            })}
        </div>
        <Typography className="work-queue-supporting-copy" variant="small" as="p" mb={0}>
          {task.summaryBeforeEmphasis}
          <strong>{task.summaryEmphasis}</strong>
          {task.summaryAfterEmphasis}
        </Typography>
      </header>

      <div className="work-queue-expanded-task__body">
        <WorkQueueTransactionSteps />
        <div className="work-queue-card-actions work-queue-expanded-task__actions">
          <ButtonNext variantType="secondary" size="medium" onClick={() => onOpen(task)}>
            Review 3 transactions
          </ButtonNext>
          <BusinessFeedTaskMenu
            taskId={task.id}
            title={task.title}
            onViewTask={() => onDetails(task)}
            onMarkDone={() => onDismiss(task.id)}
            onDelete={() => onDismiss(task.id)}
          />
        </div>
      </div>
    </section>
  );
}
