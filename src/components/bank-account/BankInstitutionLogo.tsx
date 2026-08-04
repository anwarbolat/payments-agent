import { useState } from "react";
import { IconBuildingBank } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { getLogoKitUrl } from "../../utils/logoKit";

const BANK_LOGO_SIZE = 48;

type BankInstitutionLogoProps = {
  /** One or more institution domains — multiple domains render as a stacked set. */
  institutionDomains: string[];
};

function SingleBankLogo({ domain }: { domain: string }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = getLogoKitUrl(domain, BANK_LOGO_SIZE);
  const showLogo = Boolean(logoUrl) && !logoFailed;

  return showLogo ? (
    <img
      src={logoUrl!}
      alt=""
      width={BANK_LOGO_SIZE}
      height={BANK_LOGO_SIZE}
      loading="lazy"
      onError={() => setLogoFailed(true)}
    />
  ) : (
    <ShellIcon icon={IconBuildingBank} size={24} />
  );
}

/** Fixed bank brand mark(s) for the account header — local PNGs via logoKit. */
export default function BankInstitutionLogo({ institutionDomains }: BankInstitutionLogoProps) {
  const domains = institutionDomains.filter(Boolean);

  if (domains.length === 0) {
    return (
      <span className="bank-accounts-page__institution-logo" aria-hidden="true">
        <ShellIcon icon={IconBuildingBank} size={24} />
      </span>
    );
  }

  if (domains.length === 1) {
    return (
      <span className="bank-accounts-page__institution-logo" aria-hidden="true">
        <SingleBankLogo domain={domains[0]} />
      </span>
    );
  }

  return (
    <span
      className="bank-accounts-page__institution-logo-stack"
      aria-hidden="true"
    >
      {domains.map((domain) => (
        <span key={domain} className="bank-accounts-page__institution-logo">
          <SingleBankLogo domain={domain} />
        </span>
      ))}
    </span>
  );
}
