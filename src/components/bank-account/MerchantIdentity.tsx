import { useState } from "react";
import { IconBuildingStore, IconBuildingWarehouse } from "@tabler/icons-react";
import type { BankAccountTransaction } from "../../data/bankAccountsData";
import { getLogoKitUrl } from "../../utils/logoKit";
import ShellIcon from "../product-shell/ShellIcon";

type MerchantIdentityProps = {
  transaction: BankAccountTransaction;
  message?: string;
  secondaryLine?: string;
};

const MERCHANT_LOGO_SIZE = 64;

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
}: MerchantIdentityProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = transaction.merchantDomain
    ? getLogoKitUrl(transaction.merchantDomain, MERCHANT_LOGO_SIZE)
    : null;
  const showLogo = Boolean(logoUrl) && !logoFailed;

  // Secondary line mirrors bank remittance / narrative text from Open Banking.
  const remittanceLine = transaction.sourceAccountName
    ? `${transaction.description} · ${transaction.sourceAccountName}`
    : transaction.description;

  return (
    <div className="bank-merchant">
      <span className="bank-merchant__logo" aria-hidden="true">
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
      <span className="bank-merchant__details">
        <span className="bank-merchant__name">{transaction.merchantName}</span>
        <span className="bank-merchant__type">{secondaryLine ?? remittanceLine}</span>
        {message ? (
          <span className="bank-transaction-row__hint" role="status" aria-live="polite">
            {message}
          </span>
        ) : null}
      </span>
    </div>
  );
}
