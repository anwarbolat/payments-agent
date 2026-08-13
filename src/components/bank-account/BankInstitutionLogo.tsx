import { useState } from "react";
import Tooltip from "carbon-react/lib/components/tooltip";
import { IconBuildingBank } from "@tabler/icons-react";
import { BANK_ACCOUNTS } from "../../data/bankAccountsData";
import ShellIcon from "../product-shell/ShellIcon";
import { getLogoKitUrl } from "../../utils/logoKit";

const BANK_LOGO_SIZE = 48;
const TOOLTIP_BG = "var(--colorsUtilityYin100, #000000)";
const TOOLTIP_FONT = "var(--colorsComponentsLeftnavWinterStandardContent, #ffffff)";

type BankInstitutionLogoProps = {
  /** One or more institution domains — multiple domains render as a stacked set. */
  institutionDomains: string[];
  /** Optional wrapper class — defaults to banking page styling. */
  className?: string;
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

function getInstitutionAccount(domain: string) {
  return BANK_ACCOUNTS.find((account) => account.institutionDomain === domain);
}

function getInstitutionTooltip(domain: string) {
  const account = getInstitutionAccount(domain);
  return account ? `${account.name} connected` : "Connected account";
}

type InstitutionLogoTriggerProps = {
  domain: string;
  className: string;
};

function InstitutionLogoTrigger({ domain, className }: InstitutionLogoTriggerProps) {
  const account = getInstitutionAccount(domain);
  const tooltip = getInstitutionTooltip(domain);
  const label = account?.name ?? "Bank account";

  return (
    <Tooltip
      message={tooltip}
      position="top"
      bgColor={TOOLTIP_BG}
      fontColor={TOOLTIP_FONT}
    >
      <button
        type="button"
        className={className}
        aria-label={`${label}: ${tooltip}`}
      >
        <SingleBankLogo domain={domain} />
      </button>
    </Tooltip>
  );
}

/** Fixed bank brand mark(s) for the account header — local PNGs via logoKit. */
export default function BankInstitutionLogo({
  institutionDomains,
  className = "bank-accounts-page__institution-logo",
}: BankInstitutionLogoProps) {
  const domains = institutionDomains.filter(Boolean);

  if (domains.length === 0) {
    return (
      <span className={className} aria-hidden="true">
        <ShellIcon icon={IconBuildingBank} size={24} />
      </span>
    );
  }

  if (domains.length === 1) {
    return <InstitutionLogoTrigger domain={domains[0]} className={className} />;
  }

  return (
    <span
      className="bank-accounts-page__institution-logo-stack"
      aria-label="Connected bank accounts"
    >
      {domains.map((domain) => (
        <span key={domain} className="bank-accounts-page__institution-logo-stack-item">
          <InstitutionLogoTrigger domain={domain} className={className} />
        </span>
      ))}
    </span>
  );
}
