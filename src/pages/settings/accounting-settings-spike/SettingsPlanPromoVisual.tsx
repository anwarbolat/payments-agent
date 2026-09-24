import { IconCheck } from "@tabler/icons-react";
import { CopilotGradientSparkles } from "../../../components/bank-account/BankCategoryConfidenceIcon";
import ShellIcon from "../../../components/product-shell/ShellIcon";
import { getLogoKitUrl } from "../../../utils/logoKit";

const TXN_LOGO_SIZE = 28;
const TXN_DOMAIN = "octopus.energy";

/** Illustration from the banking Copilot promo — paired with the plan card. */
export default function SettingsPlanPromoVisual() {
  const logoUrl = getLogoKitUrl(TXN_DOMAIN, TXN_LOGO_SIZE);

  return (
    <div
      className="bank-copilot-summary__visual bank-copilot-summary__visual--auto"
      aria-hidden="true"
    >
      <div className="bank-copilot-summary__txn">
        <span className="bank-copilot-summary__txn-logo">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt=""
              width={TXN_LOGO_SIZE}
              height={TXN_LOGO_SIZE}
              loading="lazy"
            />
          ) : null}
        </span>
        <span className="bank-copilot-summary__txn-body">
          <span className="bank-copilot-summary__txn-line bank-copilot-summary__txn-line--merchant" />
          <span className="bank-copilot-summary__txn-line bank-copilot-summary__txn-line--meta" />
        </span>
      </div>
      <div className="bank-copilot-summary__pills">
        <span className="bank-copilot-summary__pill">
          <ShellIcon icon={IconCheck} size={10} className="bank-copilot-summary__pill-tick" />
          CIS
        </span>
        <span className="bank-copilot-summary__pill bank-copilot-summary__pill--plain">
          <CopilotGradientSparkles variant="single" size={10} />
          Fuel
        </span>
      </div>
    </div>
  );
}
