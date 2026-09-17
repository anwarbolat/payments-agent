import { useState } from "react";
import { IconBuildingBank } from "@tabler/icons-react";
import { getLogoKitUrl } from "../../utils/logoKit";
import ShellIcon from "../product-shell/ShellIcon";
import "./bank-account-header-logo-stack.css";

type BankAccountHeaderLogoStackProps = {
  domains: readonly string[];
  /** Institution domains with a broken / needs-reconnect feed — red ring on the mark. */
  alertDomains?: ReadonlySet<string>;
  logoSize?: number;
  className?: string;
  "aria-hidden"?: boolean;
};

function HeaderBankLogo({
  domain,
  logoSize,
  alert,
}: {
  domain: string;
  logoSize: number;
  alert?: boolean;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = getLogoKitUrl(domain, logoSize);
  const showLogo = Boolean(logoUrl) && !logoFailed;

  return (
    <span
      className={[
        "bank-account-header-logo",
        alert ? "bank-account-header-logo--alert" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {showLogo ? (
        <img
          src={logoUrl!}
          alt=""
          width={logoSize}
          height={logoSize}
          loading="lazy"
          onError={() => setLogoFailed(true)}
        />
      ) : (
        <ShellIcon icon={IconBuildingBank} size={16} />
      )}
    </span>
  );
}

/** Overlapping institution logos — same LogoKit source as the Banking transactions header. */
export default function BankAccountHeaderLogoStack({
  domains,
  alertDomains,
  logoSize = 32,
  className,
  "aria-hidden": ariaHidden = true,
}: BankAccountHeaderLogoStackProps) {
  const visible = domains.filter(Boolean).slice(0, 3);

  return (
    <span
      className={["bank-account-header-logo-stack", className].filter(Boolean).join(" ")}
      aria-hidden={ariaHidden || undefined}
      aria-label={ariaHidden ? undefined : "Connected bank accounts"}
    >
      {visible.length ? (
        visible.map((domain) => (
          <HeaderBankLogo
            key={domain}
            domain={domain}
            logoSize={logoSize}
            alert={alertDomains?.has(domain)}
          />
        ))
      ) : (
        <span className="bank-account-header-logo">
          <ShellIcon icon={IconBuildingBank} size={16} />
        </span>
      )}
    </span>
  );
}
