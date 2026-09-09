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
  /** Logo fetch/render size in px — defaults to 48. */
  logoSize?: number;
};

function SingleBankLogo({ domain, logoSize }: { domain: string; logoSize: number }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = getLogoKitUrl(domain, logoSize);
  const showLogo = Boolean(logoUrl) && !logoFailed;

  return showLogo ? (
    <img
      src={logoUrl!}
      alt=""
      width={logoSize}
      height={logoSize}
      loading="lazy"
      onError={() => setLogoFailed(true)}
    />
  ) : (
    <ShellIcon icon={IconBuildingBank} size={Math.round(logoSize * 0.5)} />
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
  logoSize: number;
};

function InstitutionLogoTrigger({ domain, className, logoSize }: InstitutionLogoTriggerProps) {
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
        <SingleBankLogo domain={domain} logoSize={logoSize} />
      </button>
    </Tooltip>
  );
}

/** Fixed bank brand mark(s) for the account header — local PNGs via logoKit. */
export default function BankInstitutionLogo({
  institutionDomains,
  className = "bank-accounts-page__institution-logo",
  logoSize = BANK_LOGO_SIZE,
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
    return <InstitutionLogoTrigger domain={domains[0]} className={className} logoSize={logoSize} />;
  }

  return (
    <span
      className="bank-accounts-page__institution-logo-stack"
      aria-label="Connected bank accounts"
    >
      {domains.map((domain) => (
        <span key={domain} className="bank-accounts-page__institution-logo-stack-item">
          <InstitutionLogoTrigger domain={domain} className={className} logoSize={logoSize} />
        </span>
      ))}
    </span>
  );
}
