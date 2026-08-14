import ButtonNext from "carbon-react/lib/components/button/__next__";
import type { BankReconnectWarning as BankReconnectWarningData } from "../../data/bankAccountsData";

type BankReconnectWarningProps = {
  warning: BankReconnectWarningData;
  /**
   * `banner` — full-bleed strip at the top of the bank page (urgent).
   * `inline` — compact alert within the account summary figures.
   */
  variant?: "banner" | "inline";
};

function reconnectCopy(warning: BankReconnectWarningData) {
  const dayLabel = warning.daysRemaining === 1
    ? "1 day"
    : `${warning.daysRemaining} days`;
  const institutionLabel = warning.institutionName === "American Express"
    ? "Amex"
    : warning.institutionName;

  return {
    title: `${institutionLabel} expires in ${dayLabel}`,
    detail: "Reconnect your account to keep new transactions syncing.",
    bannerMessage: `${institutionLabel} expires in ${dayLabel}. Reconnect your account to keep new transactions syncing.`,
  };
}

/** Prominent but calm warning when a bank connection is nearing expiry. */
export default function BankReconnectWarning({
  warning,
  variant = "inline",
}: BankReconnectWarningProps) {
  const { title, detail, bannerMessage } = reconnectCopy(warning);

  if (variant === "banner") {
    return (
      <aside
        className="bank-reconnect-banner"
        role="alert"
        aria-live="polite"
        aria-label="Bank connection expiry"
      >
        <div className="bank-reconnect-banner__content">
          <p className="bank-reconnect-banner__message">{bannerMessage}</p>
          <ButtonNext
            className="bank-reconnect-banner__action"
            variant="default"
            variantType="secondary"
            size="small"
            onClick={() => undefined}
          >
            Reconnect now
          </ButtonNext>
        </div>
      </aside>
    );
  }

  return (
    <div
      className="bank-account-summary__reconnect-warning"
      role="alert"
      aria-live="polite"
    >
      <div className="bank-account-summary__reconnect-warning-copy">
        <p className="bank-account-summary__reconnect-warning-title">{title}</p>
        <p className="bank-account-summary__reconnect-warning-detail">{detail}</p>
      </div>
      <ButtonNext
        variant="default"
        variantType="secondary"
        size="small"
        onClick={() => undefined}
      >
        Reconnect now
      </ButtonNext>
    </div>
  );
}
