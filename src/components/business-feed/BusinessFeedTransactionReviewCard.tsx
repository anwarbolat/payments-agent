import { useEffect, useId, useState, type ReactNode } from "react";
import { IconCircle, IconCircleCheckFilled, IconCircleDotted } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import type { AgentHubPriorityPod } from "../../data/agentHubPriorityPodData";
import ShellIcon from "../product-shell/ShellIcon";
import "./business-feed-vat-task-card.css";

type TransactionReviewStage = "decision" | "processing" | "suggestions-ready" | "complete";

type BusinessFeedTransactionReviewCardProps = {
  pod: AgentHubPriorityPod;
  onOpenTransactions: () => void;
};

type TransactionReviewStepProps = {
  title: string;
  description: string;
  status: "decision" | "processing" | "complete" | "pending";
  pills: ReactNode;
};

// PROTOTYPE: keeps Copilot's processing state visible without requiring a backend.
const COPILOT_REVIEW_DELAY_MS = 1800;
const TRANSACTION_REVIEW_DATE = "27 September";

function StepPill({ children, positive = false }: { children: string; positive?: boolean }) {
  return (
    <Pill
      data-role="agent-hub-priority-pill"
      data-completed={positive ? "true" : undefined}
      pillRole="status"
      size="S"
      colorVariant={positive ? "positive" : "neutral"}
    >
      {children}
    </Pill>
  );
}

function TransactionReviewStep({
  title,
  description,
  status,
  pills,
}: TransactionReviewStepProps) {
  return (
    <li
      className={[
        "business-feed-vat-task-card__step",
        `business-feed-vat-task-card__step--${status}`,
      ].join(" ")}
    >
      <span className="business-feed-vat-task-card__step-icon" aria-hidden>
        {status === "processing" ? (
          <LoaderSpinner
            spinnerLabel="Reviewing transactions"
            size="extra-small"
            showSpinnerLabel={false}
          />
        ) : (
          <ShellIcon
            icon={
              status === "complete"
                ? IconCircleCheckFilled
                : status === "decision"
                  ? IconCircle
                  : IconCircleDotted
            }
            size={18}
          />
        )}
      </span>
      <span className="business-feed-vat-task-card__step-content">
        <Typography
          className="business-feed-vat-task-card__step-title"
          variant="strong"
          as="span"
          mb={0}
        >
          {title}
        </Typography>
        <span className="business-feed-transaction-review-card__pills">{pills}</span>
        <Typography
          className="business-feed-vat-task-card__step-description"
          variant="small"
          as="span"
          mb={0}
        >
          {description}
        </Typography>
      </span>
      <span className="agent-hub-priority-pod__sr-only">
        {status === "complete"
          ? "Completed"
          : status === "processing"
            ? "In progress"
            : status === "decision"
              ? "Decision needed"
              : "To do"}
      </span>
    </li>
  );
}

/** Two-step Copilot transaction-review journey used only by the first Home tile. */
export default function BusinessFeedTransactionReviewCard({
  pod,
  onOpenTransactions,
}: BusinessFeedTransactionReviewCardProps) {
  const titleId = useId();
  const [stage, setStage] = useState<TransactionReviewStage>("decision");

  useEffect(() => {
    if (stage !== "processing") return undefined;

    const timeoutId = window.setTimeout(
      () => setStage("suggestions-ready"),
      COPILOT_REVIEW_DELAY_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, [stage]);

  const firstStepComplete = stage === "suggestions-ready" || stage === "complete";
  const [subtitleBeforeDate, subtitleAfterDate] = pod.subtitle.split(TRANSACTION_REVIEW_DATE);

  return (
    <section
      className="agent-hub-priority-pod business-feed-vat-task-card business-feed-transaction-review-card"
      aria-labelledby={titleId}
      role="listitem"
    >
      <header className="agent-hub-priority-pod__heading business-feed-vat-task-card__header">
        <div className="agent-hub-priority-pod__title-row">
          <Typography
            id={titleId}
            className="agent-hub-priority-pod__title"
            variant="h3"
            as="h3"
            mb={0}
          >
            {pod.title}
          </Typography>
          <Pill
            data-role="agent-hub-priority-pill"
            pillRole="status"
            size="S"
            colorVariant="neutral"
          >
            {pod.titleStatusPill ?? "Needs review"}
          </Pill>
        </div>
        <Typography className="agent-hub-priority-pod__subtitle" variant="small" as="p" mb={0}>
          {subtitleBeforeDate}
          <span className="business-feed-transaction-review-card__date">
            {TRANSACTION_REVIEW_DATE}
          </span>
          {subtitleAfterDate}
        </Typography>
      </header>

      <ol
        className="business-feed-vat-task-card__steps"
        aria-label="Transaction review steps"
        aria-live="polite"
      >
        <TransactionReviewStep
          title="Reviewing transactions"
          description={
            firstStepComplete
              ? "You asked Copilot to review your transactions"
              : "Would you like Copilot to review your transactions?"
          }
          status={
            stage === "decision" ? "decision" : stage === "processing" ? "processing" : "complete"
          }
          pills={
            firstStepComplete ? (
              <StepPill positive>Copilot</StepPill>
            ) : (
              <>
                <StepPill>You</StepPill>
                {stage === "decision" ? <StepPill>Decision needed</StepPill> : null}
              </>
            )
          }
        />

        {firstStepComplete ? (
          <TransactionReviewStep
            title="Review transaction suggestions"
            description={
              stage === "complete"
                ? "You reviewed 3 transaction suggestions"
                : "3 Transactions need your attention"
            }
            status={stage === "complete" ? "complete" : "pending"}
            pills={
              <>
                <StepPill positive={stage === "complete"}>You</StepPill>
                {stage === "suggestions-ready" ? <StepPill>Needs review</StepPill> : null}
              </>
            }
          />
        ) : null}
      </ol>

      {stage === "decision" ? (
        <div className="business-feed-vat-task-card__choice-actions">
          <ButtonNext variantType="secondary" size="medium" onClick={() => setStage("processing")}>
            Yes, review transactions
          </ButtonNext>
          <ButtonNext variantType="subtle" size="medium" onClick={onOpenTransactions}>
            Not now
          </ButtonNext>
        </div>
      ) : null}

      {stage === "suggestions-ready" ? (
        <div className="business-feed-vat-task-card__single-action">
          <ButtonNext variantType="secondary" size="medium" onClick={() => setStage("complete")}>
            Review 3 transactions
          </ButtonNext>
        </div>
      ) : null}

      {stage === "complete" ? (
        <div className="business-feed-vat-task-card__single-action">
          <ButtonNext variantType="primary" size="medium" onClick={onOpenTransactions}>
            View reconciliation
          </ButtonNext>
        </div>
      ) : null}
    </section>
  );
}
