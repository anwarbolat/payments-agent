import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import {
  IconCircleCheckFilled,
  IconCircleDotted,
  IconLock,
} from "@tabler/icons-react";
import type { BusinessFeedOverviewTask } from "../../data/businessFeedOverviewTasks";
import ShellIcon from "../product-shell/ShellIcon";
import BusinessFeedTaskMenu from "./BusinessFeedTaskMenu";
import "./business-feed-task-list.css";

type WorkQueueExpandedTaskCardProps = {
  task: BusinessFeedOverviewTask;
  onOpen: (task: BusinessFeedOverviewTask) => void;
  onDismiss: (taskId: string) => void;
};

type WorkQueueStepProps = {
  title: string;
  description: string;
  state: "complete" | "current" | "locked";
  pills?: readonly string[];
};

function WorkQueueStep({ title, description, state, pills = [] }: WorkQueueStepProps) {
  const icon =
    state === "complete" ? IconCircleCheckFilled : state === "locked" ? IconLock : IconCircleDotted;

  return (
    <li className={`work-queue-step work-queue-step--${state}`}>
      <ShellIcon icon={icon} size={18} className="work-queue-step__icon" />
      <div className="work-queue-step__content">
        <Typography className="work-queue-step__title" variant="strong" as="p" mb={0}>
          {title}
        </Typography>
        {pills.length > 0 ? (
          <div className="work-queue-step__pills">
            {pills.map((label) => (
              <Pill
                key={label}
                data-role="agent-hub-priority-pill"
                pillRole="status"
                size="S"
                colorVariant="neutral"
              >
                {label}
              </Pill>
            ))}
          </div>
        ) : null}
        <Typography className="work-queue-step__description" variant="small" as="p" mb={0}>
          {description}
        </Typography>
      </div>
    </li>
  );
}

export default function WorkQueueExpandedTaskCard({
  task,
  onOpen,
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
              const colorVariant =
                label === "Overdue" ? "negative" : label === "Due soon" ? "warning" : "neutral";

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
          {task.summaryBeforeEmphasis}
          <strong>{task.summaryEmphasis}</strong>
          {task.summaryAfterEmphasis}
        </Typography>
      </header>

      <div className="work-queue-expanded-task__body">
        <ol className="work-queue-steps">
          <WorkQueueStep
            title="Review Transactions with Copilot"
            description="You asked Copilot to review your transactions"
            state="complete"
          />
          <WorkQueueStep
            title="Reviewing transactions"
            description="Copilot prepared 3 transactions for review"
            state="complete"
          />
          <WorkQueueStep
            title="Review transaction suggestions"
            description="3 transactions need your attention"
            state="current"
            pills={["Review", "You"]}
          />
          <WorkQueueStep
            title="Start VAT Return"
            description="All transactions must be reviewed and correct before starting your VAT Return."
            state="locked"
          />
        </ol>
        <div className="work-queue-card-actions work-queue-expanded-task__actions">
          <ButtonNext variantType="secondary" size="medium" onClick={() => onOpen(task)}>
            Review 3 transactions
          </ButtonNext>
          <BusinessFeedTaskMenu
            taskId={task.id}
            title={task.title}
            onDismiss={() => onDismiss(task.id)}
          />
        </div>
      </div>
    </section>
  );
}
