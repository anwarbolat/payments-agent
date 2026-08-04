import { useState } from "react";
import { IconBuildingBank } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { getLogoKitUrl } from "../../utils/logoKit";

const BANK_LOGO_SIZE = 48;

type BankInstitutionLogoProps = {
  /** Official institution domain used to resolve a sharp brand mark. */
  institutionDomain: string;
};

/** Fixed bank brand mark for the account header — local PNG, same helper as merchant logos. */
export default function BankInstitutionLogo({ institutionDomain }: BankInstitutionLogoProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = getLogoKitUrl(institutionDomain, BANK_LOGO_SIZE);
  const showLogo = Boolean(logoUrl) && !logoFailed;

  return (
    <span className="bank-accounts-page__institution-logo" aria-hidden="true">
      {showLogo ? (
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
      )}
    </span>
  );
}
