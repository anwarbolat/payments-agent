import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconArrowRight, IconCheck, IconX } from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import { getLogoKitUrl } from "../../utils/logoKit";
import { CopilotGradientSparkles } from "./BankCategoryConfidenceIcon";
import ShellIcon from "../product-shell/ShellIcon";
import { COPILOT_AUTOMATION_LEVELS } from "./CopilotAutomationLevelSlider";
import { useBankSettings } from "../../hooks/useBankSettings";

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
  const { copilotAutomationLevel } = useBankSettings();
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

    navigate(`${PRODUCT_SHELL_ROUTES.copilotAutomations}#copilot-control`);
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
                <>{COPILOT_AUTOMATION_LEVELS[copilotAutomationLevel].bannerSummary}</>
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
              copilotAutomationLevel === 0 ? "bank-copilot-summary__visual--manual" : null,
              copilotAutomationLevel === 1 ? "bank-copilot-summary__visual--suggest" : null,
              copilotAutomationLevel === 2 ? "bank-copilot-summary__visual--auto" : null,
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
            {copilotAutomationLevel !== 0 ? (
              <div className="bank-copilot-summary__pills">
                <span className="bank-copilot-summary__pill">
                  {copilotAutomationLevel === 2 ? (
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
    </>
  );
}
