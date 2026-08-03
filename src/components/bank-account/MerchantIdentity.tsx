import { useState } from "react";
import { IconBuildingStore, IconBuildingWarehouse } from "@tabler/icons-react";
import type { BankAccountTransaction } from "../../data/bankAccountsData";
import ShellIcon from "../product-shell/ShellIcon";

type MerchantIdentityProps = {
  transaction: BankAccountTransaction;
  message?: string;
};

function MerchantFallbackIcon({ merchantIcon }: Pick<BankAccountTransaction, "merchantIcon">) {
  return (
    <ShellIcon
      icon={merchantIcon === "workspace" ? IconBuildingWarehouse : IconBuildingStore}
      size={16}
    />
  );
}

function merchantLogoUrl(domain: string) {
  const token = import.meta.env.VITE_LOGOKIT_TOKEN;
  if (!token) return null;

  const query = new URLSearchParams({
    size: "64",
    fallback: "404",
    token,
  });
  // PROTOTYPE: LogoKit is hotlinked as documented; use an approved token and plan in production.
  return `https://img.logokit.com/${domain}?${query.toString()}`;
}

export default function MerchantIdentity({ transaction, message }: MerchantIdentityProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = transaction.merchantDomain
    ? merchantLogoUrl(transaction.merchantDomain)
    : null;
  const showLogo = Boolean(logoUrl) && !logoFailed;

  return (
    <div className="bank-merchant">
      <span className="bank-merchant__logo" aria-hidden="true">
        {showLogo ? (
          <img
            src={logoUrl!}
            alt=""
            width="64"
            height="64"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <MerchantFallbackIcon merchantIcon={transaction.merchantIcon} />
        )}
      </span>
      <span className="bank-merchant__details">
        <span className="bank-merchant__name">{transaction.merchantName}</span>
        <span className="bank-merchant__type">{transaction.merchantType}</span>
        {message ? (
          <span className="bank-transaction-row__hint" role="status" aria-live="polite">
            {message}
          </span>
        ) : null}
      </span>
    </div>
  );
}
