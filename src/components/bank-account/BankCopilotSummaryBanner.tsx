import { useLocation, useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconArrowRight, IconBuildingStore } from "@tabler/icons-react";
import { BANK_REVIEW_AUTO_PROCESSED_COUNT } from "../../data/bankReviewWorkflowData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import { CopilotGradientSparkles } from "./BankCategoryConfidenceIcon";
import ShellIcon from "../product-shell/ShellIcon";

type BankCopilotSummaryBannerProps = {
  /** Pending lines still waiting in the bank feed table. */
  remainingCount: number;
  /**
   * When true, nest inside the account summary card instead of the
   * full-bleed page banner (v3 figures section).
   */
  embedded?: boolean;
  /**
   * Compact treatment — hides the illustration; shows remaining count
   * + walkthrough link (legacy stacked figures layout).
   */
  compact?: boolean;
  /**
   * Link-only treatment for the v3 2×2 figures grid — hides the
   * illustration and remaining-count copy; shows just the walkthrough.
   */
  linkOnly?: boolean;
  /** Overrides the link copy while preserving the seeded Copilot workflow. */
  actionLabel?: string;
  /** Uses Carbon's secondary action treatment instead of the compact text link. */
  secondaryAction?: boolean;
};

/**
 * Soft promo strip summarising what Copilot already coded, with a walkthrough
 * into the bank-review Copilot chat + canvas.
 */
export default function BankCopilotSummaryBanner({
  remainingCount,
  embedded = false,
  compact = false,
  linkOnly = false,
  actionLabel = "Walk through with Copilot",
  secondaryAction = false,
}: BankCopilotSummaryBannerProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { startAgentHubTask } = useAskSageCopilot();

  const processedLabel = BANK_REVIEW_AUTO_PROCESSED_COUNT.toLocaleString("en-GB");
  const remainingLabel = remainingCount.toLocaleString("en-GB");
  const hideVisual = compact || linkOnly;
  const hideCopy = linkOnly;

  const walkThroughWithCopilot = () => {
    const now = new Date();
    startAgentHubTask(
      {
        id: "bank-copilot-walkthrough",
        title: `${processedLabel} bank transactions coded automatically`,
        timestamp: formatClockTime(now.getHours(), now.getMinutes()),
        lastMessage: `${remainingLabel} left for you to review.`,
        status: "attention",
        workflowPrompt: "Show me the bank transactions you processed automatically this month",
        seededWorkflowId: "bank-transactions-review",
      },
      { returnPath: `${location.pathname}${location.search}` },
    );
    navigate(PRODUCT_SHELL_ROUTES.businessFeed);
  };

  const className = [
    "bank-copilot-summary",
    embedded ? "bank-copilot-summary--embedded" : null,
    compact ? "bank-copilot-summary--compact" : null,
    linkOnly ? "bank-copilot-summary--link-only" : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <aside className={className} aria-label="Copilot bank feed summary">
      <div className="bank-copilot-summary__content">
        {!hideVisual ? (
          <div className="bank-copilot-summary__visual" aria-hidden="true">
            <div className="bank-copilot-summary__txn">
              <span className="bank-copilot-summary__txn-logo">
                <ShellIcon icon={IconBuildingStore} size={16} />
              </span>
              <span className="bank-copilot-summary__txn-body">
                <span className="bank-copilot-summary__txn-line bank-copilot-summary__txn-line--merchant" />
                <span className="bank-copilot-summary__txn-line bank-copilot-summary__txn-line--meta" />
              </span>
              <span className="bank-copilot-summary__txn-amount" />
            </div>
            <div className="bank-copilot-summary__pills">
              <span className="bank-copilot-summary__pill">
                <CopilotGradientSparkles variant="single" size={12} />
                Office supplies
              </span>
              <span className="bank-copilot-summary__pill">
                <CopilotGradientSparkles variant="single" size={12} />
                Cost of goods
              </span>
            </div>
          </div>
        ) : null}

        <div className="bank-copilot-summary__message">
          {!hideCopy ? (
            <p className="bank-copilot-summary__copy">
              {compact ? (
                <>
                  There {remainingCount === 1 ? "is" : "are"} {remainingLabel} left to process.
                </>
              ) : (
                <>
                  Copilot processed {processedLabel} transactions.
                  {" "}
                  There {remainingCount === 1 ? "is" : "are"} {remainingLabel} left to process.
                </>
              )}
            </p>
          ) : null}
          {secondaryAction ? (
            <ButtonNext
              className="bank-copilot-summary__action bank-copilot-summary__action--secondary"
              size="medium"
              variant="default"
              variantType="secondary"
              onClick={walkThroughWithCopilot}
            >
              {actionLabel}
              <ShellIcon icon={IconArrowRight} size={14} />
            </ButtonNext>
          ) : (
            <button
              type="button"
              className="bank-copilot-summary__action"
              onClick={walkThroughWithCopilot}
            >
              {actionLabel}
              <ShellIcon icon={IconArrowRight} size={14} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
