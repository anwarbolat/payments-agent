import { useEffect, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconRefresh } from "@tabler/icons-react";
import {
  BANK_ACCOUNT_TABS,
  postBankTransaction,
  undoPostedBankTransaction,
  type BankAccountTabId,
  type BankAccountDetail,
} from "../../data/bankAccountsData";
import BankAccountSummary from "../../components/bank-account/BankAccountSummary";
import BankInstitutionLogo from "../../components/bank-account/BankInstitutionLogo";
import BankTransactionTable from "../../components/bank-account/BankTransactionTable";
import ShellIcon from "../../components/product-shell/ShellIcon";
import "./bank-accounts.css";

type BankAccountsScreenProps = {
  /** Page heading — “Bank Accounts” or a specific account name. */
  title: string;
  account?: BankAccountDetail;
};

function accountSubtitle(account: BankAccountDetail) {
  if (account.connectedAccountCount && account.connectedAccountCount > 1) {
    return `${account.connectedAccountCount} connected accounts · Last synced ${account.lastSyncedAt}`;
  }

  return [
    account.accountNumber ? `Account ${account.accountNumber}` : null,
    account.sortCode ? `Sort code ${account.sortCode}` : null,
    `Last synced ${account.lastSyncedAt}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Shared Bank Accounts chrome. Landing and account-detail routes both pass a
 * BankAccountDetail so tabs, summary, and transaction actions stay identical.
 */
export default function BankAccountsScreen({ title, account }: BankAccountsScreenProps) {
  const [activeTab, setActiveTab] = useState<BankAccountTabId>("pending");
  const [transactions, setTransactions] = useState(account?.transactions ?? []);

  useEffect(() => {
    setTransactions(account?.transactions ?? []);
  }, [account]);

  const currentAccount = account ? { ...account, transactions } : undefined;
  const pendingTransactionCount = transactions.filter(
    (transaction) => transaction.status === "unprocessed",
  ).length;

  const activeSection = BANK_ACCOUNT_TABS.find((tab) => tab.id === activeTab)
    ?? BANK_ACCOUNT_TABS[0];

  const institutionDomains = account?.institutionDomains?.length
    ? account.institutionDomains
    : account?.institutionDomain
      ? [account.institutionDomain]
      : [];

  return (
    <div className="bank-accounts-page" aria-label={title}>
      <header className="bank-accounts-page__header">
        <div className="bank-accounts-page__heading">
          {institutionDomains.length ? (
            <BankInstitutionLogo institutionDomains={institutionDomains} />
          ) : null}
          <div className="bank-accounts-page__header-copy">
            <h1 className="bank-accounts-page__title">{title}</h1>
            {account ? (
              <p className="bank-accounts-page__subtitle">
                {accountSubtitle(account)}
              </p>
            ) : null}
          </div>
        </div>
        {account ? (
          <div className="bank-accounts-page__header-actions">
            {/* PROTOTYPE: connect this to the account refresh endpoint. */}
            <ButtonNext
              type="button"
              size="medium"
              variant="default"
              variantType="subtle"
              onClick={() => undefined}
            >
              <span className="bank-accounts-page__action-label">
                <ShellIcon icon={IconRefresh} size={16} />
                Refresh now
              </span>
            </ButtonNext>
            {/* PROTOTYPE: connect this to the new transaction flow. */}
            <ButtonNext
              type="button"
              buttonType="secondary"
              size="medium"
              onClick={() => undefined}
            >
              New
            </ButtonNext>
          </div>
        ) : null}
      </header>

      {currentAccount ? <BankAccountSummary account={currentAccount} /> : null}

      <div className="bank-accounts-page__tabs">
        <div
          className={`bank-account-status-control bank-account-status-control--${activeTab} bank-transaction-row__mode`}
          role="group"
          aria-label="Bank account sections"
        >
          {BANK_ACCOUNT_TABS.map((tab) => {
            const tabLabel = tab.id === "pending"
              ? `${tab.label} (${pendingTransactionCount})`
              : tab.label;

            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                aria-controls={tab.panelId}
                onClick={() => setActiveTab(tab.id)}
              >
                {tabLabel}
              </button>
            );
          })}
        </div>

        <div
          className="bank-accounts-page__panel"
          id={activeSection.panelId}
          role="region"
          aria-label={`${activeSection.label} transactions`}
        >
          {currentAccount ? (
            <BankTransactionTable
              key={activeTab}
              account={currentAccount}
              activeTab={activeTab}
              isVisible
              onTransactionPosted={(transactionId, updates) => {
                setTransactions((current) => (
                  postBankTransaction(current, transactionId, updates)
                ));
              }}
              onTransactionUndone={(transactionId) => {
                setTransactions((current) => (
                  undoPostedBankTransaction(current, transactionId)
                ));
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
