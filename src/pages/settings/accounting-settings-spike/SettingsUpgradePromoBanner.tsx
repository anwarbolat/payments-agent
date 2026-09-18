import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconArrowRight, IconCheck } from "@tabler/icons-react";
import { CopilotGradientSparkles } from "../../../components/bank-account/BankCategoryConfidenceIcon";
import ShellIcon from "../../../components/product-shell/ShellIcon";
import { ACCOUNTING_SETTINGS_PROMO } from "../../../data/accountingSettingsSpikeData";
import { getLogoKitUrl } from "../../../utils/logoKit";

const TXN_LOGO_SIZE = 28;
const TXN_DOMAIN = "octopus.energy";

type SettingsUpgradePromoBannerProps = {
  onUpgrade: () => void;
};

/**
 * Upgrade promo in the settings stack — banking Copilot banner wash + illustration,
 * padded to match the section cards below.
 */
export default function SettingsUpgradePromoBanner({
  onUpgrade,
}: SettingsUpgradePromoBannerProps) {
  const logoUrl = getLogoKitUrl(TXN_DOMAIN, TXN_LOGO_SIZE);

  return (
    <aside
      className="bank-copilot-summary accounting-settings-spike__banking-promo"
      aria-label="Plan upgrade"
    >
      <div className="bank-copilot-summary__content">
        <div className="bank-copilot-summary__message">
          <p className="bank-copilot-summary__copy accounting-settings-spike__promo-copy">
            <span className="accounting-settings-spike__promo-title">
              {ACCOUNTING_SETTINGS_PROMO.title}
            </span>
            <span className="accounting-settings-spike__promo-body">
              {ACCOUNTING_SETTINGS_PROMO.body}
            </span>
          </p>
          <ButtonNext
            className="bank-copilot-summary__action bank-copilot-summary__action--secondary"
            size="medium"
            variant="default"
            variantType="secondary"
            onClick={onUpgrade}
          >
            {ACCOUNTING_SETTINGS_PROMO.ctaLabel}
            <ShellIcon icon={IconArrowRight} size={14} />
          </ButtonNext>
        </div>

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
              <ShellIcon
                icon={IconCheck}
                size={10}
                className="bank-copilot-summary__pill-tick"
              />
              CIS
            </span>
            <span className="bank-copilot-summary__pill bank-copilot-summary__pill--plain">
              <CopilotGradientSparkles variant="single" size={10} />
              Fuel
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
