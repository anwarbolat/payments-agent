import { useEffect, useId, useState } from "react";
import {
  IconCircleCheckFilled,
  IconCircleDotted,
  IconLock,
} from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import type { AgentHubPriorityPod } from "../../data/agentHubPriorityPodData";
import ShellIcon from "../product-shell/ShellIcon";
import "./business-feed-vat-task-card.css";

type VatTaskStage = "not-started" | "reviewing" | "suggestions-ready" | "ready-to-start";

type BusinessFeedVatTaskCardProps = {
  pod: AgentHubPriorityPod;
  onStartVatReturn: () => void;
};

type VatTaskStepProps = {
  title: string;
  description?: string;
  status: "complete" | "current" | "pending" | "locked";
  pills?: Array<{ label: string; positive?: boolean }>;
  showNeedsReview?: boolean;
};

// PROTOTYPE: this delay makes Copilot's asynchronous review state observable without a backend.
const COPILOT_REVIEW_DELAY_MS = 1800;

function VatTaskStep({
  title,
  description,
  status,
  pills = [],
  showNeedsReview = false,
}: VatTaskStepProps) {
  const isComplete = status === "complete";
  const isCurrent = status === "current";
  const isLocked = status === "locked";

  return (
    <li
      className={[
        "business-feed-vat-task-card__step",
        `business-feed-vat-task-card__step--${status}`,
      ].join(" ")}
    >
      <span className="business-feed-vat-task-card__step-icon" aria-hidden>
        {isCurrent ? (
          <LoaderSpinner
            spinnerLabel="Reviewing transactions"
            size="extra-small"
            showSpinnerLabel={false}
          />
        ) : (
          <ShellIcon
            icon={isLocked ? IconLock : isComplete ? IconCircleCheckFilled : IconCircleDotted}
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
        {pills.length > 0 ? (
          <span className="business-feed-vat-task-card__step-pills">
            {pills.map(({ label, positive }) => (
              <Pill
                key={label}
                data-role="agent-hub-priority-pill"
                data-completed={positive ? "true" : undefined}
                pillRole="status"
                size="S"
                colorVariant={positive ? "positive" : "neutral"}
              >
                {label}
              </Pill>
            ))}
          </span>
        ) : null}
        {description ? (
          <Typography
            className="business-feed-vat-task-card__step-description"
            variant="small"
            as="span"
            mb={0}
          >
            {description}
          </Typography>
        ) : null}
        {showNeedsReview ? (
          <span className="business-feed-vat-task-card__step-pill">
            <Pill
              data-role="business-feed-vat-task-status"
              pillRole="status"
              size="S"
              colorVariant="neutral"
            >
              Review
            </Pill>
          </span>
        ) : null}
      </span>
      <span className="agent-hub-priority-pod__sr-only">
        {isComplete ? "Completed" : isCurrent ? "In progress" : isLocked ? "Locked" : "To do"}
      </span>
    </li>
  );
}

/**
 * Home Business Feed VAT task — shows the Copilot review journey open by default
 * before the existing VAT return route is unlocked.
 */
export default function BusinessFeedVatTaskCard({
  pod,
  onStartVatReturn,
}: BusinessFeedVatTaskCardProps) {
  const titleId = useId();
  const [stage, setStage] = useState<VatTaskStage>("not-started");
  const isEnhancedSecondTile = pod.id === "feed-vat-return-check-2";
  const isMtdThirdTile = pod.id === "feed-vat-return-check-3";
  const usesStepPills = isEnhancedSecondTile || isMtdThirdTile;

  useEffect(() => {
    if (stage !== "reviewing") return undefined;

    const timeoutId = window.setTimeout(
      () => setStage("suggestions-ready"),
      COPILOT_REVIEW_DELAY_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, [stage]);

  const startCopilotReview = () => {
    setStage("reviewing");
  };

  const reviewChoiceActions = (
    <div className="business-feed-vat-task-card__choice-actions">
      <ButtonNext variantType="secondary" size="medium" onClick={startCopilotReview}>
        {usesStepPills ? "Yes, review transactions" : "Yes"}
      </ButtonNext>
      <ButtonNext variantType="subtle" size="medium" onClick={onStartVatReturn}>
        {usesStepPills ? "Not now" : "No"}
      </ButtonNext>
    </div>
  );

  return (
    <section
      className={[
        "agent-hub-priority-pod",
        "business-feed-vat-task-card",
        "business-feed-vat-task-card--expanded",
        isEnhancedSecondTile ? "business-feed-vat-task-card--enhanced" : "",
        isMtdThirdTile ? "business-feed-vat-task-card--mtd" : "",
      ]
        .filter(Boolean)
        .join(" ")}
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
            {pod.titleStatusPill ?? "Review"}
          </Pill>
        </div>
        <Typography className="agent-hub-priority-pod__subtitle" variant="small" as="p" mb={0}>
          {pod.subtitle}
        </Typography>
      </header>

      <ol
        className="business-feed-vat-task-card__steps"
        aria-label="VAT return steps"
        aria-live="polite"
      >
            <VatTaskStep
              title="Review Transactions with Copilot"
              description={
                stage === "not-started"
                  ? isEnhancedSecondTile
                    ? "Would you like Copilot to review your transactions?"
                    : "Your submission is due soon. Would you like Copilot to review your transactions?"
                  : "You asked Copilot to review your transactions"
              }
              status={stage === "not-started" ? "pending" : "complete"}
              pills={
                usesStepPills
                  ? [
                      { label: "You", positive: stage !== "not-started" },
                      ...(stage === "not-started" ? [{ label: "Decision needed" }] : []),
                    ]
                  : undefined
              }
            />
            {stage !== "not-started" ? (
              <VatTaskStep
                title="Reviewing transactions"
                description={
                  stage === "reviewing"
                    ? "Preparing outstanding transactions..."
                    : "Copilot prepared 3 transactions for review"
                }
                status={stage === "reviewing" ? "current" : "complete"}
                pills={
                  usesStepPills
                    ? [
                        { label: "Copilot", positive: stage !== "reviewing" },
                        ...(stage === "reviewing" ? [{ label: "In progress" }] : []),
                      ]
                    : undefined
                }
                showNeedsReview={!usesStepPills && stage === "reviewing"}
              />
            ) : null}
            {stage === "suggestions-ready" || stage === "ready-to-start" ? (
              <VatTaskStep
                title="Review transaction suggestions"
                description={
                  stage === "suggestions-ready"
                    ? "3 Transactions need your attention"
                    : "You review 3 transaction suggestions"
                }
                status={stage === "suggestions-ready" ? "pending" : "complete"}
                pills={
                  usesStepPills
                    ? stage === "suggestions-ready"
                      ? [{ label: "Needs review" }, { label: "You" }]
                      : stage === "ready-to-start"
                        ? [{ label: "You", positive: true }]
                        : undefined
                    : undefined
                }
                showNeedsReview={!usesStepPills && stage === "suggestions-ready"}
              />
            ) : null}
            <VatTaskStep
              title={
                isMtdThirdTile ? "Start MTD Income Tax quarterly update" : "Start VAT Return"
              }
              status={stage === "ready-to-start" ? "pending" : "locked"}
            />
      </ol>

      {stage === "not-started" ? reviewChoiceActions : null}
      {stage === "suggestions-ready" ? (
        <div className="business-feed-vat-task-card__single-action">
          <ButtonNext
            variantType="secondary"
            size="medium"
            onClick={() => setStage("ready-to-start")}
          >
            Review 3 transactions
          </ButtonNext>
        </div>
      ) : null}
      {stage === "ready-to-start" ? (
        <div className="business-feed-vat-task-card__single-action">
          <ButtonNext variantType="primary" size="medium" onClick={onStartVatReturn}>
            {isMtdThirdTile ? "Start Income Tax update" : "Start VAT Return"}
          </ButtonNext>
        </div>
      ) : null}
    </section>
  );
}
