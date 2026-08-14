import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconArrowRight, IconCheck, IconChevronDown, IconX } from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import { getLogoKitUrl } from "../../utils/logoKit";
import { CopilotGradientSparkles } from "./BankCategoryConfidenceIcon";
import ProductShellCardDialog from "../product-shell/ProductShellCardDialog";
import ShellIcon from "../product-shell/ShellIcon";
import CopilotAutomationLevelSlider, {
  COPILOT_AUTOMATION_LEVELS,
  DEFAULT_COPILOT_AUTOMATION_LEVEL,
  type CopilotAutomationLevel,
} from "./CopilotAutomationLevelSlider";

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
  /** Hides the transaction illustration while keeping banner copy and action. */
  hideIllustration?: boolean;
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
  actionLabel = "Set Copilot control",
  secondaryAction = false,
  hideIllustration = false,
}: BankCopilotSummaryBannerProps) {
  // PROTOTYPE: dismiss is session-only — refresh brings the banner back.
  const [isDismissed, setIsDismissed] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  // PROTOTYPE: automation level is session-only — refresh resets to Auto.
  const [automationLevel, setAutomationLevel] = useState<CopilotAutomationLevel>(
    DEFAULT_COPILOT_AUTOMATION_LEVEL,
  );
  const navigate = useNavigate();
  const location = useLocation();
  const { startAgentHubTask } = useAskSageCopilot();

  const processedLabel = processedCount.toLocaleString("en-GB");
  const remainingLabel = remainingCount.toLocaleString("en-GB");
  const hideVisual = compact || linkOnly || hideIllustration;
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
      <aside className={className} aria-label="Copilot bank transactions summary">
      <div className="bank-copilot-summary__content">
        <div className="bank-copilot-summary__message">
          {!hideCopy ? (
            <p className="bank-copilot-summary__copy">
              {compact ? (
                <>
                  There {remainingCount === 1 ? "is" : "are"} {remainingLabel} left to process.
                </>
              ) : (
                <>{COPILOT_AUTOMATION_LEVELS[automationLevel].bannerSummary}</>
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

        {!hideVisual ? (
          <div
            className={[
              "bank-copilot-summary__visual",
              automationLevel === 0 ? "bank-copilot-summary__visual--manual" : null,
              automationLevel === 1 ? "bank-copilot-summary__visual--suggest" : null,
              automationLevel === 2 ? "bank-copilot-summary__visual--auto" : null,
            ]
              .filter(Boolean)
              .join(" ")}
            aria-hidden="true"
          >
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
            {automationLevel !== 0 ? (
              <div className="bank-copilot-summary__pills">
                <span className="bank-copilot-summary__pill">
                  {automationLevel === 2 ? (
                    <ShellIcon
                      icon={IconCheck}
                      size={10}
                      className="bank-copilot-summary__pill-tick"
                    />
                  ) : (
                    <CopilotGradientSparkles variant="single" size={10} />
                  )}
                  Utilities
                </span>
                <span className="bank-copilot-summary__pill bank-copilot-summary__pill--plain">
                  Fuel
                </span>
              </div>
            ) : null}
          </div>
        ) : null}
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
          title="Set Copilot control"
          subtitle="Choose how much Copilot automates for you. This applies to all bank accounts."
          onClose={() => setIsHowItWorksOpen(false)}
        >
          <div className="bank-copilot-summary__dialog-body">
            <CopilotAutomationLevelSlider
              value={automationLevel}
              onChange={setAutomationLevel}
            />

            <details className="bank-copilot-summary__dialog-disclosure">
              <summary className="bank-copilot-summary__dialog-disclosure-trigger">
                How your transactions are organised
                <ShellIcon icon={IconChevronDown} size={16} />
              </summary>
              <p className="bank-copilot-summary__dialog-intro">
                As you and Copilot work through new bank transactions, they move between three
                tabs depending on what still needs your attention.
              </p>
              <dl className="bank-copilot-summary__dialog-list">
                <div>
                  <dt>Pending</dt>
                  <dd>
                    Transactions still waiting for you. Post when you&apos;re happy with the
                    category and details, or match to an existing invoice or receipt.
                  </dd>
                </div>
                <div>
                  <dt>Posted</dt>
                  <dd>
                    Transactions you&apos;ve finished. They&apos;re coded and in your accounts,
                    ready for reporting and your next reconciliation.
                  </dd>
                </div>
                <div>
                  <dt>Excluded</dt>
                  <dd>
                    Transactions you&apos;ve chosen not to include in your books, for example
                    personal spending, or transfers that don&apos;t belong in your business
                    records.
                  </dd>
                </div>
              </dl>
            </details>
          </div>
        </ProductShellCardDialog>
      ) : null}
    </>
  );
}
