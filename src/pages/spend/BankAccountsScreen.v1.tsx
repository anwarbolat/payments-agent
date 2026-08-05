import { useEffect, useMemo, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconRefresh } from "@tabler/icons-react";
import {
  BANK_ACCOUNT_TABS,
  getBankTransactionDisplayCategory,
  postBankTransaction,
  undoPostedBankTransaction,
  type BankAccountTabId,
  type BankAccountDetail,
} from "../../data/bankAccountsData";
import BankAccountSummary from "../../components/bank-account/BankAccountSummary";
import BankInstitutionLogo from "../../components/bank-account/BankInstitutionLogo";
import BankTransactionTable from "../../components/bank-account/BankTransactionTable";
import BankTransactionToolbar, {
  type BankTransactionDirectionFilter,
} from "../../components/bank-account/BankTransactionToolbar";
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

function tabStatus(activeTab: BankAccountTabId) {
  if (activeTab === "pending") return "unprocessed";
  if (activeTab === "posted") return "matched";
  return "excluded";
}

/**
 * Shared Bank Accounts chrome. Landing and account-detail routes both pass a
 * BankAccountDetail so tabs, summary, and transaction actions stay identical.
 */
export default function BankAccountsScreen({ title, account }: BankAccountsScreenProps) {
  const [activeTab, setActiveTab] = useState<BankAccountTabId>("pending");
  const [transactions, setTransactions] = useState(account?.transactions ?? []);
  const [searchQuery, setSearchQuery] = useState("");
  const [directionFilter, setDirectionFilter] = useState<BankTransactionDirectionFilter>("all");
  const [selectedCategories, setSelectedCategories] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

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

  const categoryOptions = useMemo(() => {
    const status = tabStatus(activeTab);
    const categories = new Set<string>();
    transactions.forEach((transaction) => {
      if (transaction.status !== status) return;
      categories.add(getBankTransactionDisplayCategory(transaction));
    });
    return Array.from(categories).sort((left, right) => (
      left.localeCompare(right, "en-GB", { sensitivity: "base" })
    ));
  }, [transactions, activeTab]);

  const categoryOptionsKey = categoryOptions.join("|");

  useEffect(() => {
    setSearchQuery("");
    setDirectionFilter("all");
  }, [activeTab, account?.id]);

  useEffect(() => {
    setSelectedCategories(new Set(categoryOptions));
  }, [categoryOptionsKey, categoryOptions]);

  const allCategoriesSelected = categoryOptions.length > 0
    && categoryOptions.every((category) => selectedCategories.has(category));

  const toggleCategory = (category: string) => {
    setSelectedCategories((current) => {
      const next = new Set(current);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  };

  return (
    <div className="bank-accounts-page bank-accounts-page--v1" aria-label={title}>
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

      {currentAccount ? (
        <BankAccountSummary
          account={currentAccount}
          variant="balances"
          copilotRemainingCount={
            pendingTransactionCount > 0 ? pendingTransactionCount : undefined
          }
        />
      ) : null}

      <div className="bank-accounts-page__tabs">
        <div className="bank-accounts-page__tabs-bar">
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

          {currentAccount ? (
            <BankTransactionToolbar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              directionFilter={directionFilter}
              onDirectionChange={setDirectionFilter}
              categoryOptions={categoryOptions}
              selectedCategories={selectedCategories}
              onToggleCategory={toggleCategory}
            />
          ) : null}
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
              searchQuery={searchQuery}
              directionFilter={directionFilter}
              selectedCategories={
                allCategoriesSelected ? null : selectedCategories
              }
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
