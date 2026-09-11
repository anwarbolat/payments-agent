import { useState } from "react";
import { IconBuildingStore, IconBuildingWarehouse } from "@tabler/icons-react";
import type { BankAccountTransaction } from "../../data/bankAccountsData";
import { getLogoKitUrl } from "../../utils/logoKit";
import ShellIcon from "../product-shell/ShellIcon";

type MerchantIdentityProps = {
  transaction: BankAccountTransaction;
  message?: string;
  secondaryLine?: string;
  nameAs?: "span" | "h3";
  /** Set when the table gives the bank account a column of its own. */
  hideSourceAccount?: boolean;
  /**
   * Names the business the record is with rather than the merchant on the bank
   * line — an invoice is with a supplier, not with the card acquirer.
   */
  contactName?: string;
};

const MERCHANT_LOGO_SIZE = 64;

/**
 * The bank's own payment-method wording adds nothing next to the merchant, so
 * the description cell leaves it out.
 */
const PAYMENT_METHOD_DESCRIPTIONS = new Set([
  "card payment",
  "faster payment",
  "direct debit",
]);

function MerchantFallbackIcon({ merchantIcon }: Pick<BankAccountTransaction, "merchantIcon">) {
  return (
    <ShellIcon
      icon={merchantIcon === "workspace" ? IconBuildingWarehouse : IconBuildingStore}
      size={16}
    />
  );
}

export default function MerchantIdentity({
  transaction,
  message,
  secondaryLine,
  nameAs = "span",
  hideSourceAccount = false,
  contactName,
}: MerchantIdentityProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  // The merchant's logo belongs to the merchant, so a named contact drops it.
  const logoUrl = transaction.merchantDomain && !contactName
    ? getLogoKitUrl(transaction.merchantDomain, MERCHANT_LOGO_SIZE)
    : null;
  const showLogo = Boolean(logoUrl) && !logoFailed;

  // Secondary line mirrors bank remittance / narrative text from Open Banking.
  const description = PAYMENT_METHOD_DESCRIPTIONS.has(transaction.description.toLowerCase())
    ? ""
    : transaction.description;
  const remittanceLine = transaction.sourceAccountName && !hideSourceAccount
    ? [description, transaction.sourceAccountName].filter(Boolean).join(" · ")
    : description;
  const merchantSecondaryLine = secondaryLine ?? remittanceLine;
  const MerchantName = nameAs;

  return (
    <div className="bank-merchant">
      <span
        className="bank-merchant__logo"
        data-logo-domain={transaction.merchantDomain}
        aria-hidden="true"
      >
        {showLogo ? (
          <img
            src={logoUrl!}
            alt=""
            width={MERCHANT_LOGO_SIZE}
            height={MERCHANT_LOGO_SIZE}
            loading="lazy"
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <MerchantFallbackIcon merchantIcon={transaction.merchantIcon} />
        )}
      </span>
      <div className="bank-merchant__details" title={merchantSecondaryLine}>
        <MerchantName
          className="bank-merchant__name"
          title={contactName ?? transaction.merchantName}
        >
          {contactName ?? transaction.merchantName}
        </MerchantName>
        {merchantSecondaryLine ? (
          <span className="bank-merchant__type">{merchantSecondaryLine}</span>
        ) : null}
        {message ? (
          <span className="bank-transaction-row__hint" role="status" aria-live="polite">
            {message}
          </span>
        ) : null}
      </div>
    </div>
  );
}
