import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Message from "carbon-react/lib/components/message";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  IconArrowBackUp,
  IconArrowDownLeft,
  IconArrowUpRight,
  IconArrowsExchange,
  IconAdjustmentsHorizontal,
  IconChevronDown,
  IconDots,
  IconEye,
  IconEyeOff,
  IconFileImport,
  IconRefresh,
  IconSettings,
  IconSparkles,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import {
  BANK_CATEGORY_OPTIONS,
  BANK_CONTACT_OPTIONS,
  BANK_ACCOUNT_TABS,
  BANK_VAT_RATE_OPTIONS,
  BANKING_PAGES,
  bankTransactionCopilotAssessment,
  type BankAccountTabId,
  type BankAccountDetail,
  type BankTransactionVatRate,
  getAccountReconnectWarning,
} from "../../data/bankAccountsData";
import BankAccountSummary from "../../components/bank-account/BankAccountSummary";
import { buildSeededBankReviewForTransaction } from "../../components/copilot-sidebar/workflows";
import BankCopilotSummaryBanner from "../../components/bank-account/BankCopilotSummaryBanner";
import BankReconnectWarning from "../../components/bank-account/BankReconnectWarning";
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
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import { createEmptyBankTransactionFilters } from "../../utils/bankTransactionFilters";
import "./bank-accounts.css";

const COPILOT_RECONCILIATION_PATTERNS = [
  {
    id: "marks-staff-welfare",
    title: "M&S is usually Staff welfare · Standard 20% VAT",
    evidence: "Based on 6 similar transactions",
  },
  {
    id: "barclays-bank-charges",
    title: "Barclays monthly account fees are usually Bank charges · No VAT",
    evidence: "Based on 6 monthly charges",
  },
  {
    id: "starling-transfers",
    title: "Transfers to Starling Business are usually internal transfers",
    evidence: "Based on 8 previous transfers",
  },
] as const;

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

/**
 * Shared Bank Accounts chrome. Landing and account-detail routes both pass a
 * BankAccountDetail so tabs, summary, and transaction actions stay identical.
 */
export default function BankAccountsScreen({ title, account }: BankAccountsScreenProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { startAgentHubTask } = useAskSageCopilot();
  const [activeTab, setActiveTab] = useState<BankAccountTabId>("pending");
  const [patternsExpanded, setPatternsExpanded] = useState(false);
  const [approvedPatternIds, setApprovedPatternIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const {
    transactions: sharedTransactions,
    postTransaction,
    setTransactionsStatus,
    undoTransaction,
    updateTransactions,
  } = useBankTransactions();
  const { showReconnectMessage, toggleReconnectMessage } = useReconnectMessageVisibility();
  const [searchQuery, setSearchQuery] = useState("");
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
  const [bulkEditDraft, setBulkEditDraft] = useState({
    contact: "",
    category: "",
    vatRate: "" as BankTransactionVatRate | "",
  });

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
  const readyToPostTransactionCount = transactions.filter(
    (transaction) => transaction.status === "unprocessed"
      && bankTransactionCopilotAssessment(transaction) != null,
  ).length;
  const unresolvedTransactionCount = pendingTransactionCount
    - readyToPostTransactionCount;
  const postedTransactionCount = transactions.filter(
    (transaction) => transaction.status === "matched",
  ).length;

  const activeSection = BANK_ACCOUNT_TABS.find((tab) => tab.id === activeTab)
    ?? BANK_ACCOUNT_TABS[0];

  const handleActiveTabChange = useCallback((nextTab: BankAccountTabId) => {
    setActiveTab(nextTab);
    setSearchQuery("");
    setFilters(createEmptyBankTransactionFilters());
    setSelectedTransactionIds(new Set());
    setBulkActionFeedback(null);
    setBulkEditDraft({ contact: "", category: "", vatRate: "" });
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

  const focusSelectionControl = useCallback((controlId: string) => {
    window.requestAnimationFrame(() => document.getElementById(controlId)?.focus());
  }, []);

  const clearBulkSelection = useCallback(() => {
    setSelectedTransactionIds(new Set());
    setBulkActionFeedback(null);
    setBulkEditDraft({ contact: "", category: "", vatRate: "" });
    if (account) focusSelectionControl(`bank-select-all-${account.id}`);
  }, [account, focusSelectionControl]);

  const selectedIds = useMemo(
    () => [...selectedTransactionIds],
    [selectedTransactionIds],
  );
  const bulkActionsActive = selectedTransactionIds.size > 0;
  const selectedTransactions = useMemo(
    () => transactions.filter(({ id }) => selectedTransactionIds.has(id)),
    [selectedTransactionIds, transactions],
  );
  const bulkEditableTransactions = useMemo(
    () => selectedTransactions.filter((transaction) => (
      transaction.status === "unprocessed"
      && bankTransactionCopilotAssessment(transaction) !== "Matched"
      && !transaction.matchedRecordReferences?.length
    )),
    [selectedTransactions],
  );
  const bulkIneligibleCount = selectedTransactions.length - bulkEditableTransactions.length;
  const hasBulkEditDraft = Boolean(
    bulkEditDraft.contact || bulkEditDraft.category || bulkEditDraft.vatRate,
  );
  const finishBulkAction = useCallback((message: string) => {
    setSelectedTransactionIds(new Set());
    setBulkActionFeedback(message);
    setBulkEditDraft({ contact: "", category: "", vatRate: "" });
    if (account) focusSelectionControl(`bank-select-all-${account.id}`);
  }, [account, focusSelectionControl]);

  const reviewSelectedWithCopilot = useCallback(() => {
    const now = new Date();
    const firstTransactionId = selectionContext.allTransactionIds.find(
      (transactionId) => selectedTransactionIds.has(transactionId),
    ) ?? selectedIds[0] ?? selectionContext.allTransactionIds[0];
    if (!firstTransactionId) {
      setBulkActionFeedback("There are no transactions to review.");
      return;
    }
    const reviewCount = selectedIds.length || 1;
    const seededState = firstTransactionId
      ? buildSeededBankReviewForTransaction(firstTransactionId) ?? undefined
      : undefined;
    startAgentHubTask(
      {
        id: "bank-copilot-bulk-review-" + now.getTime(),
        title: reviewCount === 1
          ? "1 bank transaction to review"
          : reviewCount + " selected bank transactions to review",
        timestamp: formatClockTime(now.getHours(), now.getMinutes()),
        lastMessage: "Ready to review with Copilot.",
        status: "attention",
        workflowPrompt: reviewCount === 1
          ? "Review this bank transaction with me"
          : "Review these " + reviewCount + " selected bank transactions with me",
        seededWorkflowId: "bank-transactions-review",
        seededState,
      },
      { returnPath: location.pathname + location.search },
    );
    navigate(PRODUCT_SHELL_ROUTES.businessFeed);
  }, [
    location.pathname,
    location.search,
    navigate,
    selectedIds,
    selectedTransactionIds,
    selectionContext.allTransactionIds,
    startAgentHubTask,
  ]);

  const bulkActions = useMemo<BulkAction[]>(() => {
    if (activeTab === "pending" || activeTab === "to-review") {
      const excludeAction: BulkAction = {
        id: "exclude",
        label: "Exclude",
        variantType: "secondary",
        onClick: () => {
          setTransactionsStatus(selectedIds, "excluded");
          finishBulkAction(selectedIds.length + " transactions excluded successfully.");
        },
      };

      if (activeTab === "to-review") return [excludeAction];

      return [
        excludeAction,
        {
          id: "post",
          label: "Post",
          variantType: "primary",
          onClick: () => {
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
            finishBulkAction(selectedIds.length + " transactions posted successfully.");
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
            ? selectedIds.length + " posted transactions returned to Pending."
            : selectedIds.length + " excluded transactions restored to Pending.",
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

  const bulkEditFields = useMemo<BulkEditField[]>(() => {
    const isReviewQueue = activeTab === "pending" || activeTab === "to-review";
    if (!isReviewQueue || bulkEditableTransactions.length === 0) return [];

    return [
      {
        id: "contact",
        label: "Contact",
        value: bulkEditDraft.contact,
        options: BANK_CONTACT_OPTIONS,
        onChange: (value: string) => setBulkEditDraft((current) => ({
          ...current,
          contact: value,
        })),
      },
      {
        id: "category",
        label: "Category",
        value: bulkEditDraft.category,
        options: BANK_CATEGORY_OPTIONS,
        onChange: (value: string) => setBulkEditDraft((current) => ({
          ...current,
          category: value,
        })),
      },
      {
        id: "vat-rate",
        label: "VAT rate",
        value: bulkEditDraft.vatRate,
        options: BANK_VAT_RATE_OPTIONS,
        onChange: (value: string) => setBulkEditDraft((current) => ({
          ...current,
          vatRate: value as BankTransactionVatRate,
        })),
      },
    ];
  }, [
    activeTab,
    bulkEditableTransactions,
    bulkEditDraft,
  ]);

  const bulkEditDescription = bulkIneligibleCount > 0
    ? `${bulkIneligibleCount} matched ${bulkIneligibleCount === 1 ? "transaction won’t" : "transactions won’t"} be changed.`
    : undefined;

  const applyBulkEdits = useCallback(() => {
    if (!hasBulkEditDraft || bulkEditableTransactions.length === 0) return;
    const editableIds = bulkEditableTransactions.map(({ id }) => id);
    updateTransactions(editableIds, {
      defaultProcessingMode: "create",
      ...(bulkEditDraft.contact ? { contact: bulkEditDraft.contact } : {}),
      ...(bulkEditDraft.category ? { category: bulkEditDraft.category } : {}),
      ...(bulkEditDraft.vatRate ? { vatRate: bulkEditDraft.vatRate } : {}),
    });
    setBulkEditDraft({ contact: "", category: "", vatRate: "" });
    setBulkActionFeedback(
      `Changes applied to ${editableIds.length} ${editableIds.length === 1 ? "transaction" : "transactions"}.`,
    );
  }, [bulkEditDraft, bulkEditableTransactions, hasBulkEditDraft, updateTransactions]);

  const reviewWithCopilotButton = (
    !bulkActionsActive
    && currentAccount
    && (activeTab === "pending" || activeTab === "to-review")
  ) ? (
    <ButtonNext
      className="bank-accounts-page__review-with-copilot"
      type="button"
      size="small"
      variant="default"
      variantType="secondary"
      onClick={reviewSelectedWithCopilot}
    >
      <span className="bank-accounts-page__review-with-copilot-label">
        <ShellIcon icon={IconSparkles} size={16} />
        Review with Copilot
      </span>
    </ButtonNext>
  ) : null;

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
          <div className="bank-accounts-page__header-copy">
            <p className="product-shell-page__eyebrow">{BANKING_PAGES.sectionLabel}</p>
            <h1 className="bank-accounts-page__title">{title}</h1>
            <p className="bank-accounts-page__subtitle">
              Review, match and manage transactions from your connected bank accounts.
            </p>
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
                  navigate(`${PRODUCT_SHELL_ROUTES.copilotAutomations}#copilot-control`);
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
        />
      ) : null}

      {currentAccount ? (
        <section
          className={patternsExpanded
            ? "bank-accounts-page__copilot-learning-tile bank-accounts-page__copilot-learning-tile--expanded"
            : "bank-accounts-page__copilot-learning-tile"}
          aria-labelledby="bank-copilot-learning-title"
        >
          <div className="bank-accounts-page__copilot-learning-copy">
            <h2 id="bank-copilot-learning-title">
              Copilot is learning from your banking history
            </h2>
            <p className="bank-accounts-page__copilot-learning-summary">
              <span>Last 30 days: 93% accuracy, up from 85%</span>
              <span
                className="bank-accounts-page__copilot-learning-separator"
                aria-hidden="true"
              />
              <span>79 of 85 suggestions posted unchanged</span>
            </p>
          </div>

          <div className="bank-accounts-page__copilot-learning-actions">
            <ButtonNext
              className="bank-accounts-page__copilot-learning-action"
              variantType="subtle"
              size="medium"
              onClick={() => navigate(PRODUCT_SHELL_ROUTES.bankingRules)}
            >
              Manage bank rules
            </ButtonNext>
            <ButtonNext
              className="bank-accounts-page__copilot-learning-action bank-account-summary__reconciliation-link"
              size="medium"
              variant="default"
              variantType="tertiary"
              aria-expanded={patternsExpanded}
              aria-controls="bank-copilot-learning-patterns"
              onClick={() => setPatternsExpanded((current) => !current)}
            >
              <span className="bank-accounts-page__copilot-pattern-toggle-label">
                <span>{patternsExpanded ? "Hide patterns" : "Review 3 patterns"}</span>
                <span
                  className="bank-accounts-page__copilot-pattern-toggle-sizer"
                  aria-hidden="true"
                >
                  Review 3 patterns
                </span>
              </span>
              <ShellIcon icon={IconChevronDown} size={16} />
            </ButtonNext>
          </div>

          {showCopilotBannerInFigures ? (
            <div className="bank-accounts-page__copilot-learning-automation" hidden>
              <BankCopilotSummaryBanner
                remainingCount={pendingTransactionCount}
                processedCount={postedTransactionCount}
                embedded
                hideIllustration
              />
            </div>
          ) : null}

          {patternsExpanded ? (
            <div
              id="bank-copilot-learning-patterns"
              className="bank-accounts-page__copilot-patterns"
            >
              <p className="bank-accounts-page__copilot-patterns-intro">
                Automate recurring transactions by approving these rules.
              </p>

              <div className="bank-accounts-page__copilot-pattern-list">
                {COPILOT_RECONCILIATION_PATTERNS.map((pattern) => {
                  const approved = approvedPatternIds.has(pattern.id);
                  return (
                    <article
                      key={pattern.id}
                      className="bank-accounts-page__copilot-pattern"
                    >
                      <div className="bank-accounts-page__copilot-pattern-copy">
                        <h3>{pattern.title}</h3>
                        <p>{pattern.evidence}</p>
                      </div>
                      <ButtonNext
                        className="bank-accounts-page__copilot-pattern-approve"
                        variantType="secondary"
                        size="medium"
                        aria-pressed={approved}
                        onClick={() => {
                          setApprovedPatternIds((current) => {
                            const next = new Set(current);
                            if (approved) next.delete(pattern.id);
                            else next.add(pattern.id);
                            return next;
                          });
                        }}
                      >
                        {approved ? "Approved" : "Approve"}
                      </ButtonNext>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="bank-accounts-page__tabs">
        <div className="bank-accounts-page__tabs-bar">
          {bulkActionsActive ? (
            <BulkActionsBar
              actions={bulkActions}
              editFields={bulkEditFields}
              editDescription={bulkEditDescription}
              editActionLabel="Apply changes"
              editActionDisabled={!hasBulkEditDraft}
              onApplyEdits={applyBulkEdits}
              selectedCount={selectedTransactionIds.size}
              totalCount={selectionContext.allTransactionIds.length}
              onClose={clearBulkSelection}
            />
          ) : (
            <>
              <div
                className={`bank-account-status-control bank-account-status-control--${activeTab} bank-transaction-row__mode`}
                role="group"
                aria-label="Bank account sections"
              >
                {BANK_ACCOUNT_TABS.map((tab) => {
                  const tabCount = tab.id === "to-review"
                    ? unresolvedTransactionCount
                    : tab.id === "pending"
                      ? readyToPostTransactionCount
                      : null;
                  const tabLabel = tabCount == null
                    ? tab.label
                    : `${tab.label} (${tabCount.toLocaleString("en-GB")})`;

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
          {reviewWithCopilotButton}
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
