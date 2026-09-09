import { useState, type ComponentProps } from "react";
import { IconPlugOff, IconPlus, IconRefresh, type Icon as TablerIcon } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Dialog from "carbon-react/lib/components/dialog";
import Tooltip from "carbon-react/lib/components/tooltip";
import Typography from "carbon-react/lib/components/typography";
import BankInstitutionLogo from "../../components/bank-account/BankInstitutionLogo";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { formatBankConnectionDetail } from "../../data/connectionsPageData";
import { useConnectedBankAccounts } from "../../hooks/useConnectedBankAccounts";
import "../spend/bank-accounts.css";
import "./bank-settings.css";
import "./settings-page.css";

const ACCOUNT_ACTION_TOOLTIP_BG = "var(--colorsUtilityYin100, #000000)";
const ACCOUNT_ACTION_TOOLTIP_COLOR = "var(--colorsComponentsLeftnavWinterStandardContent, #ffffff)";

type AccountIconActionProps = {
  label: string;
  icon: TablerIcon;
  onClick: () => void;
  tooltipPosition?: ComponentProps<typeof Tooltip>["position"];
};

function AccountIconAction({
  label,
  icon,
  onClick,
  tooltipPosition = "top",
}: AccountIconActionProps) {
  return (
    <Tooltip
      message={label}
      position={tooltipPosition}
      bgColor={ACCOUNT_ACTION_TOOLTIP_BG}
      fontColor={ACCOUNT_ACTION_TOOLTIP_COLOR}
    >
      <button
        type="button"
        className="bank-settings__account-action"
        aria-label={label}
        onClick={onClick}
      >
        <ShellIcon icon={icon} size={16} />
      </button>
    </Tooltip>
  );
}

/** Bookkeeping → Banking settings. */
export default function BankAccountsSettingsPage() {
  const { accounts: connectedAccounts, disconnectAccount, refreshAccount } = useConnectedBankAccounts();
  const [addAccountOpen, setAddAccountOpen] = useState(false);

  return (
    <div className="product-shell-page settings-page bank-settings-page">
      <header className="bank-settings__header">
        <Typography variant="h1" as="h1" mb={1}>
          Banking
        </Typography>
        <Typography variant="p" as="p" m={0}>
          Connect and manage the bank accounts that feed transactions into Sage.
        </Typography>
      </header>

      <div className="bank-settings__content">
        <section className="bank-settings__section" aria-labelledby="bank-settings-accounts-heading">
          <div className="bank-settings__section-head">
            <div className="bank-settings__section-head-copy">
              <Typography id="bank-settings-accounts-heading" variant="h3" as="h2" mb={0}>
                Connected accounts
              </Typography>
              <Typography variant="p" as="p" m={0} className="bank-settings__section-intro">
                Connected banks that feed transactions into Sage.
              </Typography>
            </div>
            <ButtonNext
              variant="default"
              variantType="subtle"
              size="small"
              onClick={() => setAddAccountOpen(true)}
            >
              <ShellIcon icon={IconPlus} size={16} />
              Add account
            </ButtonNext>
          </div>

          {connectedAccounts.length > 0 ? (
            <ul className="bank-settings__accounts" aria-label="Connected bank accounts">
              {connectedAccounts.map((account) => (
                <li key={account.id} className="bank-settings__account">
                  <div className="bank-settings__account-identity">
                    <BankInstitutionLogo
                      className="bank-settings__account-logo"
                      institutionDomains={[account.institutionDomain]}
                      logoSize={40}
                    />
                    <div className="bank-settings__account-copy">
                      <Typography variant="strong" as="p" m={0}>
                        {account.name}
                      </Typography>
                      <Typography variant="p" as="p" m={0}>
                        {account.accountType} · {formatBankConnectionDetail(account)}
                      </Typography>
                      <Typography variant="p" as="p" m={0} className="bank-settings__account-sync">
                        Last synced {account.lastSyncedAt}
                      </Typography>
                    </div>
                  </div>
                  <div className="bank-settings__account-actions">
                    <AccountIconAction
                      label="Refresh"
                      icon={IconRefresh}
                      onClick={() => refreshAccount(account.id)}
                    />
                    <AccountIconAction
                      label="Disconnect"
                      icon={IconPlugOff}
                      onClick={() => disconnectAccount(account.id)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="bank-settings__accounts-empty">
              No bank accounts connected. Add an account to start importing transactions.
            </p>
          )}

        </section>
      </div>

      {addAccountOpen ? (
        <Dialog
          open
          size="small"
          title="Add a bank account"
          subtitle="Connect securely through your bank's sign-in."
          onCancel={() => setAddAccountOpen(false)}
          footer={(
            <ButtonNext variantType="primary" size="medium" onClick={() => setAddAccountOpen(false)}>
              Close
            </ButtonNext>
          )}
        >
          {/* PROTOTYPE: bank connection flow would open here — replace with real Open Banking handoff. */}
          <Typography variant="p" as="p" m={0}>
            Choose your bank, sign in, and select the accounts you want to feed into Sage.
          </Typography>
        </Dialog>
      ) : null}
    </div>
  );
}
