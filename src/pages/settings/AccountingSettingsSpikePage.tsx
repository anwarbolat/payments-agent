import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { IconArrowRight, IconCalendar } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import DateInput from "carbon-react/lib/components/date";
import Link from "carbon-react/lib/components/link";
import Pill from "carbon-react/lib/components/pill";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import {
  ACCOUNTING_SETTINGS_AUTO_CATEGORISATION,
  ACCOUNTING_SETTINGS_BUSINESS,
  ACCOUNTING_SETTINGS_CIS,
  ACCOUNTING_SETTINGS_PLAN,
  ACCOUNTING_SETTINGS_PROMO,
  ACCOUNTING_SETTINGS_START_DATE,
  ACCOUNTING_SETTINGS_STRIPE,
  ACCOUNTING_SETTINGS_UPGRADE_DIALOG,
} from "../../data/accountingSettingsSpikeData";
import { useAutoCategorisationPreference } from "../../hooks/useAutoCategorisationPreference";
import AccountingSettingsSpikeDialogs, {
  type AccountingSettingsInfoDialog,
} from "./accounting-settings-spike/AccountingSettingsSpikeDialogs";
import SettingsPlanPromoVisual from "./accounting-settings-spike/SettingsPlanPromoVisual";
import NavigationTabAppearanceSettings from "./NavigationTabAppearanceSettings";
import CopilotAppearanceSettings from "./CopilotAppearanceSettings";
import NavigationTabsConfigureSettings from "./NavigationTabsConfigureSettings";
import ShellIcon from "../../components/product-shell/ShellIcon";
import "../spend/bank-accounts.css";
import "./accounting-settings-spike.css";
import "./settings-page.css";

type AccountingSettingsDateFieldProps = {
  label: string;
  value: string;
  datePickerAriaLabel: string;
  onChange: (value: string) => void;
};

/** Carbon date picker with Tabler calendar in the icon slot (matches bank transactions toolbar). */
function AccountingSettingsDateField({
  label,
  value,
  datePickerAriaLabel,
  onChange,
}: AccountingSettingsDateFieldProps) {
  const [iconSlot, setIconSlot] = useState<HTMLElement | null>(null);
  const captureField = useCallback((field: HTMLDivElement | null) => {
    const nextIconSlot =
      field?.querySelector<HTMLElement>('[data-role="input-icon-toggle"]') ?? null;
    setIconSlot((current) => (current === nextIconSlot ? current : nextIconSlot));
  }, []);

  return (
    <div ref={captureField} className="accounting-settings-spike__date-field">
      <DateInput
        label={label}
        value={value}
        dateFormatOverride="dd/MM/yyyy"
        size="small"
        datePickerAriaLabel={datePickerAriaLabel}
        onChange={(event) => onChange(event.target.value.formattedValue)}
      />
      {iconSlot
        ? createPortal(<ShellIcon icon={IconCalendar} size={16} />, iconSlot)
        : null}
    </div>
  );
}

/**
 * Real settings spike for flat nav (Accounting Transformation / sole-trader client).
 * Cards follow For you / priority-pod structure: heading → body → footer actions.
 */
export default function AccountingSettingsSpikePage() {
  const { enabled: autoCategorisation, setEnabled: setAutoCategorisation } =
    useAutoCategorisationPreference(true);
  const [stripeConnected, setStripeConnected] = useState(false);
  const [savedStartDate, setSavedStartDate] = useState<string>(
    ACCOUNTING_SETTINGS_START_DATE.initialValue,
  );
  const [startDate, setStartDate] = useState<string>(
    ACCOUNTING_SETTINGS_START_DATE.initialValue,
  );
  const startDateDirty = startDate !== savedStartDate;
  const [infoDialog, setInfoDialog] = useState<AccountingSettingsInfoDialog>(null);

  const cisGated =
    ACCOUNTING_SETTINGS_PLAN.id === "free" && ACCOUNTING_SETTINGS_CIS.gatedOnFree;

  return (
    <div className="product-shell-page settings-page accounting-settings-spike">
      <header className="accounting-settings-spike__header">
        <Typography variant="h1" as="h1" mb={1}>
          Settings
        </Typography>
        <Typography variant="p" as="p" m={0} tint="alt">
          Your plan, business details, and connections.
        </Typography>
      </header>

      <div className="accounting-settings-spike__stack">
        <section
          className="accounting-settings-spike__section accounting-settings-spike__section--plan"
          aria-labelledby="accounting-settings-plan-heading"
        >
          <div className="accounting-settings-spike__plan-top">
            <div className="accounting-settings-spike__heading">
              <div className="accounting-settings-spike__title-row">
                <Typography id="accounting-settings-plan-heading" variant="section-heading" as="h2" mb={0}>
                  Your plan
                </Typography>
                <Pill
                  data-role="agent-hub-priority-pill"
                  pillRole="status"
                  size="S"
                  colorVariant="neutral"
                >
                  {ACCOUNTING_SETTINGS_PLAN.name}
                </Pill>
              </div>
              <Typography
                variant="p"
                as="p"
                tint="alt"
                m={0}
                className="accounting-settings-spike__section-intro"
              >
                {ACCOUNTING_SETTINGS_PLAN.summary}
              </Typography>
            </div>
            <SettingsPlanPromoVisual />
          </div>
          <Typography variant="strong" as="p" mb={0}>
            Upgrade includes
          </Typography>
          <ul className="accounting-settings-spike__benefits">
            {ACCOUNTING_SETTINGS_PLAN.benefits.map((benefit) => (
              <li key={benefit}>
                <Typography
                  variant="p"
                  as="span"
                  m={0}
                  className="accounting-settings-spike__section-intro"
                >
                  {benefit}
                </Typography>
              </li>
            ))}
          </ul>
          <div className="accounting-settings-spike__footer">
            <div className="accounting-settings-spike__footer-actions">
              <ButtonNext
                variant="default"
                variantType="secondary"
                size="medium"
                onClick={() => setInfoDialog("upgrade")}
              >
                {ACCOUNTING_SETTINGS_PROMO.ctaLabel}
                <ShellIcon icon={IconArrowRight} size={14} />
              </ButtonNext>
            </div>
          </div>
        </section>

        <section
          className="accounting-settings-spike__section"
          aria-labelledby="accounting-settings-business-heading"
        >
          <div className="accounting-settings-spike__heading">
            <div className="accounting-settings-spike__title-row">
              <Typography id="accounting-settings-business-heading" variant="section-heading" as="h2" mb={0}>
                Business type
              </Typography>
            </div>
            <Typography
              variant="p"
              as="p"
              tint="alt"
              m={0}
              className="accounting-settings-spike__section-intro"
            >
              {ACCOUNTING_SETTINGS_BUSINESS.typeDescription}
            </Typography>
          </div>
          <div className="accounting-settings-spike__footer">
            <div className="accounting-settings-spike__footer-actions">
              <ButtonNext
                variant="default"
                variantType="secondary"
                size="medium"
                onClick={() => setInfoDialog("switch-type")}
              >
                {ACCOUNTING_SETTINGS_BUSINESS.switchLabel}
              </ButtonNext>
            </div>
          </div>
        </section>

        <section
          className="accounting-settings-spike__section"
          aria-labelledby="accounting-settings-auto-cat-heading"
        >
          <div className="accounting-settings-spike__heading">
            <div className="accounting-settings-spike__title-row">
              <Typography id="accounting-settings-auto-cat-heading" variant="section-heading" as="h2" mb={0}>
                Auto categorisation
              </Typography>
            </div>
            <Typography
              variant="p"
              as="p"
              tint="alt"
              m={0}
              className="accounting-settings-spike__section-intro"
            >
              {ACCOUNTING_SETTINGS_AUTO_CATEGORISATION.hint}
            </Typography>
          </div>
          <div className="accounting-settings-spike__inline-control">
            <Switch
              id="settings-auto-categorisation"
              name="settings-auto-categorisation"
              size="small"
              labelInline
              checked={autoCategorisation}
              onChange={() => setAutoCategorisation((previous) => !previous)}
              label="Enabled"
              aria-describedby="accounting-settings-auto-cat-heading"
            />
          </div>
        </section>

        <section
          className="accounting-settings-spike__section"
          aria-labelledby="accounting-settings-start-date-heading"
        >
          <div className="accounting-settings-spike__heading">
            <div className="accounting-settings-spike__title-row">
              <Typography id="accounting-settings-start-date-heading" variant="section-heading" as="h2" mb={0}>
                {ACCOUNTING_SETTINGS_START_DATE.label}
              </Typography>
            </div>
            <Typography
              variant="p"
              as="p"
              tint="alt"
              m={0}
              className="accounting-settings-spike__section-intro"
            >
              {ACCOUNTING_SETTINGS_START_DATE.helper}
            </Typography>
          </div>
          <AccountingSettingsDateField
            label="Date"
            value={startDate}
            datePickerAriaLabel={ACCOUNTING_SETTINGS_START_DATE.label}
            onChange={setStartDate}
          />
          <div className="accounting-settings-spike__footer">
            <div className="accounting-settings-spike__footer-actions">
              <ButtonNext
                variant="default"
                variantType="secondary"
                size="medium"
                disabled={!startDateDirty}
                onClick={() => setSavedStartDate(startDate)}
              >
                Save
              </ButtonNext>
            </div>
          </div>
        </section>

        <section
          className="accounting-settings-spike__section"
          aria-labelledby="accounting-settings-stripe-heading"
        >
          <div className="accounting-settings-spike__heading">
            <div className="accounting-settings-spike__title-row">
              <Typography id="accounting-settings-stripe-heading" variant="section-heading" as="h2" mb={0}>
                {ACCOUNTING_SETTINGS_STRIPE.title}
              </Typography>
              {stripeConnected ? (
                <Pill
                  data-role="agent-hub-priority-pill"
                  pillRole="status"
                  size="S"
                  colorVariant="neutral"
                >
                  {ACCOUNTING_SETTINGS_STRIPE.connectedLabel}
                </Pill>
              ) : null}
            </div>
            <Typography
              variant="p"
              as="p"
              tint="alt"
              m={0}
              className="accounting-settings-spike__section-intro"
            >
              {ACCOUNTING_SETTINGS_STRIPE.summary}
            </Typography>
          </div>
          <ul className="accounting-settings-spike__benefits">
            {ACCOUNTING_SETTINGS_STRIPE.benefits.map((benefit) => (
              <li key={benefit}>
                <Typography
                  variant="p"
                  as="span"
                  m={0}
                  className="accounting-settings-spike__section-intro"
                >
                  {benefit}
                </Typography>
              </li>
            ))}
          </ul>
          <div className="accounting-settings-spike__footer">
            <div className="accounting-settings-spike__footer-actions">
              <Link onClick={() => setInfoDialog("stripe")}>
                {ACCOUNTING_SETTINGS_STRIPE.learnMoreLabel}
              </Link>
              <ButtonNext
                variant="default"
                variantType="secondary"
                size="medium"
                onClick={() => setStripeConnected((previous) => !previous)}
              >
                {stripeConnected
                  ? ACCOUNTING_SETTINGS_STRIPE.disconnectLabel
                  : ACCOUNTING_SETTINGS_STRIPE.connectLabel}
              </ButtonNext>
            </div>
          </div>
        </section>

        <section
          className={[
            "accounting-settings-spike__section",
            cisGated ? "accounting-settings-spike__section--gated" : null,
          ]
            .filter(Boolean)
            .join(" ")}
          aria-labelledby="accounting-settings-cis-heading"
          aria-disabled={cisGated || undefined}
        >
          <div className="accounting-settings-spike__heading">
            <div className="accounting-settings-spike__title-row">
              <Typography id="accounting-settings-cis-heading" variant="section-heading" as="h2" mb={0}>
                {ACCOUNTING_SETTINGS_CIS.title}
              </Typography>
            </div>
            <Typography
              variant="p"
              as="p"
              tint="alt"
              m={0}
              className="accounting-settings-spike__section-intro"
            >
              {ACCOUNTING_SETTINGS_CIS.summary}
            </Typography>
          </div>

          {cisGated ? (
            <Typography variant="p" as="p" className="accounting-settings-spike__gate-note">
              {ACCOUNTING_SETTINGS_CIS.gateLabel}
            </Typography>
          ) : null}

          <ul className="accounting-settings-spike__benefits">
            {ACCOUNTING_SETTINGS_CIS.benefits.map((benefit) => (
              <li key={benefit}>
                <Typography
                  variant="p"
                  as="span"
                  m={0}
                  className="accounting-settings-spike__section-intro"
                >
                  {benefit}
                </Typography>
              </li>
            ))}
          </ul>

          <div className="accounting-settings-spike__footer">
            <div className="accounting-settings-spike__footer-actions">
              <Link onClick={() => setInfoDialog("cis")}>
                {ACCOUNTING_SETTINGS_CIS.learnMoreLabel}
              </Link>
              {cisGated ? (
                <ButtonNext
                  variant="default"
                  variantType="secondary"
                  size="medium"
                  onClick={() => setInfoDialog("upgrade")}
                >
                  {ACCOUNTING_SETTINGS_CIS.upgradeLabel}
                </ButtonNext>
              ) : (
                <ButtonNext
                  variant="default"
                  variantType="secondary"
                  size="medium"
                  onClick={() => undefined}
                >
                  {ACCOUNTING_SETTINGS_CIS.enableLabel}
                </ButtonNext>
              )}
            </div>
          </div>
        </section>

        <section
          className="accounting-settings-spike__section accounting-settings-spike__section--navigation"
          aria-labelledby="accounting-settings-navigation-heading"
        >
          <div className="accounting-settings-spike__heading">
            <Typography id="accounting-settings-navigation-heading" variant="section-heading" as="h2" mb={0}>
              Navigation
            </Typography>
          </div>
          <NavigationTabsConfigureSettings headingLevel="subsection" />
          <NavigationTabAppearanceSettings
            heading="Navigation tab experience"
            headingLevel="subsection"
          />
          <CopilotAppearanceSettings headingLevel="subsection" />
        </section>
      </div>

      <AccountingSettingsSpikeDialogs
        active={infoDialog}
        onClose={() => setInfoDialog(null)}
        copy={{
          upgrade: ACCOUNTING_SETTINGS_UPGRADE_DIALOG,
          business: ACCOUNTING_SETTINGS_BUSINESS,
          stripe: ACCOUNTING_SETTINGS_STRIPE,
          cis: ACCOUNTING_SETTINGS_CIS,
        }}
      />
    </div>
  );
}
