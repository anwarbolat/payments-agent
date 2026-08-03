import { useState } from "react";
import { IconBuildingStore, IconBuildingWarehouse } from "@tabler/icons-react";
import type { BankAccountTransaction } from "../../data/bankAccountsData";
import ShellIcon from "../product-shell/ShellIcon";

type MerchantIdentityProps = {
  transaction: BankAccountTransaction;
  message?: string;
};

const MERCHANT_LOGO_URLS: Record<string, string> = {
  "marksandspencer.com": "https://api.iconify.design/arcticons:marks-and-spencer.svg",
  "octopus.energy": "https://api.iconify.design/cbi:octopusenergy.svg",
  "ikea.com": "https://cdn.simpleicons.org/ikea",
  "shell.com": "https://cdn.simpleicons.org/shell",
  "just-eat.co.uk": "https://cdn.simpleicons.org/justeat",
  "sage.com": "https://cdn.simpleicons.org/sage",
  "amazon.co.uk": "https://api.iconify.design/simple-icons:amazon.svg",
  "costa.co.uk": "https://www.costa.co.uk/icons/icon-512x512.png?v=41183af3b5ab54c18936fe36d908b421",
  "ubereats.com": "https://cdn.simpleicons.org/ubereats",
  "starlingbank.com": "https://cdn.simpleicons.org/starlingbank",
  "apple.com": "https://cdn.simpleicons.org/apple",
  "barclays.co.uk": "https://cdn.simpleicons.org/barclays",
  "booking.com": "https://cdn.simpleicons.org/bookingdotcom",
  "dell.com": "https://cdn.simpleicons.org/dell",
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
  // PROTOTYPE: use explicit vector brand marks rather than low-resolution favicons.
  return MERCHANT_LOGO_URLS[domain] ?? null;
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
