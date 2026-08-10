import { useEffect, useMemo, useState } from "react";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconArrowsExchange,
  IconBuildingBank,
  IconDots,
  IconFileImport,
  IconRefresh,
  IconUnlink,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import {
  BANK_ACCOUNT_TABS,
  type BankAccountTabId,
  type BankAccountDetail,
} from "../../data/bankAccountsData";
import BankAccountSummary from "../../components/bank-account/BankAccountSummary";
import BankInstitutionLogo from "../../components/bank-account/BankInstitutionLogo";
import BankTransactionTable from "../../components/bank-account/BankTransactionTable";
import BankTransactionToolbar from "../../components/bank-account/BankTransactionToolbar";
import type { BankTransactionColumnId } from "../../components/bank-account/bankTransactionColumns";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { useBankTransactions } from "../../context/BankTransactionsContext";
import { createEmptyBankTransactionFilters } from "../../utils/bankTransactionFilters";
import "./bank-accounts.css";

type BankAccountsScreenProps = {
  /** Page heading — “Bank Accounts” or a specific account name. */
  title: string;
  account?: BankAccountDetail;
};

/**
 * Carbon types ActionPopoverItem children as strings, but supports React nodes
 * at runtime. A shared icon slot keeps every banking action aligned.
 */
function bankActionLabel(icon: TablerIcon, label: string) {
  return (
    <span className="bank-accounts-page__header-actions-menu-item">
      <span aria-hidden>
        <ShellIcon icon={icon} size={16} />
      </span>
      {label}
    </span>
  ) as unknown as string;
}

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
  const {
    transactions: sharedTransactions,
    postTransaction,
    undoTransaction,
  } = useBankTransactions();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState(
    () => createEmptyBankTransactionFilters(),
  );
  const [hiddenColumns, setHiddenColumns] = useState<ReadonlySet<BankTransactionColumnId>>(
    () => new Set(),
  );
  const [isHeaderActionsOpen, setIsHeaderActionsOpen] = useState(false);

  const transactions = useMemo(() => {
    if (!account) return [];

    const sharedById = new Map(
      sharedTransactions.map((transaction) => [transaction.id, transaction]),
    );

    return account.transactions.map((transaction) => {
      const sharedTransaction = sharedById.get(transaction.id);
      if (!sharedTransaction) return transaction;

      return {
        ...transaction,
        ...sharedTransaction,
        ...(transaction.sourceAccountName
          ? { sourceAccountName: transaction.sourceAccountName }
          : {}),
      };
    });
  }, [account, sharedTransactions]);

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

  useEffect(() => {
    setSearchQuery("");
    setFilters(createEmptyBankTransactionFilters());
  }, [activeTab, account?.id]);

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
          <div
            className={`bank-accounts-page__header-actions${
              isHeaderActionsOpen ? " bank-accounts-page__header-actions--open" : ""
            }`}
          >
            <ActionPopover
              aria-label="Bank account actions"
              rightAlignMenu
              onOpen={() => setIsHeaderActionsOpen(true)}
              onClose={() => setIsHeaderActionsOpen(false)}
              renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
                const {
                  "aria-expanded": ariaExpanded,
                  "aria-haspopup": ariaHasPopup,
                  ...restAria
                } = ariaAttributes;

                return (
                  <button
                    type="button"
                    className="bank-accounts-page__header-actions-button"
                    tabIndex={tabIndex}
                    data-element={dataElement}
                    aria-haspopup={ariaHasPopup as "true"}
                    aria-expanded={ariaExpanded === "true"}
                    aria-label="Bank account actions"
                    {...restAria}
                  >
                    <ShellIcon icon={IconDots} size={20} />
                  </button>
                );
              }}
            >
              {/* PROTOTYPE: wire these menu items to their product flows. */}
              <ActionPopoverItem onClick={() => undefined}>
                {bankActionLabel(IconRefresh, "Refresh feed")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {bankActionLabel(IconUnlink, "Disconnect bank")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {bankActionLabel(IconBuildingBank, "Add an Account")}
              </ActionPopoverItem>
              <ActionPopoverDivider />
              <ActionPopoverItem onClick={() => undefined}>
                {bankActionLabel(IconArrowDownLeft, "New money in")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {bankActionLabel(IconArrowUpRight, "New money out")}
              </ActionPopoverItem>
              <ActionPopoverItem onClick={() => undefined}>
                {bankActionLabel(IconArrowsExchange, "New transfer")}
              </ActionPopoverItem>
              <ActionPopoverDivider />
              <ActionPopoverItem onClick={() => undefined}>
                {bankActionLabel(IconFileImport, "Import bank statement")}
              </ActionPopoverItem>
            </ActionPopover>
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
              activeTab={activeTab}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filters={filters}
              onFiltersChange={setFilters}
              hiddenColumns={hiddenColumns}
              onHiddenColumnsChange={setHiddenColumns}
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
              filters={filters}
              hiddenColumns={hiddenColumns}
              onTransactionPosted={(transactionId, updates) => {
                postTransaction(transactionId, updates);
              }}
              onTransactionUndone={(transactionId) => {
                undoTransaction(transactionId);
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
