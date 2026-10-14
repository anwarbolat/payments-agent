import Typography from "carbon-react/lib/components/typography";
import { IconCircleCheckFilled, IconCircleDotted } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import "./work-queue-transaction-steps.css";

type WorkQueueStepProps = {
  title?: string;
  description?: string;
  state: "complete" | "current" | "locked";
};

function WorkQueueStep({ title, description, state }: WorkQueueStepProps) {
  const icon = state === "complete" ? IconCircleCheckFilled : IconCircleDotted;
  const isDescriptionOnly = !title;

  return (
    <li
      className={`work-queue-step work-queue-step--${state}${
        isDescriptionOnly ? " work-queue-step--description-only" : ""
      }`}
    >
      <ShellIcon icon={icon} size={18} className="work-queue-step__icon" />
      <div className="work-queue-step__content">
        {title ? (
          <Typography className="work-queue-step__title" variant="strong" as="p" mb={0}>
            {title}
          </Typography>
        ) : null}
        {description ? (
          <Typography className="work-queue-step__description" variant="small" as="p" mb={0}>
            {description}
          </Typography>
        ) : null}
      </div>
    </li>
  );
}

/** Transaction-review steps for the MTD for Income Tax task on Home and Business Feed. */
export default function WorkQueueTransactionSteps() {
  return (
    <ol className="work-queue-steps">
      <WorkQueueStep
        description="Copilot reviewed 42 transactions"
        state="complete"
      />
      <WorkQueueStep title="Copilot needs your input on 3 transactions" state="current" />
      <WorkQueueStep
        title="Submit quarterly return"
        description="Review and confirm every transaction before you submit your quarterly return."
        state="locked"
      />
    </ol>
  );
}
