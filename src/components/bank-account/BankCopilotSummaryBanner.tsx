import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowRight, IconX } from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import { getLogoKitUrl } from "../../utils/logoKit";
import { CopilotGradientSparkles } from "./BankCategoryConfidenceIcon";
import ProductShellCardDialog from "../product-shell/ProductShellCardDialog";
import ShellIcon from "../product-shell/ShellIcon";

const COPILOT_SUMMARY_TXN_LOGO_SIZE = 28;
const COPILOT_SUMMARY_TXN_DOMAIN = "octopus.energy";

type BankCopilotSummaryBannerProps = {
  /** Pending lines still waiting in the bank feed table. */
  remainingCount: number;
  /** Lines currently in Posted for this account view. */
  processedCount: number;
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
  processedCount,
  embedded = false,
  compact = false,
  linkOnly = false,
  actionLabel = "See how it works",
  secondaryAction = false,
}: BankCopilotSummaryBannerProps) {
  // PROTOTYPE: dismiss is session-only — refresh brings the banner back.
  const [isDismissed, setIsDismissed] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { startAgentHubTask } = useAskSageCopilot();

  const processedLabel = processedCount.toLocaleString("en-GB");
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

  const handleActionClick = () => {
    if (secondaryAction) {
      walkThroughWithCopilot();
      return;
    }

    setIsHowItWorksOpen(true);
  };

  const className = [
    "bank-copilot-summary",
    embedded ? "bank-copilot-summary--embedded" : null,
    compact ? "bank-copilot-summary--compact" : null,
    linkOnly ? "bank-copilot-summary--link-only" : null,
  ]
    .filter(Boolean)
    .join(" ");

  if (isDismissed) {
    return null;
  }

  return (
    <>
      <aside className={className} aria-label="Copilot bank feed summary">
      <div className="bank-copilot-summary__content">
        {!hideVisual ? (
          <div className="bank-copilot-summary__visual" aria-hidden="true">
            <div className="bank-copilot-summary__txn">
              <span className="bank-copilot-summary__txn-logo">
                <img
                  src={getLogoKitUrl(COPILOT_SUMMARY_TXN_DOMAIN, COPILOT_SUMMARY_TXN_LOGO_SIZE)!}
                  alt=""
                  width={COPILOT_SUMMARY_TXN_LOGO_SIZE}
                  height={COPILOT_SUMMARY_TXN_LOGO_SIZE}
                  loading="lazy"
                />
              </span>
              <span className="bank-copilot-summary__txn-body">
                <span className="bank-copilot-summary__txn-line bank-copilot-summary__txn-line--merchant" />
                <span className="bank-copilot-summary__txn-line bank-copilot-summary__txn-line--meta" />
              </span>
            </div>
            <div className="bank-copilot-summary__pills">
              <span className="bank-copilot-summary__pill">
                <CopilotGradientSparkles variant="single" size={10} />
                Utilities
              </span>
              <span className="bank-copilot-summary__pill bank-copilot-summary__pill--plain">
                Fuel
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
                <>Copilot&apos;s auto posting transactions</>
              )}
            </p>
          ) : null}
          {secondaryAction ? (
            <ButtonNext
              className="bank-copilot-summary__action bank-copilot-summary__action--secondary"
              size="medium"
              variant="default"
              variantType="secondary"
              onClick={handleActionClick}
            >
              {actionLabel}
              <ShellIcon icon={IconArrowRight} size={14} />
            </ButtonNext>
          ) : (
            <button
              type="button"
              className="bank-copilot-summary__action"
              onClick={handleActionClick}
            >
              {actionLabel}
              <ShellIcon icon={IconArrowRight} size={14} />
            </button>
          )}
        </div>
      </div>
      {!embedded ? (
        <button
          type="button"
          className="bank-copilot-summary__close"
          aria-label="Dismiss Copilot summary"
          onClick={() => setIsDismissed(true)}
        >
          <ShellIcon icon={IconX} size={20} />
        </button>
      ) : null}
      </aside>

      {isHowItWorksOpen ? (
        <ProductShellCardDialog
          title="How bank transactions work"
          subtitle="What Copilot does with Pending, Posted, and Excluded"
          onClose={() => setIsHowItWorksOpen(false)}
        >
          <div className="bank-copilot-summary__dialog-body">
            <Typography variant="p" as="p" m={0}>
              Copilot works through new bank transactions for you. It codes and posts them when it is confident, and leaves the rest for you to check.
            </Typography>

            <section className="bank-copilot-summary__dialog-section" aria-labelledby="bank-copilot-dialog-tabs-heading">
              <Typography
                id="bank-copilot-dialog-tabs-heading"
                variant="strong"
                as="h4"
                m={0}
                className="bank-copilot-summary__dialog-section-title"
              >
                The three tabs
              </Typography>
              <dl className="bank-copilot-summary__dialog-list">
                <div>
                  <dt>Pending</dt>
                  <dd>Waiting for you. Copilot could not post these automatically, or they need a quick review.</dd>
                </div>
                <div>
                  <dt>Posted</dt>
                  <dd>Already done. Copilot coded these and added them to your accounts.</dd>
                </div>
                <div>
                  <dt>Excluded</dt>
                  <dd>Set aside. Use this for personal spending or other transactions that are not part of your business.</dd>
                </div>
              </dl>
            </section>

            <section className="bank-copilot-summary__dialog-section" aria-labelledby="bank-copilot-dialog-auto-heading">
              <Typography
                id="bank-copilot-dialog-auto-heading"
                variant="strong"
                as="h4"
                m={0}
                className="bank-copilot-summary__dialog-section-title"
              >
                What Copilot does automatically
              </Typography>
              <ul className="bank-copilot-summary__dialog-points">
                <li>
                  Finds matching records in Sage. For example, it can link a bank payment to an unpaid invoice and mark it as paid.
                </li>
                <li>
                  Suggests a category and shows how confident it is before posting.
                </li>
                <li>
                  Leaves anything it cannot process in Pending for you to finish.
                </li>
              </ul>
            </section>
          </div>
        </ProductShellCardDialog>
      ) : null}
    </>
  );
}
