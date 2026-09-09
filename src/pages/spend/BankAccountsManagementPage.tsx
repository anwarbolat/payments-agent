import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  IconPlugOff,
  IconPlugConnected,
  IconPlus,
  IconRefresh,
} from "@tabler/icons-react";
import BankInstitutionLogo from "../../components/bank-account/BankInstitutionLogo";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { BANKING_PAGES, type BankAccountDetail } from "../../data/bankAccountsData";
import { formatBankConnectionDetail } from "../../data/connectionsPageData";
import { useConnectedBankAccounts } from "../../hooks/useConnectedBankAccounts";
import "./bank-accounts-management.css";

type AccountCardProps = {
  account: BankAccountDetail;
  onNotice: (message: string) => void;
  showReauthentication?: boolean;
};

function AccountCard({ account, onNotice, showReauthentication = false }: AccountCardProps) {
  return (
    <li className="bank-management-account">
      <div className="bank-management-account__identity">
        <BankInstitutionLogo
          className="bank-management-account__logo"
          institutionDomains={[account.institutionDomain]}
          logoSize={48}
        />
        <div className="bank-management-account__identity-copy">
          <h2>{account.name}</h2>
          <div className="bank-management-account__details-row">
            <p className="bank-management-account__details">
              {account.accountType} · {formatBankConnectionDetail(account)}
            </p>
            {showReauthentication ? (
              <div className="bank-management-account__reauthentication">
                <div className="bank-management-account__reauthentication-copy">
                  <p className="bank-management-account__reauthentication-title">
                    Re-authentication needed
                  </p>
                  <span>8 days left</span>
                </div>
                <ButtonNext
                  size="small"
                  variant="default"
                  variantType="secondary"
                  onClick={() => onNotice(`Re-authentication opened for ${account.name}`)}
                >
                  Re-authenticate
                </ButtonNext>
              </div>
            ) : null}
          </div>
          <p className="bank-management-account__sync">
            Last synced {account.lastSyncedAt}
          </p>
        </div>
      </div>

      <div className="bank-management-account__actions">
        <button
          type="button"
          className="bank-management-account__icon-action"
          aria-label={`Disconnect ${account.name}`}
          title="Disconnect"
          onClick={() => onNotice(`Disconnect confirmation opened for ${account.name}`)}
        >
          <ShellIcon icon={IconPlugOff} size={16} />
        </button>
      </div>
    </li>
  );
}

function ConnectableAccountCard({ onConnect }: { onConnect: () => void }) {
  return (
    <li className="bank-management-account bank-management-account--connectable">
      <div className="bank-management-account__identity">
        <span className="bank-management-account__logo bank-management-account__logo--natwest" aria-hidden="true">
          NW
        </span>
        <div className="bank-management-account__identity-copy">
          <h2>NatWest Business Current</h2>
          <p className="bank-management-account__details">
            Current account · Account •••• 7350 · Sort code 60-16-13
          </p>
        </div>
      </div>

      <div className="bank-management-account__actions">
        <button
          type="button"
          className="bank-management-account__icon-action"
          aria-label="Connect NatWest Business Current"
          title="Connect"
          onClick={onConnect}
        >
          <ShellIcon icon={IconPlugConnected} size={16} />
        </button>
      </div>
    </li>
  );
}

/** Banking → Accounts — connected accounts and account-level actions. */
export default function BankAccountsManagementPage() {
  const { accounts, refreshAccount } = useConnectedBankAccounts();
  const [notice, setNotice] = useState("");

  const refreshAll = () => {
    accounts.forEach((account) => refreshAccount(account.id));
    setNotice("All accounts refreshed");
  };

  return (
    <div className="product-shell-page bank-management-page">
      <header className="bank-management-page__header">
        <div className="bank-management-page__heading">
          <p className="product-shell-page__eyebrow">{BANKING_PAGES.sectionLabel}</p>
          <h1 className="bank-management-page__title">{BANKING_PAGES.accountsTitle}</h1>
        </div>
        <div className="bank-management-page__header-actions">
          <button
            type="button"
            className="bank-management-page__refresh-button"
            aria-label="Refresh all accounts"
            title="Refresh all accounts"
            onClick={refreshAll}
          >
            <ShellIcon icon={IconRefresh} size={16} />
          </button>
          <ButtonNext
            size="small"
            variant="default"
            variantType="secondary"
            onClick={() => setNotice("Create bank account flow opened")}
          >
            <ShellIcon icon={IconPlus} size={16} />
            Create bank account
          </ButtonNext>
        </div>
      </header>

      <div className="bank-management-page__account-groups">
        {accounts.length ? (
          <section className="bank-management-page__account-group" aria-labelledby="connected-accounts-title">
            <h2 id="connected-accounts-title" className="bank-management-page__account-group-title">
              Connected
            </h2>
            <ul className="bank-management-page__accounts" aria-label="Connected bank accounts">
              {accounts.map((account, index) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onNotice={setNotice}
                  showReauthentication={index === 2}
                />
              ))}
            </ul>
          </section>
        ) : (
          <p className="bank-management-page__empty">No bank accounts are connected yet.</p>
        )}

        <section className="bank-management-page__account-group" aria-labelledby="not-connected-accounts-title">
          <h2 id="not-connected-accounts-title" className="bank-management-page__account-group-title">
            Not connected
          </h2>
          <ul className="bank-management-page__accounts" aria-label="Bank accounts available to connect">
            <ConnectableAccountCard
              onConnect={() => setNotice("Bank connection flow opened for NatWest Business Current")}
            />
          </ul>
        </section>
      </div>

      <p className="bank-management-page__notice" role="status" aria-live="polite">{notice}</p>
    </div>
  );
}
