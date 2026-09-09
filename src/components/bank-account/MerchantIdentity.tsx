import { useState } from "react";
import { IconBuildingStore, IconBuildingWarehouse } from "@tabler/icons-react";
import type { BankAccountTransaction } from "../../data/bankAccountsData";
import { getLogoKitUrl } from "../../utils/logoKit";
import ShellIcon from "../product-shell/ShellIcon";

type MerchantIdentityProps = {
  transaction: BankAccountTransaction;
  message?: string;
  /** Context-specific metadata used outside the transaction table. */
  secondaryLine?: string;
  /** Account label shown under the merchant in transaction tables. */
  accountName?: string;
  nameAs?: "span" | "h3";
};

const MERCHANT_LOGO_SIZE = 64;

function compactAccountName(accountName: string) {
  if (/american express/i.test(accountName)) return "Amex";
  if (/barclays/i.test(accountName)) return "Barclays";
  if (/starling/i.test(accountName)) return "Starling";
  return accountName;
}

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
  accountName,
  nameAs = "span",
}: MerchantIdentityProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = transaction.merchantDomain
    ? getLogoKitUrl(transaction.merchantDomain, MERCHANT_LOGO_SIZE)
    : null;
  const showLogo = Boolean(logoUrl) && !logoFailed;

  const merchantSecondaryLine = secondaryLine
    ?? compactAccountName(accountName ?? transaction.sourceAccountName ?? "");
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
      <div className="bank-merchant__details">
        <MerchantName
          className="bank-merchant__name"
          title={transaction.merchantName}
        >
          {transaction.merchantName}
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
