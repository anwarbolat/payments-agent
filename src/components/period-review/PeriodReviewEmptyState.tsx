import Typography from "carbon-react/lib/components/typography";
import { IconCheck } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import type { PeriodReviewTab } from "./PeriodReviewChrome";

const PERIOD_REVIEW_EMPTY_STATE_COPY: Record<
  PeriodReviewTab,
  { title: string; description: string }
> = {
  "requires-review": {
    title: "You’re all up to date",
    description: "There are no transactions to review.",
  },
  reviewed: {
    title: "No transactions reviewed",
    description: "Mark transactions as reviewed to see them here.",
  },
};

type PeriodReviewEmptyStateProps = {
  activeTab: PeriodReviewTab;
  filtered?: boolean;
};

export default function PeriodReviewEmptyState({
  activeTab,
  filtered = false,
}: PeriodReviewEmptyStateProps) {
  const copy = filtered
    ? {
        title: "No matching transactions",
        description: "Clear the search or receipt filter to see transactions in this period.",
      }
    : PERIOD_REVIEW_EMPTY_STATE_COPY[activeTab];

  return (
    <div className="period-review-page__empty" role="status">
      <div className="period-review-page__empty-illustration" aria-hidden="true">
        <img src="/agents/sage-built/bank-reconciliation.svg" alt="" />
        {!filtered && activeTab === "requires-review" ? (
          <span
            className="period-review-page__empty-success-tick"
            data-role="period-review-empty-success-tick"
          >
            <ShellIcon icon={IconCheck} size={18} strokeWidth={3} />
          </span>
        ) : null}
      </div>
      <Typography variant="h3" as="h2" mb={0}>
        {copy.title}
      </Typography>
      <Typography variant="p" as="p" m={0}>
        {copy.description}
      </Typography>
    </div>
  );
}
