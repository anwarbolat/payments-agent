import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Message from "carbon-react/lib/components/message";
import {
  IconArrowBackUp,
  IconArrowDownLeft,
  IconArrowUpRight,
  IconArrowsExchange,
  IconAdjustmentsHorizontal,
  IconDotsVertical,
  IconEye,
  IconEyeOff,
  IconFileImport,
  IconRefresh,
  IconSettings,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import {
  BANK_ACCOUNT_TABS,
  BANK_CATEGORY_OPTIONS,
  BANK_CONTACT_OPTIONS,
  BANK_VAT_RATE_OPTIONS,
  type BankAccountTabId,
  type BankAccountDetail,
  type BankTransactionVatRate,
  getAccountReconnectWarning,
} from "../../data/bankAccountsData";
import BankAccountSummary from "../../components/bank-account/BankAccountSummary";
import BankReconnectWarning from "../../components/bank-account/BankReconnectWarning";
import BankInstitutionLogo from "../../components/bank-account/BankInstitutionLogo";
import BankTransactionTable from "../../components/bank-account/BankTransactionTable";
import BankTransactionToolbar from "../../components/bank-account/BankTransactionToolbar";
import type { BankTransactionColumnId } from "../../components/bank-account/bankTransactionColumns";
import BulkActionsBar, {
  type BulkAction,
  type BulkEditField,
} from "../../components/bulk-actions/BulkActionsBar";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { useBankTransactions } from "../../context/BankTransactionsContext";
import { useReconnectMessageVisibility } from "../../hooks/useReconnectMessageVisibility";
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
function isBankAccountTabId(value: string | null): value is BankAccountTabId {
  return BANK_ACCOUNT_TABS.some((tab) => tab.id === value);
}

export default function BankAccountsScreen({ title, account }: BankAccountsScreenProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const searchFromUrl = searchParams.get("q") ?? "";
  const [activeTab, setActiveTab] = useState<BankAccountTabId>(
    isBankAccountTabId(tabFromUrl) ? tabFromUrl : "pending",
  );
  const {
    transactions: sharedTransactions,
    postTransaction,
    setTransactionsStatus,
    undoTransaction,
    updateTransactions,
  } = useBankTransactions();
  const { showReconnectMessage, toggleReconnectMessage } = useReconnectMessageVisibility();
  const [searchQuery, setSearchQuery] = useState(searchFromUrl);
  const [filters, setFilters] = useState(
    () => createEmptyBankTransactionFilters(),
  );
  const [hiddenColumns, setHiddenColumns] = useState<ReadonlySet<BankTransactionColumnId>>(
    () => new Set(),
  );
  const [isHeaderActionsOpen, setIsHeaderActionsOpen] = useState(false);
  const [selectedTransactionIds, setSelectedTransactionIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [selectionContext, setSelectionContext] = useState({
    allTransactionIds: [] as string[],
    visibleTransactionIds: [] as string[],
  });
  const [bulkActionFeedback, setBulkActionFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isBankAccountTabId(tabFromUrl)) setActiveTab(tabFromUrl);
    setSearchQuery(searchFromUrl);
  }, [searchFromUrl, tabFromUrl]);

  const handleToggleReconnectMessage = useCallback(() => {
    toggleReconnectMessage();
    setIsHeaderActionsOpen(false);
  }, [toggleReconnectMessage]);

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
  const postedTransactionCount = transactions.filter(
    (transaction) => transaction.status === "matched",
  ).length;

  const activeSection = BANK_ACCOUNT_TABS.find((tab) => tab.id === activeTab)
    ?? BANK_ACCOUNT_TABS[0];

  const institutionDomains = account?.institutionDomains?.length
    ? account.institutionDomains
    : account?.institutionDomain
      ? [account.institutionDomain]
      : [];

  const handleActiveTabChange = useCallback((nextTab: BankAccountTabId) => {
    setActiveTab(nextTab);
    setSearchQuery("");
    setFilters(createEmptyBankTransactionFilters());
    setSelectedTransactionIds(new Set());
    setBulkActionFeedback(null);
  }, []);

  const updateSelectionContext = useCallback((nextContext: {
    allTransactionIds: string[];
    visibleTransactionIds: string[];
  }) => {
    setSelectionContext((current) => {
      const currentAll = current.allTransactionIds.join("|");
      const currentVisible = current.visibleTransactionIds.join("|");
      const nextAll = nextContext.allTransactionIds.join("|");
      const nextVisible = nextContext.visibleTransactionIds.join("|");
      return currentAll === nextAll && currentVisible === nextVisible
        ? current
        : nextContext;
    });
  }, []);

  const setTransactionsSelected = useCallback((transactionIds: readonly string[]) => {
    setSelectedTransactionIds(new Set(transactionIds));
  }, []);

  const focusSelectionControl = useCallback((controlId: string) => {
    window.requestAnimationFrame(() => document.getElementById(controlId)?.focus());
  }, []);

  const clearBulkSelection = useCallback(() => {
    setSelectedTransactionIds(new Set());
    setBulkActionFeedback(null);
    if (account) focusSelectionControl(`bank-select-all-${account.id}`);
  }, [account, focusSelectionControl]);

  const selectedIds = useMemo(
    () => [...selectedTransactionIds],
    [selectedTransactionIds],
  );
  const bulkActionsActive = selectedTransactionIds.size > 0;
  const bulkEditValues = useMemo(() => {
    const selectedTransactions = transactions.filter(({ id }) => (
      selectedTransactionIds.has(id)
    ));
    const sharedValue = (values: Array<string | undefined>) => {
      const firstValue = values[0] ?? "";
      return values.length > 0 && values.every((value) => (value ?? "") === firstValue)
        ? firstValue
        : "";
    };

    return {
      contact: sharedValue(selectedTransactions.map(({ contact }) => contact)),
      category: sharedValue(selectedTransactions.map(({ category }) => category)),
      vatRate: sharedValue(selectedTransactions.map(({ vatRate }) => vatRate)),
    };
  }, [selectedTransactionIds, transactions]);
  const allItemsSelected = selectionContext.allTransactionIds.length > 0
    && selectionContext.allTransactionIds.every((id) => selectedTransactionIds.has(id));
  const allPageItemsSelected = selectionContext.visibleTransactionIds.length > 0
    && selectionContext.visibleTransactionIds.every((id) => selectedTransactionIds.has(id));
  const hasPagination = selectionContext.visibleTransactionIds.length
    < selectionContext.allTransactionIds.length;

  const finishBulkAction = useCallback((message: string) => {
    setSelectedTransactionIds(new Set());
    setBulkActionFeedback(message);
    if (account) focusSelectionControl(`bank-select-all-${account.id}`);
  }, [account, focusSelectionControl]);

  const bulkActions = useMemo<BulkAction[]>(() => {
    if (activeTab === "pending") {
      return [
        {
          id: "post",
          label: "Post",
          variantType: "primary",
          onClick: () => {
            // PROTOTYPE: the bulk endpoint would validate every row server-side.
            selectedIds.forEach((transactionId) => {
              const transaction = transactions.find((item) => item.id === transactionId);
              if (!transaction) return;
              postTransaction(transactionId, {
                defaultProcessingMode: transaction.defaultProcessingMode ?? "create",
                contact: transaction.contact,
                category: transaction.category,
                vatRate: transaction.vatRate,
              });
            });
            finishBulkAction(`${selectedIds.length} transactions posted successfully.`);
          },
        },
        {
          id: "exclude",
          label: "Exclude",
          variantType: "secondary",
          onClick: () => {
            setTransactionsStatus(selectedIds, "excluded");
            finishBulkAction(`${selectedIds.length} transactions excluded successfully.`);
          },
        },
      ];
    }

    return [{
      id: "restore",
      label: activeTab === "posted" ? "Undo" : "Restore",
      icon: IconArrowBackUp,
      variantType: "secondary",
      onClick: () => {
        setTransactionsStatus(selectedIds, "unprocessed");
        finishBulkAction(
          activeTab === "posted"
            ? `${selectedIds.length} posted transactions returned to Pending.`
            : `${selectedIds.length} excluded transactions restored to Pending.`,
        );
      },
    }];
  }, [
    activeTab,
    finishBulkAction,
    postTransaction,
    selectedIds,
    setTransactionsStatus,
    transactions,
  ]);

  const bulkEditFields = useMemo<BulkEditField[]>(() => (
    activeTab === "pending"
      ? [
          {
            id: "contact",
            label: "Contact",
            value: bulkEditValues.contact,
            options: BANK_CONTACT_OPTIONS,
            onChange: (value: string) => updateTransactions(selectedIds, { contact: value }),
          },
          {
            id: "category",
            label: "Category",
            value: bulkEditValues.category,
            options: BANK_CATEGORY_OPTIONS,
            onChange: (value: string) => updateTransactions(selectedIds, { category: value }),
          },
          {
            id: "vat-rate",
            label: "VAT rate",
            value: bulkEditValues.vatRate,
            options: BANK_VAT_RATE_OPTIONS,
            onChange: (value: string) => updateTransactions(selectedIds, {
              vatRate: value as BankTransactionVatRate,
            }),
          },
        ]
      : []
  ), [
    activeTab,
    bulkEditValues,
    selectedIds,
    updateTransactions,
  ]);

  const reconnectWarning = currentAccount
    ? getAccountReconnectWarning(currentAccount)
    : undefined;
  const showReconnectBanner = Boolean(reconnectWarning && showReconnectMessage);
  const showCopilotBannerInFigures = Boolean(
    currentAccount && pendingTransactionCount > 0,
  );

  return (
    <div className="bank-accounts-page bank-accounts-page--v1" aria-label={title}>
      {showReconnectBanner ? (
        <BankReconnectWarning warning={reconnectWarning!} variant="banner" />
      ) : null}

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
                    <ShellIcon icon={IconDotsVertical} size={20} />
                  </button>
                );
              }}
            >
              {/* PROTOTYPE: wire these menu items to their product flows. */}
              <ActionPopoverItem onClick={() => undefined}>
                {bankActionLabel(IconRefresh, "Refresh feed")}
              </ActionPopoverItem>
              {reconnectWarning ? (
                <ActionPopoverItem onClick={handleToggleReconnectMessage}>
                  {bankActionLabel(
                    showReconnectMessage ? IconEyeOff : IconEye,
                    showReconnectMessage
                      ? "Hide reconnect message"
                      : "Show reconnect message",
                  )}
                </ActionPopoverItem>
              ) : null}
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
              <ActionPopoverDivider />
              <ActionPopoverItem
                onClick={() => {
                  setIsHeaderActionsOpen(false);
                  navigate(`${PRODUCT_SHELL_ROUTES.connections}#copilot-control`);
                }}
              >
                {bankActionLabel(IconAdjustmentsHorizontal, "Set Copilot Control")}
              </ActionPopoverItem>
              <ActionPopoverItem
                onClick={() => {
                  setIsHeaderActionsOpen(false);
                  navigate(PRODUCT_SHELL_ROUTES.connections);
                }}
              >
                {bankActionLabel(IconSettings, "Banking settings")}
              </ActionPopoverItem>
            </ActionPopover>
          </div>
        ) : null}
      </header>

      {currentAccount ? (
        <BankAccountSummary
          account={currentAccount}
          variant="balances"
          copilotRemainingCount={pendingTransactionCount}
          copilotProcessedCount={postedTransactionCount}
          reconnectWarningAtPageTop={showReconnectBanner}
          showReconnectWarning={showReconnectMessage}
          copilotBannerInFigures={showCopilotBannerInFigures}
        />
      ) : null}

      <div className="bank-accounts-page__tabs">
        <div className="bank-accounts-page__tabs-bar">
          {bulkActionsActive ? (
            <BulkActionsBar
              actions={bulkActions}
              editFields={bulkEditFields}
              allItemsSelected={allItemsSelected}
              allPageItemsSelected={allPageItemsSelected}
              hasPagination={hasPagination}
              pageItemCount={selectionContext.visibleTransactionIds.length}
              selectedCount={selectedTransactionIds.size}
              totalCount={selectionContext.allTransactionIds.length}
              onClearSelection={clearBulkSelection}
              onClose={clearBulkSelection}
              onSelectAllItems={() => setTransactionsSelected(
                selectionContext.allTransactionIds,
              )}
              onSelectPageItems={() => setTransactionsSelected(
                selectionContext.visibleTransactionIds,
              )}
            />
          ) : (
            <>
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
                      onClick={() => handleActiveTabChange(tab.id)}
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
            </>
          )}
        </div>

        {bulkActionFeedback ? (
          <div className="bank-accounts-page__bulk-feedback">
            <Message
              open
              size="medium"
              variant="success-subtle"
              title={bulkActionFeedback}
              closeButtonAriaLabel="Dismiss bulk action message"
              onDismiss={() => setBulkActionFeedback(null)}
            />
          </div>
        ) : null}

        <div
          className="bank-accounts-page__panel"
          id={activeSection.panelId}
          role="region"
          aria-label={`${activeSection.label} transactions`}
        >
          {currentAccount ? (
            <BankTransactionTable
              key={`${activeTab}:${bulkActionsActive}:${searchQuery}:${JSON.stringify(filters)}`}
              account={currentAccount}
              activeTab={activeTab}
              isVisible
              searchQuery={searchQuery}
              filters={filters}
              hiddenColumns={hiddenColumns}
              selectionAlwaysVisible
              selectionModeActive={bulkActionsActive}
              selectedTransactionIds={selectedTransactionIds}
              onTransactionSelectionChange={(transaction, selected) => {
                setSelectedTransactionIds((current) => {
                  const next = new Set(current);
                  if (selected) next.add(transaction.id);
                  else next.delete(transaction.id);
                  return next;
                });
                setBulkActionFeedback(null);
                focusSelectionControl(`bank-transaction-${transaction.id}-checkbox`);
              }}
              onVisibleTransactionSelectionChange={(visibleTransactions, selected) => {
                setSelectedTransactionIds((current) => {
                  const next = new Set(current);
                  visibleTransactions.forEach((transaction) => {
                    if (selected) next.add(transaction.id);
                    else next.delete(transaction.id);
                  });
                  return next;
                });
                setBulkActionFeedback(null);
                focusSelectionControl(`bank-select-all-${currentAccount.id}`);
              }}
              onSelectionContextChange={updateSelectionContext}
              onTransactionPosted={(transactionId, updates) => {
                postTransaction(transactionId, updates);
              }}
              onTransactionExcluded={(transactionId) => {
                setTransactionsStatus([transactionId], "excluded");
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
