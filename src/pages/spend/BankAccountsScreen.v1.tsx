import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Dialog from "carbon-react/lib/components/dialog";
import Message from "carbon-react/lib/components/message";
import { Option, Select } from "carbon-react/lib/components/select";
import Sidebar from "carbon-react/lib/components/sidebar";
import {
  IconArrowBackUp,
  IconArrowDownLeft,
  IconArrowUpRight,
  IconArrowsExchange,
  IconAdjustmentsHorizontal,
  IconDotsVertical,
  IconEye,
  IconBuildingBank,
  IconChevronDown,
  IconEyeOff,
  IconFileImport,
  IconRefresh,
  IconSettings,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import {
  BANK_ACCOUNTS,
  BANK_ACCOUNT_PERIOD_REVIEW_TABS,
  BANK_ACCOUNT_TABS,
  BANK_CATEGORY_OPTIONS,
  BANK_CONTACT_OPTIONS,
  BANK_VAT_RATE_OPTIONS,
  bankTransactionDateValue,
  formatBankBalance,
  type BankAccountTabId,
  type BankAccountDetail,
  type BankAccountTransaction,
  type BankTransactionVatRate,
  getAccountReconnectWarning,
  getBankAccountById,
} from "../../data/bankAccountsData";
import {
  ACCOUNTANT_MODE_STEPS,
  createAccountantModeReviewedIds,
  getAccountantModeStepToggleLabels,
  getPeriodStatus,
  stepUsesClientTableFormat,
  stepUsesWorkflowTable,
  getAccountantModeStep,
  getAccountantModeStepProgressAll,
  getAccountantModeStepStatuses,
  getAccountantModeStepTransactions,
  hasTransactionCategoryValue,
  isAccountantModeTransactionReviewed,
  type AccountantModeStepId,
} from "../../data/accountantModeSteps";
import {
  ALL_TRANSACTION_CATEGORY_LABELS,
  getTransactionCategoryLabels,
} from "../../data/transactionCategoriesData";
import { getLedgerAccountLabel } from "../../data/ledgerAccountsData";
import {
  getCurrentMtdItQuarter,
  getMtdItQuartersByStartYear,
  getTaxYearOptions,
  getTaxYearStartYear,
  isValueInMtdItQuarter,
} from "../../data/mtdItQuartersData";
import AccountantModeSteps from "../../components/bank-account/AccountantModeSteps";
import AccountantReconciliationTotals from "../../components/bank-account/AccountantReconciliationTotals";
import AccountantStepTable, {
  accountantStepHideableColumnOptions,
  resolveAccountantStepColumns,
} from "../../components/bank-account/AccountantStepTable";
import AccountantStepTableToolbar from "../../components/bank-account/AccountantStepTableToolbar";
import AccountantStepToolbar from "../../components/bank-account/AccountantStepToolbar";
import ReviewWithCopilotButton from "../../components/bank-account/ReviewWithCopilotButton";
import BankAccountSummary from "../../components/bank-account/BankAccountSummary";
import BankReconnectWarning from "../../components/bank-account/BankReconnectWarning";
import GenericBankMark from "../../components/bank-account/GenericBankMark";
import BankInstitutionLogo from "../../components/bank-account/BankInstitutionLogo";
import BankTransactionTable from "../../components/bank-account/BankTransactionTable";
import BankTransactionToolbar from "../../components/bank-account/BankTransactionToolbar";
import {
  EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS,
  type BankTransactionColumnId,
} from "../../components/bank-account/bankTransactionColumns";
import BulkActionsBar, {
  type BulkAction,
  type BulkEditField,
} from "../../components/bulk-actions/BulkActionsBar";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { useBankTransactions } from "../../context/BankTransactionsContext";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { useReconnectMessageVisibility } from "../../hooks/useReconnectMessageVisibility";
import {
  ALL_BANK_ACCOUNTS_FILTER_VALUE,
  createEmptyBankTransactionFilters,
} from "../../utils/bankTransactionFilters";
import {
  getAccountantClientHideBulkContactAndVat,
  getAccountantClientTransactionsTable,
  isAccountantClientId,
} from "../../data/accountantClientsData";
import { getLogoKitUrl } from "../../utils/logoKit";
import "./bank-accounts.css";

type BankAccountsScreenProps = {
  /** Page heading — “Bank Accounts” or a specific account name. */
  title: string;
  account?: BankAccountDetail;
  /**
   * Transactions view: heading only (no logos or sync line), with the MTD IT
   * period filters and the review chrome.
   */
  showTransactionControls?: boolean;
  /**
   * Which view of the feed this route is: Review is the accountant's steps,
   * Banking is the client's table.
   */
  view?: "accountant" | "client";
};

/**
 * MOCK DATA — the repeat codings Copilot has spotted, behind Review 3 patterns.
 */
const COPILOT_LEARNING_PATTERNS = [
  {
    id: "booker-raw-materials",
    title: "Booker Wholesale is usually Raw materials · Standard 20% VAT",
    evidence: "Based on 9 similar transactions",
  },
  {
    id: "thames-water-utilities",
    title: "Thames Water direct debits are usually Utilities · Zero 0% VAT",
    evidence: "Based on 6 monthly charges",
  },
  {
    id: "royal-mail-postage",
    title: "Royal Mail is usually Office supplies · Zero 0% VAT",
    evidence: "Based on 4 previous payments",
  },
] as const;

/**
 * A two-state filter toggle in the same segmented style as the feed's own
 * Pending / Posted / Excluded control, so every toggle on the page reads alike.
 */
function SegmentedFilterToggle({
  ariaLabel,
  options,
  value,
  onChange,
}: {
  ariaLabel: string;
  options: readonly { id: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  const selectedIndex = Math.max(options.findIndex((option) => option.id === value), 0);

  return (
    <div
      className={`bank-account-status-control bank-account-status-control--pair bank-account-status-control--index-${selectedIndex} bank-transaction-row__mode`}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Overlapping brand marks for the accounts in view — up to three. */
function BankAccountLogoStack({ domains }: { domains: readonly string[] }) {
  const visible = domains.filter(Boolean).slice(0, 3);

  return (
    <span className="bank-accounts-page__header-logo-stack" aria-hidden>
      {visible.length ? (
        visible.map((domain) => (
          <span key={domain} className="bank-accounts-page__header-logo">
            <img src={getLogoKitUrl(domain, 32) ?? ""} alt="" width={32} height={32} />
          </span>
        ))
      ) : (
        <span className="bank-accounts-page__header-logo">
          <ShellIcon icon={IconBuildingBank} size={16} />
        </span>
      )}
    </span>
  );
}

/** Account chooser value for the combined feed across every connected account. */
const ALL_ACCOUNTS_VALUE = "all-accounts";

/** Category filter value for "leave the category alone". */
const ALL_CATEGORIES_VALUE = "all-categories";

/** Fields the batch action tiles can set across a selection. */
const BULK_EDIT_FIELDS = {
  contact: { label: "Contact", title: "Set contact" },
  category: { label: "Category", title: "Add or edit category" },
  vatRate: { label: "VAT rate", title: "Set VAT rate" },
  allowability: { label: "Allowability", title: "Set allowability" },
} as const;

/** PROTOTYPE: allowability has no field on a transaction yet. */
const ALLOWABILITY_OPTIONS = ["Allowable", "Partly allowable", "Not allowable"] as const;

/** What each view of the feed is for, said once and dismissible for good. */
/** Steps whose table carries the filter and batch action tiles. */
/** Reconciliation shows its balances where the other steps show filters. */
const STEPS_WITH_TOOLBAR = new Set([
  "complete-data",
  "review-transactions",
  "journals",
]);

/** Plain, non-interactive brand mark — the tooltip version belongs on the page header. */
/**
 * PROTOTYPE: step 2 reviews bookkeeping that is already done, so every row it
 * shows reads as complete. The fill is for display only — step 1 keeps the gaps
 * that give it an Incomplete list.
 */
function withCompletedData(transaction: BankAccountTransaction): BankAccountTransaction {
  if (transaction.contact && transaction.category && transaction.vatRate) return transaction;

  const categories = getTransactionCategoryLabels(transaction.amount);
  const seed = [...transaction.id].reduce((total, char) => total + char.charCodeAt(0), 0);
  // What the merchant sells is the best clue to the category — a word it shares
  // with one, failing that a stable pick from index 1, past the catch-all.
  const merchantWords = transaction.merchantType
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word.length > 3);
  const bySubject = categories.find((label) =>
    merchantWords.some((word) => label.toLowerCase().includes(word)));

  return {
    ...transaction,
    contact: transaction.contact ?? transaction.merchantName,
    category: transaction.category
      ?? bySubject
      ?? categories[1 + (seed % (categories.length - 1))],
    vatRate: transaction.vatRate ?? "Standard 20%",
  };
}

function AccountSelectLogo({ institutionDomain }: { institutionDomain?: string }) {
  const logoUrl = institutionDomain ? getLogoKitUrl(institutionDomain, 40) : null;

  if (!logoUrl) {
    return <GenericBankMark size={20} />;
  }

  return <img src={logoUrl} alt="" width={20} height={20} />;
}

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

export default function BankAccountsScreen({
  title,
  account: accountProp,
  showTransactionControls = false,
  view = "client",
}: BankAccountsScreenProps) {
  const navigate = useNavigate();
  const taxYearOptions = useMemo(() => getTaxYearOptions(), []);
  const [taxYearStartYear, setTaxYearStartYear] = useState(() => getTaxYearStartYear());
  const mtdItQuarters = useMemo(
    () => getMtdItQuartersByStartYear(taxYearStartYear),
    [taxYearStartYear],
  );
  const [selectedQuarterId, setSelectedQuarterId] = useState(() => getCurrentMtdItQuarter().id);
  const [selectedAccountValue, setSelectedAccountValue] = useState(ALL_ACCOUNTS_VALUE);

  const [selectedStepId, setSelectedStepId] = useState<AccountantModeStepId>(
    ACCOUNTANT_MODE_STEPS[0].id,
  );
  const [stepCategoryOverrides, setStepCategoryOverrides] = useState<Record<string, string>>({});
  const [stepBulkMode, setStepBulkMode] = useState(false);
  const [reconciledIds, setReconciledIds] = useState<ReadonlySet<string>>(() => new Set());
  const [clientCompletion, setClientCompletion] = useState<"incomplete" | "complete">(
    "incomplete",
  );
  const [stepSelectedIds, setStepSelectedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [stepSearchQuery, setStepSearchQuery] = useState("");
  const [stepFiltersOpen, setStepFiltersOpen] = useState(false);
  const [stepHiddenColumns, setStepHiddenColumns] = useState<
    ReadonlySet<BankTransactionColumnId>
  >(() => EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS);
  const {
    closeMenu: closeAccountMenu,
    isMenuMounted: accountMenuMounted,
    isMenuOpen: accountMenuOpen,
    toggleMenu: toggleAccountMenu,
    triggerRef: accountMenuTriggerRef,
    wrapRef: accountMenuWrapRef,
  } = useAnimatedMenu();
  const [copilotPatternsOpen, setCopilotPatternsOpen] = useState(false);
  const [approvedPatternIds, setApprovedPatternIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [stepCategoryFilter, setStepCategoryFilter] = useState(ALL_CATEGORIES_VALUE);
  const [stepAttachmentsOnly, setStepAttachmentsOnly] = useState(false);
  const [stepReviewState, setStepReviewState] = useState<"requires-review" | "reviewed">(
    "requires-review",
  );
  /** Each step is signed off on its own, so it keeps its own reviewed rows. */
  const [stepReviewedIds, setStepReviewedIds] = useState(() =>
    createAccountantModeReviewedIds(accountProp?.transactions ?? []),
  );
  const [bulkEditField, setBulkEditField] = useState<
    null | keyof typeof BULK_EDIT_FIELDS
  >(null);
  const [bulkEditValue, setBulkEditValue] = useState<string>(
    ALL_TRANSACTION_CATEGORY_LABELS[0],
  );

  const selectedQuarter =
    mtdItQuarters.find((quarter) => quarter.id === selectedQuarterId) ?? mtdItQuarters[0];

  /** Moving tax year keeps the quarter position (Q2 stays Q2). */
  const changeTaxYear = useCallback(
    (nextStartYear: number) => {
      const quarterIndex = mtdItQuarters.findIndex((quarter) => quarter.id === selectedQuarterId);
      setTaxYearStartYear(nextStartYear);
      setSelectedQuarterId(
        getMtdItQuartersByStartYear(nextStartYear)[Math.max(quarterIndex, 0)].id,
      );
    },
    [mtdItQuarters, selectedQuarterId],
  );

  /** The chooser swaps the combined feed for a single account, in place. */
  const chosenAccount = useMemo(() => {
    if (!showTransactionControls || selectedAccountValue === ALL_ACCOUNTS_VALUE) {
      return accountProp;
    }

    return getBankAccountById(selectedAccountValue) ?? accountProp;
  }, [accountProp, selectedAccountValue, showTransactionControls]);

  /** Transactions outside the chosen MTD IT quarter drop out of every tab. */
  const account = useMemo(() => {
    if (!chosenAccount || !showTransactionControls || !selectedQuarter) return chosenAccount;

    return {
      ...chosenAccount,
      transactions: chosenAccount.transactions.filter((transaction) =>
        isValueInMtdItQuarter(bankTransactionDateValue(transaction.date), selectedQuarter),
      ),
    };
  }, [chosenAccount, selectedQuarter, showTransactionControls]);

  const [searchParams] = useSearchParams();
  const clientFromUrl = searchParams.get("client");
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
  const {
    persona,
    selectedClientId,
    applyPersona,
    setSelectedClientId,
  } = useNavigationPreferences();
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

  /** A ?client= link opens the accountant's books for that client. */
  useEffect(() => {
    if (!isAccountantClientId(clientFromUrl) || clientFromUrl === selectedClientId) return;

    applyPersona("sage-for-accountants");
    setSelectedClientId(clientFromUrl);
  }, [applyPersona, clientFromUrl, selectedClientId, setSelectedClientId]);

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

  /**
   * Which table format this client's books use. A sole trader is always on the
   * review list; an accountant's clients each have their own.
   */
  const clientTableFormat =
    persona === "sole-trader"
      ? "bank-transactions"
      : getAccountantClientTransactionsTable(selectedClientId);

  /** Review is only the accountant's view on the accountant personas. */
  const accountantModeActive =
    showTransactionControls && view === "accountant" && persona === "sage-for-accountants";

  const pendingTransactionCount = transactions.filter(
    (transaction) => transaction.status === "unprocessed",
  ).length;
  const postedTransactionCount = transactions.filter(
    (transaction) => transaction.status === "matched",
  ).length;

  /** Accountant mode: statuses follow the transactions in view, nobody sets them. */
  const accountantStepStatuses = useMemo(
    () => getAccountantModeStepStatuses(transactions, stepReviewedIds, clientTableFormat),
    [clientTableFormat, stepReviewedIds, transactions],
  );
  const accountantStepProgress = useMemo(
    () => getAccountantModeStepProgressAll(transactions, stepReviewedIds, clientTableFormat),
    [clientTableFormat, stepReviewedIds, transactions],
  );
  const availableSteps = ACCOUNTANT_MODE_STEPS;

  const clientUsesReviewList = clientTableFormat === "bank-transactions";

  const activeStepId: AccountantModeStepId = accountantModeActive
    ? (availableSteps.some((step) => step.id === selectedStepId)
        ? selectedStepId
        : availableSteps[0].id)
    // Banking / Transactions is the same work as step 1, so it is step 1.
    : "complete-data";

  /**
   * Steps 1 and 2 take the client's format; journals and reconciliation always
   * use the step table. The Banking view follows the client's format too.
   */
  const clientUsesStepTable =
    showTransactionControls
    && view === "accountant"
    && !stepUsesWorkflowTable(activeStepId)
    && (stepUsesClientTableFormat(activeStepId) ? clientUsesReviewList : true);

  /** Period review works in nominal codes; the client's pages in categories. */
  const usesLedgerAccounts = view === "accountant";

  /** The client's own pages lead with what the bank says against what Sage has. */
  const showMergedHeader = showTransactionControls && view === "client";
  const connectedAccountCount = BANK_ACCOUNTS.length;
  const headerAccountLabel = selectedAccountValue === ALL_ACCOUNTS_VALUE
    ? `${connectedAccountCount} connected accounts`
    : getBankAccountById(selectedAccountValue)?.name ?? "Bank account";
  const headerLogoDomains = selectedAccountValue === ALL_ACCOUNTS_VALUE
    ? BANK_ACCOUNTS.map(({ institutionDomain }) => institutionDomain)
    : [getBankAccountById(selectedAccountValue)?.institutionDomain ?? ""];

  /** Completing data splits by whether the data is there, not by sign-off. */
  const stepSplitsByCompleteness = activeStepId === "complete-data";
  /** Complete transactions on Period review — only Pending and Excluded. */
  const usesPendingExcludedTabs = accountantModeActive && stepSplitsByCompleteness;
  const feedStateTabs = usesPendingExcludedTabs
    ? BANK_ACCOUNT_PERIOD_REVIEW_TABS
    : BANK_ACCOUNT_TABS;
  const activeSection = feedStateTabs.find((tab) => tab.id === activeTab)
    ?? feedStateTabs[0];
  const stepToggleLabels = getAccountantModeStepToggleLabels(activeStepId);

  /** Posted has no tab on Period review Complete transactions. */
  useEffect(() => {
    if (usesPendingExcludedTabs && activeTab === "posted") {
      setActiveTab("pending");
    }
  }, [activeTab, usesPendingExcludedTabs]);



  /** Incomplete / Complete — the list's own split, at the head of the tile. */
  const reviewStateToggle = (
    <SegmentedFilterToggle
      ariaLabel="Filter by review state"
      options={[
        { id: "requires-review", label: stepToggleLabels.outstanding },
        { id: "reviewed", label: stepToggleLabels.done },
      ]}
      value={stepReviewState}
      onChange={(value) => {
        setStepReviewState((value as "requires-review" | "reviewed") ?? "requires-review");
        setStepSelectedIds(new Set());
      }}
    />
  );


  /** Matching is only about the document, so the field columns step aside. */
  const tableHiddenColumns = useMemo(() => {
    // A client whose books only carry a category reads one column, not four.
    if (showMergedHeader && clientUsesReviewList) {
      const next = new Set(hiddenColumns);
      next.add("matchOrCreate");
      next.add("contact");
      next.add("vatRate");
      return next as ReadonlySet<BankTransactionColumnId>;
    }

    if (activeStepId !== "match-invoices") return hiddenColumns;

    const next = new Set(hiddenColumns);
    next.add("contact");
    next.add("category");
    next.add("vatRate");
    // The invoice columns take the place of the bank line's own, and the
    // bookkeeping choice is not what this step is for.
    next.add("merchant");
    next.add("bankAccount");
    next.add("matchOrCreate");
    // Amount already carries the value — no need for a separate total.
    next.add("total");
    return next as ReadonlySet<BankTransactionColumnId>;
  }, [activeStepId, clientUsesReviewList, hiddenColumns, showMergedHeader]);
  const periodStatus = getPeriodStatus(accountantStepStatuses);

  /**
   * Period review splits its list by the step it is on. The client's own pages
   * show the whole feed and filter it from the toolbar instead.
   */
  const clientVisibleTransactions = !showTransactionControls
    || showMergedHeader
    || stepSplitsByCompleteness
    ? transactions
    : transactions.filter(
        (transaction) =>
          isAccountantModeTransactionReviewed(
            activeStepId,
            transaction,
            stepReviewedIds[activeStepId],
            clientTableFormat,
          )
          === (stepSplitsByCompleteness
            ? clientCompletion === "complete"
            : stepReviewState === "reviewed"),
      );

  const currentAccount = account
    ? {
      ...account,
      transactions: activeStepId === "review-transactions"
        ? clientVisibleTransactions.map(withCompletedData)
        : clientVisibleTransactions,
    }
    : undefined;

  const accountantStep = getAccountantModeStep(activeStepId);
  const accountantStepTransactions = useMemo(
    () => getAccountantModeStepTransactions(activeStepId, transactions),
    [activeStepId, transactions],
  );

  const stepActiveFilterCount =
    (stepCategoryFilter === ALL_CATEGORIES_VALUE ? 0 : 1)
    + (stepAttachmentsOnly ? 1 : 0)
    + (selectedAccountValue === ALL_ACCOUNTS_VALUE ? 0 : 1)
    + (taxYearStartYear === getTaxYearStartYear() ? 0 : 1)
    + (selectedQuarterId === getCurrentMtdItQuarter().id ? 0 : 1);

  useEffect(() => {
    setStepHiddenColumns(EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS);
  }, [activeStepId]);

  /**
   * What "All items" means in the batch tile. Step 1 works the feed's own
   * states — pending, posted, excluded — while the later steps split by what
   * has been signed off.
   */
  const reviewStateTransactions = useMemo(
    () => {
      if (stepSplitsByCompleteness) {
        const status = activeTab === "pending"
          ? "unprocessed"
          : activeTab === "posted"
            ? "matched"
            : "excluded";

        return transactions.filter((transaction) => transaction.status === status);
      }

      return accountantStepTransactions.filter(
        (transaction) =>
          isAccountantModeTransactionReviewed(
            activeStepId,
            transaction,
            stepReviewedIds[activeStepId],
            clientTableFormat,
          ) === (stepReviewState === "reviewed"),
      );
    },
    [
      accountantStepTransactions,
      activeStepId,
      activeTab,
      clientTableFormat,
      stepReviewState,
      stepSplitsByCompleteness,
      stepReviewedIds,
      transactions,
    ],
  );

  /** What the step table actually renders: the toolbar's search, filters and sort. */
  const visibleStepTransactions = useMemo(() => {
    const query = stepSearchQuery.trim().toLowerCase();

    const rows = reviewStateTransactions.filter((transaction) => {
      const category = stepCategoryOverrides[transaction.id] ?? transaction.category ?? "";

      if (stepCategoryFilter !== ALL_CATEGORIES_VALUE && category !== stepCategoryFilter) {
        return false;
      }
      if (stepAttachmentsOnly && !(transaction.attachmentCount ?? 0)) return false;
      if (!query) return true;

      return [transaction.merchantName, transaction.description, category]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query));
    });

    // Newest first; the table headers handle any other ordering.
    const sorted = [...rows].sort(
      (left, right) => bankTransactionDateValue(right.date) - bankTransactionDateValue(left.date),
    );

    // Step 2 reviews bookkeeping that is already done, so its rows read complete
    // whichever table the client's books use.
    return activeStepId === "review-transactions" ? sorted.map(withCompletedData) : sorted;
  }, [
    activeStepId,
    reviewStateTransactions,
    stepAttachmentsOnly,
    stepCategoryFilter,
    stepCategoryOverrides,
    stepSearchQuery,
  ]);

  const stepShowBankAccount = clientTableFormat !== "match-invoices";
  const stepShowRowActions =
    activeStepId !== "balance-reconciliation" || stepUsesClientTableFormat(activeStepId);
  const bankAccountFilterOptions = useMemo(
    () => [
      { id: ALL_BANK_ACCOUNTS_FILTER_VALUE, label: "All accounts" },
      ...BANK_ACCOUNTS.map((bankAccount) => ({
        id: bankAccount.id,
        label: bankAccount.name,
      })),
    ],
    [],
  );

  const stepColumnOptions = useMemo(
    () => accountantStepHideableColumnOptions(
      resolveAccountantStepColumns(accountantStep, {
        showBankAccountColumn: stepShowBankAccount,
        transactions: visibleStepTransactions,
        showRowActions: stepShowRowActions,
      }),
      view === "accountant",
    ),
    [
      accountantStep,
      stepShowBankAccount,
      stepShowRowActions,
      view,
      visibleStepTransactions,
    ],
  );

  /** Period scope sits in the tile, beside the other filters. */
  /** The period this page is looking at — stated under the heading. */
  const periodControls = (
    <div className="bank-accounts-page__period-controls">

      <div className="bank-accounts-page__period-control bank-accounts-page__period-control--tax-year">
        <Select
          id="mtd-it-tax-year"
          name="mtd-it-tax-year"
          label="Tax year"
          size="small"
          value={String(taxYearStartYear)}
          onChange={(event) => changeTaxYear(Number(event.target.value))}
        >
          {taxYearOptions.map((option) => (
            <Option
              key={option.startYear}
              text={option.label}
              value={String(option.startYear)}
            />
          ))}
        </Select>
      </div>

      <div className="bank-accounts-page__period-control">
        <Select
          id="mtd-it-period"
          name="mtd-it-period"
          label="Period"
          size="small"
          value={selectedQuarterId}
          onChange={(event) => setSelectedQuarterId(event.target.value)}
        >
          {mtdItQuarters.map((quarter) => (
            <Option key={quarter.id} text={quarter.label} value={quarter.id}>
              <span className="bank-accounts-page__period-option">
                <strong>{quarter.quarterLabel}</strong>: {quarter.rangeLabel}
              </span>
            </Option>
          ))}
        </Select>
      </div>
      {accountantModeActive ? (
        <span
          className={`bank-accounts-page__period-status bank-accounts-page__period-status--${periodStatus}`}
        >
          {periodStatus === "ready" ? "Period: ready" : "Period: needs attention"}
        </span>
      ) : null}
    </div>
  );

  /** The rest of the filters live in the tile above the table. */
  const accountFilterControls = (
      <div className="bank-accounts-page__period-control bank-accounts-page__account-select">
        {/* Carbon renders an Option's children in the closed select too,
            so the brand mark travels with the chosen account. */}
        <Select
          id="bank-account-filter"
          name="bank-account-filter"
          label="Bank account"
          size="small"
          value={selectedAccountValue}
          onChange={(event) => setSelectedAccountValue(event.target.value)}
        >
          <Option text="All accounts" value={ALL_ACCOUNTS_VALUE}>
            <span className="bank-accounts-page__account-option">
              <AccountSelectLogo />
              All accounts
            </span>
          </Option>
          {BANK_ACCOUNTS.map((bankAccount) => (
            <Option
              key={bankAccount.id}
              text={bankAccount.name}
              value={bankAccount.id}
            >
              <span className="bank-accounts-page__account-option">
                <AccountSelectLogo institutionDomain={bankAccount.institutionDomain} />
                {bankAccount.name}
              </span>
            </Option>
          ))}
        </Select>
      </div>
  );

  const stepHasToolbar = STEPS_WITH_TOOLBAR.has(activeStepId);
  /** Business owners complete a transaction; accountants review it. */
  /**
   * A pending row is posted; the later steps sign work off as reviewed. Pending
   * covers both a row missing a field and one Copilot filled that nobody has
   * posted yet, so the action reads the same either way.
   */
  const completionLabel =
    accountantModeActive && activeStepId !== "complete-data"
      ? "Mark as reviewed"
      : "Post";
  /** The review list, or the Create / Match workflow table in its place. */
  const usesAccountantStepTable = clientUsesStepTable;
  /** Northbridge — Period review bulk actions match the Transactions screen. */
  const usesTransactionsBulkBar =
    accountantModeActive
    && usesAccountantStepTable
    && clientTableFormat === "bank-transactions";
  /**
   * Wherever the workflow table stands in, it shares the review toggle, the
   * toolbar tile and the Attachments column with the Banking view.
   */
  const usesWorkflowChrome = showTransactionControls && !usesAccountantStepTable;
  /**
   * Banking and every Period review step share the slim tabs bar — not the
   * filter tile with bank account, search and Filters.
   */
  const usesSlimReviewTabsBar = showMergedHeader
    || (accountantModeActive && (stepSplitsByCompleteness || stepHasToolbar || usesWorkflowChrome));

  /** Match invoices edits the shared feed; the other steps edit their own view. */
  const bulkEditSelectedIds = usesAccountantStepTable
    ? [...stepSelectedIds]
    : [...selectedTransactionIds];

  const bulkEditOptions: readonly string[] =
    bulkEditField === "contact"
      ? BANK_CONTACT_OPTIONS
      : bulkEditField === "vatRate"
        ? BANK_VAT_RATE_OPTIONS
        : bulkEditField === "allowability"
          ? ALLOWABILITY_OPTIONS
          : ALL_TRANSACTION_CATEGORY_LABELS;

  const applyBulkEdit = () => {
    if (!bulkEditField) return;

    if (bulkEditField === "allowability") {
      // PROTOTYPE: nothing to write to until transactions carry allowability.
      setBulkEditField(null);
      return;
    }

    if (usesAccountantStepTable) {
      // Step tables keep their own category, so nothing is posted to the feed.
      setStepCategoryOverrides((current) => {
        const next = { ...current };
        bulkEditSelectedIds.forEach((transactionId) => {
          next[transactionId] = bulkEditValue;
        });
        return next;
      });
    } else if (bulkEditField === "vatRate") {
      updateTransactions(bulkEditSelectedIds, {
        vatRate: bulkEditValue as BankTransactionVatRate,
      });
    } else {
      updateTransactions(bulkEditSelectedIds, { [bulkEditField]: bulkEditValue });
    }

    setBulkEditField(null);
  };

  const openBulkEdit = (field: keyof typeof BULK_EDIT_FIELDS) => {
    setBulkEditValue(
      field === "contact"
        ? BANK_CONTACT_OPTIONS[0]
        : field === "vatRate"
          ? BANK_VAT_RATE_OPTIONS[0]
          : field === "allowability"
            ? ALLOWABILITY_OPTIONS[0]
            : ALL_TRANSACTION_CATEGORY_LABELS[0],
    );
    setBulkEditField(field);
  };

  const handleReconciledChange = useCallback((transactionId: string, reconciled: boolean) => {
    setReconciledIds((current) => {
      const next = new Set(current);
      if (reconciled) next.add(transactionId);
      else next.delete(transactionId);
      return next;
    });
  }, []);

  /** Shared by the batch tile and the row menu. */
  /** Each step opens on its outstanding work. */
  const selectStep = (stepId: AccountantModeStepId) => {
    setSelectedStepId(stepId);
    setStepReviewState("requires-review");
    setClientCompletion("incomplete");
    setStepSelectedIds(new Set());
    setStepBulkMode(false);
  };

  /**
   * Batch actions follow the grid: a field can only be set in bulk if its
   * column is on screen.
   */
  const bulkBarContext = accountantModeActive ? "period-review" : "transactions";
  const hideBulkContactAndVat = getAccountantClientHideBulkContactAndVat(
    selectedClientId,
    bulkBarContext,
  );
  const showMatchInvoiceBulkFields =
    clientTableFormat === "match-invoices"
    && !hideBulkContactAndVat;

  const fieldActions = [
    // PROTOTYPE: flagging has no home on a transaction yet.
    { id: "flag", label: "Flag", onClick: () => undefined },
    ...(showMatchInvoiceBulkFields
      ? [{ id: "contact", label: "Add/edit contact", onClick: () => openBulkEdit("contact") }]
      : []),
    {
      id: "category",
      label: usesLedgerAccounts ? "Add/edit ledger account" : "Add/edit category",
      onClick: () => openBulkEdit("category"),
    },
    ...(showMatchInvoiceBulkFields
      ? [{ id: "vatRate", label: "Add/edit VAT rate", onClick: () => openBulkEdit("vatRate") }]
      : []),
  ];

  const finishStepBulkAction = useCallback((message: string) => {
    setStepSelectedIds(new Set());
    setStepBulkMode(false);
    setBulkActionFeedback(message);
  }, []);

  const markStepSelectionReviewed = useCallback(() => {
    setStepReviewedIds((current) => ({
      ...current,
      [activeStepId]: new Set([...current[activeStepId], ...stepSelectedIds]),
    }));
    // The tile stays open until it is dismissed with the ✕.
    setStepSelectedIds(new Set());
  }, [activeStepId, stepSelectedIds]);

  const markStepSelectionReviewedAndClose = useCallback(() => {
    const count = stepSelectedIds.size;
    setStepReviewedIds((current) => ({
      ...current,
      [activeStepId]: new Set([...current[activeStepId], ...stepSelectedIds]),
    }));
    finishStepBulkAction(
      `${count} transaction${count === 1 ? "" : "s"} marked as reviewed.`,
    );
  }, [activeStepId, finishStepBulkAction, stepSelectedIds]);

  const clearStepBulkSelection = useCallback(() => {
    setStepSelectedIds(new Set());
    setStepBulkMode(false);
    setBulkActionFeedback(null);
  }, []);

  const handleStepSelectedChange = useCallback((transactionId: string, selected: boolean) => {
    setStepSelectedIds((current) => {
      const next = new Set(current);
      if (selected) next.add(transactionId);
      else next.delete(transactionId);
      return next;
    });
    // Ticking a row is itself the request for bulk actions.
    if (selected) setStepBulkMode(true);
  }, []);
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

  /**
   * Pending / Posted / Excluded — the feed's own states, in the segmented style
   * the Banking page uses. Period review Complete transactions drops Posted.
   */
  const feedStateToggle = (
    <div
      className={usesPendingExcludedTabs
        ? `bank-account-status-control bank-account-status-control--pair bank-account-status-control--index-${activeTab === "excluded" ? 1 : 0} bank-transaction-row__mode`
        : `bank-account-status-control bank-account-status-control--${activeTab} bank-transaction-row__mode`}
      role="group"
      aria-label="Bank account sections"
    >
      {feedStateTabs.map((tab) => {
        const tabCount = tab.id === "pending"
          ? pendingTransactionCount
          : tab.id === "posted"
            ? postedTransactionCount
            : null;

        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            aria-controls={tab.panelId}
            onClick={() => handleActiveTabChange(tab.id)}
          >
            {tabCount == null ? tab.label : `${tab.label} (${tabCount.toLocaleString("en-GB")})`}
          </button>
        );
      })}
    </div>
  );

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

  /** The workflow table's split — the client's feed state, or step 2's sign-off. */
  const workflowReviewStateToggle = (
    <SegmentedFilterToggle
      ariaLabel="Filter by review state"
      options={[
        { id: "requires-review", label: stepToggleLabels.outstanding },
        { id: "reviewed", label: stepToggleLabels.done },
      ]}
      value={stepSplitsByCompleteness
        ? (clientCompletion === "complete" ? "reviewed" : "requires-review")
        : stepReviewState}
      onChange={(value) => {
        if (stepSplitsByCompleteness) {
          setClientCompletion(value === "reviewed" ? "complete" : "incomplete");
          return;
        }

        // Step 2 splits by what has been marked reviewed, not by feed state.
        setStepReviewState((value as "requires-review" | "reviewed") ?? "requires-review");
        clearBulkSelection();
      }}
    />
  );

  /** Which split the tabs bar shows depends on the step. */
  const stepTabsToggle = stepSplitsByCompleteness
    ? feedStateToggle
    : usesAccountantStepTable
      ? reviewStateToggle
      : workflowReviewStateToggle;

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

  const bulkEditFields = useMemo<BulkEditField[]>(() => {
    if (activeTab !== "pending") return [];

    const categoryField: BulkEditField = {
      id: "category",
      label: usesLedgerAccounts ? "Ledger account" : "Category",
      value: bulkEditValues.category,
      options: BANK_CATEGORY_OPTIONS,
      optionLabel: usesLedgerAccounts ? getLedgerAccountLabel : undefined,
      onChange: (value: string) => updateTransactions(selectedIds, { category: value }),
    };

    if (hideBulkContactAndVat) return [categoryField];

    return [
      {
        id: "contact",
        label: "Contact",
        value: bulkEditValues.contact,
        options: BANK_CONTACT_OPTIONS,
        onChange: (value: string) => updateTransactions(selectedIds, { contact: value }),
      },
      categoryField,
      {
        id: "vat-rate",
        label: "VAT rate",
        value: bulkEditValues.vatRate,
        options: BANK_VAT_RATE_OPTIONS,
        onChange: (value: string) => updateTransactions(selectedIds, {
          vatRate: value as BankTransactionVatRate,
        }),
      },
    ];
  }, [
    activeTab,
    bulkEditValues,
    hideBulkContactAndVat,
    selectedIds,
    updateTransactions,
    usesLedgerAccounts,
  ]);

  const stepSelectedIdsArray = useMemo(
    () => [...stepSelectedIds],
    [stepSelectedIds],
  );
  const stepSelectionAllIds = useMemo(
    () => reviewStateTransactions.map((transaction) => transaction.id),
    [reviewStateTransactions],
  );
  const stepSelectionVisibleIds = useMemo(
    () => visibleStepTransactions.map((transaction) => transaction.id),
    [visibleStepTransactions],
  );
  const stepBulkEditValues = useMemo(() => {
    const selected = visibleStepTransactions.filter((transaction) =>
      stepSelectedIds.has(transaction.id),
    );
    const categories = selected.map(
      (transaction) => stepCategoryOverrides[transaction.id] ?? transaction.category ?? "",
    );

    return {
      category: categories.length > 0 && categories.every((value) => value === categories[0])
        ? categories[0]
        : "",
    };
  }, [stepCategoryOverrides, stepSelectedIds, visibleStepTransactions]);

  const stepBulkPostReady = useMemo(
    () => stepSelectedIdsArray.every((transactionId) => {
      const transaction = transactions.find((item) => item.id === transactionId);
      if (!transaction) return false;
      const category = stepCategoryOverrides[transactionId] ?? transaction.category ?? "";
      return hasTransactionCategoryValue(category);
    }),
    [stepCategoryOverrides, stepSelectedIdsArray, transactions],
  );

  const stepBulkEditFields = useMemo<BulkEditField[]>(() => {
    if (!usesTransactionsBulkBar) return [];
    if (!stepUsesClientTableFormat(activeStepId)) return [];
    if (stepSplitsByCompleteness && activeTab !== "pending") return [];

    return [{
      id: "category",
      label: usesLedgerAccounts ? "Ledger account" : "Category",
      value: stepBulkEditValues.category,
      options: BANK_CATEGORY_OPTIONS,
      optionLabel: usesLedgerAccounts ? getLedgerAccountLabel : undefined,
      onChange: (value: string) => {
        setStepCategoryOverrides((current) => {
          const next = { ...current };
          stepSelectedIdsArray.forEach((transactionId) => {
            next[transactionId] = value;
          });
          return next;
        });
      },
    }];
  }, [
    activeStepId,
    activeTab,
    stepBulkEditValues.category,
    stepSelectedIdsArray,
    stepSplitsByCompleteness,
    usesLedgerAccounts,
    usesTransactionsBulkBar,
  ]);

  const stepBulkActions = useMemo<BulkAction[]>(() => {
    if (!usesTransactionsBulkBar) return [];

    if (stepSplitsByCompleteness) {
      if (activeTab === "pending") {
        return [
          {
            id: "post",
            label: "Post",
            variantType: "primary",
            disabled: !stepBulkPostReady,
            onClick: () => {
              stepSelectedIdsArray.forEach((transactionId) => {
                const transaction = transactions.find((item) => item.id === transactionId);
                if (!transaction) return;
                const category = stepCategoryOverrides[transactionId] ?? transaction.category ?? "";
                if (!hasTransactionCategoryValue(category)) return;
                postTransaction(transactionId, {
                  defaultProcessingMode: transaction.defaultProcessingMode ?? "create",
                  contact: transaction.contact,
                  category,
                  vatRate: transaction.vatRate,
                });
              });
              finishStepBulkAction(
                `${stepSelectedIdsArray.length} transactions posted successfully.`,
              );
            },
          },
          {
            id: "exclude",
            label: "Exclude",
            variantType: "secondary",
            onClick: () => {
              setTransactionsStatus(stepSelectedIdsArray, "excluded");
              finishStepBulkAction(
                `${stepSelectedIdsArray.length} transactions excluded successfully.`,
              );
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
          setTransactionsStatus(stepSelectedIdsArray, "unprocessed");
          finishStepBulkAction(
            activeTab === "posted"
              ? `${stepSelectedIdsArray.length} posted transactions returned to Pending.`
              : `${stepSelectedIdsArray.length} excluded transactions restored to Pending.`,
          );
        },
      }];
    }

    return [{
      id: "mark-reviewed",
      label: completionLabel,
      variantType: "primary",
      onClick: markStepSelectionReviewedAndClose,
    }];
  }, [
    activeTab,
    completionLabel,
    finishStepBulkAction,
    markStepSelectionReviewedAndClose,
    postTransaction,
    setTransactionsStatus,
    stepCategoryOverrides,
    stepBulkPostReady,
    stepSelectedIdsArray,
    stepSplitsByCompleteness,
    transactions,
    usesTransactionsBulkBar,
  ]);

  /**
   * PROTOTYPE: the balance the bank reports against the balance Sage holds, and
   * the gap the transactions still waiting account for.
   */
  const headerBalances = (() => {
    if (!currentAccount) return null;

    const waiting = currentAccount.transactions
      .filter((transaction) => transaction.status === "unprocessed")
      .reduce((total, transaction) => total + transaction.amount, 0);

    return {
      bank: currentAccount.balance,
      sage: currentAccount.balance - waiting,
      difference: waiting,
    };
  })();

  const reconnectWarning = currentAccount
    ? getAccountReconnectWarning(currentAccount)
    : undefined;
  const showReconnectBanner = Boolean(reconnectWarning && showReconnectMessage);
  const showCopilotBannerInFigures = Boolean(
    currentAccount && pendingTransactionCount > 0,
  );

  /** The page's own ⋯ menu — shown beside the balances on the merged header. */
  const headerActionsMenu = (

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
  );

  return (
    <div className="bank-accounts-page bank-accounts-page--v1" aria-label={title}>
      {showReconnectBanner ? (
        <BankReconnectWarning warning={reconnectWarning!} variant="banner" />
      ) : null}

      {showMergedHeader && headerBalances ? (
        <header className="bank-accounts-page__header bank-accounts-page__header--merged">
          <div className="bank-accounts-page__header-main">
            <div className="bank-accounts-page__header-identity">
              <div className="bank-accounts-page__header-title-row">
                <BankAccountLogoStack domains={headerLogoDomains} />
                <h1 className="bank-accounts-page__title">{title}</h1>
              </div>

              <div className="bank-accounts-page__header-account" ref={accountMenuWrapRef}>
                <button
                  ref={accountMenuTriggerRef}
                  type="button"
                  className={`bank-accounts-page__header-account-trigger${
                    accountMenuOpen
                      ? " bank-accounts-page__header-account-trigger--open"
                      : ""
                  }`}
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  aria-label={`Choose bank account. Current: ${headerAccountLabel}`}
                  onClick={toggleAccountMenu}
                >
                  <span className="bank-accounts-page__header-account-switch">
                    <span>{headerAccountLabel}</span>
                    <span className="bank-accounts-page__header-account-chevron" aria-hidden>
                      <ShellIcon icon={IconChevronDown} size={16} />
                    </span>
                  </span>
                  <span className="bank-accounts-page__header-account-divider" aria-hidden>
                    ·
                  </span>
                  <span className="bank-accounts-page__header-account-sync">
                    Synced {currentAccount?.lastSyncedAt}
                  </span>
                </button>

                {accountMenuMounted ? (
                  <div
                    className={`bank-accounts-page__header-account-menu${
                      accountMenuOpen
                        ? " bank-accounts-page__header-account-menu--open"
                        : ""
                    }`}
                    role="menu"
                    aria-label="Bank accounts"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      aria-current={
                        selectedAccountValue === ALL_ACCOUNTS_VALUE ? "true" : undefined
                      }
                      className={`bank-accounts-page__header-account-menu-item${
                        selectedAccountValue === ALL_ACCOUNTS_VALUE
                          ? " bank-accounts-page__header-account-menu-item--current"
                          : ""
                      }`}
                      onClick={() => {
                        setSelectedAccountValue(ALL_ACCOUNTS_VALUE);
                        closeAccountMenu();
                      }}
                    >
                      <BankAccountLogoStack
                        domains={BANK_ACCOUNTS.map(({ institutionDomain }) => institutionDomain)}
                      />
                      <span className="bank-accounts-page__header-account-menu-copy">
                        <span>All accounts</span>
                        <small>{connectedAccountCount} connected accounts</small>
                      </span>
                    </button>
                    {BANK_ACCOUNTS.map((bankAccount) => (
                      <button
                        key={bankAccount.id}
                        type="button"
                        role="menuitem"
                        aria-current={
                          selectedAccountValue === bankAccount.id ? "true" : undefined
                        }
                        className={`bank-accounts-page__header-account-menu-item${
                          selectedAccountValue === bankAccount.id
                            ? " bank-accounts-page__header-account-menu-item--current"
                            : ""
                        }`}
                        onClick={() => {
                          setSelectedAccountValue(bankAccount.id);
                          closeAccountMenu();
                        }}
                      >
                        <BankAccountLogoStack domains={[bankAccount.institutionDomain]} />
                        <span className="bank-accounts-page__header-account-menu-copy">
                          <span>{bankAccount.name}</span>
                          <small>Last synced {bankAccount.lastSyncedAt}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="bank-accounts-page__header-financials">
              <dl className="bank-accounts-page__header-metrics">
                <div className="bank-accounts-page__header-metric">
                  <dt>Bank balance</dt>
                  <dd>{formatBankBalance(headerBalances.bank)}</dd>
                </div>
                <div className="bank-accounts-page__header-metric">
                  <dt>Sage balance</dt>
                  <dd>{formatBankBalance(headerBalances.sage)}</dd>
                </div>
                <div className="bank-accounts-page__header-metric">
                  <dt>Difference</dt>
                  <dd>{formatBankBalance(headerBalances.difference)}</dd>
                </div>
              </dl>

              <div className="bank-accounts-page__header-financial-actions">
                {headerActionsMenu}
              </div>
            </div>
          </div>
        </header>
      ) : (
      <header className="bank-accounts-page__header">
        <div className="bank-accounts-page__heading">
          {showTransactionControls ? null : institutionDomains.length ? (
            <BankInstitutionLogo institutionDomains={institutionDomains} />
          ) : null}
          <div className="bank-accounts-page__header-copy">
            <div className="bank-accounts-page__title-row">
              <h1 className="bank-accounts-page__title">{title}</h1>
            </div>
            {showTransactionControls ? periodControls : null}
            {showTransactionControls ? null : account ? (
              <p className="bank-accounts-page__subtitle">
                {accountSubtitle(account)}
              </p>
            ) : null}
          </div>
        </div>
        {account && !showTransactionControls ? headerActionsMenu : null}
      </header>
      )}

      {showMergedHeader ? (
        <section
          className={copilotPatternsOpen
            ? "bank-accounts-page__copilot-learning-tile bank-accounts-page__copilot-learning-tile--expanded"
            : "bank-accounts-page__copilot-learning-tile"}
          aria-labelledby="bank-copilot-learning-title"
        >
          <div className="bank-accounts-page__copilot-learning-copy">
            <h2 id="bank-copilot-learning-title">
              Copilot is learning from your banking history
            </h2>
            <p className="bank-accounts-page__copilot-learning-summary">
              <span>Last 30 days: 79 of 85 suggestions posted unchanged</span>
              <span className="bank-accounts-page__copilot-learning-separator" aria-hidden />
              <span>93% accuracy, up from 85%</span>
            </p>
          </div>

          <div className="bank-accounts-page__copilot-learning-actions">
            <ButtonNext
              className="bank-accounts-page__copilot-learning-action"
              size="medium"
              variantType="subtle"
              onClick={() => navigate(PRODUCT_SHELL_ROUTES.bankingRules)}
            >
              Manage bank rules
            </ButtonNext>
            <ButtonNext
              className="bank-accounts-page__copilot-learning-action"
              size="medium"
              variantType="subtle"
              aria-expanded={copilotPatternsOpen}
              aria-controls="bank-copilot-learning-patterns"
              onClick={() => setCopilotPatternsOpen((current) => !current)}
            >
              <span className="bank-accounts-page__copilot-pattern-toggle-label">
                <span>{copilotPatternsOpen ? "Hide patterns" : "Review 3 patterns"}</span>
                <span
                  className="bank-accounts-page__copilot-pattern-toggle-sizer"
                  aria-hidden
                >
                  Review 3 patterns
                </span>
              </span>
              <ShellIcon icon={IconChevronDown} size={16} />
            </ButtonNext>
          </div>

          {copilotPatternsOpen ? (
            <div
              className="bank-accounts-page__copilot-patterns"
              id="bank-copilot-learning-patterns"
            >
              <p className="bank-accounts-page__copilot-patterns-intro">
                Automate recurring transactions by approving these rules.
              </p>

              <div className="bank-accounts-page__copilot-pattern-list">
                {COPILOT_LEARNING_PATTERNS.map((pattern) => {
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

        <Sidebar
          open={stepFiltersOpen}
          onCancel={() => setStepFiltersOpen(false)}
          header={<h2 className="bank-accounts-page__filters-title">Filters</h2>}
          aria-label="Filters"
        >
          {accountFilterControls}

          <Select
            id="accountant-step-category-filter"
            name="accountant-step-category-filter"
            label={usesLedgerAccounts ? "Ledger account" : "Category"}
            value={stepCategoryFilter}
            onChange={(event) => setStepCategoryFilter(event.target.value)}
          >
            <Option
              text={usesLedgerAccounts ? "All ledger accounts" : "All categories"}
              value={ALL_CATEGORIES_VALUE}
            />
            {ALL_TRANSACTION_CATEGORY_LABELS.map((option) => (
              <Option
                key={option}
                text={usesLedgerAccounts ? getLedgerAccountLabel(option) : option}
                value={option}
              />
            ))}
          </Select>

          <Checkbox
            id="accountant-step-attachments-filter"
            name="accountant-step-attachments-filter"
            label="Only transactions with attachments"
            checked={stepAttachmentsOnly}
            onChange={(event) => setStepAttachmentsOnly(event.target.checked)}
          />

          <ButtonNext
            variantType="secondary"
            onClick={() => {
              setStepCategoryFilter(ALL_CATEGORIES_VALUE);
              setStepAttachmentsOnly(false);
              setSelectedAccountValue(ALL_ACCOUNTS_VALUE);
              changeTaxYear(getTaxYearStartYear());
              setSelectedQuarterId(getCurrentMtdItQuarter().id);
            }}
          >
            Clear filters
          </ButtonNext>
        </Sidebar>
      {bulkEditField ? (
        <Dialog
          open
          onCancel={() => setBulkEditField(null)}
          title={usesLedgerAccounts && bulkEditField === "category"
            ? "Add or edit ledger account"
            : BULK_EDIT_FIELDS[bulkEditField].title}
          subtitle={`${bulkEditSelectedIds.length} selected`}
          size="extra-small"
        >
          <div className="bank-accounts-page__categorise-field">
            <Select
              id="accountant-bulk-edit-field"
              name="accountant-bulk-edit-field"
              label={usesLedgerAccounts && bulkEditField === "category"
                ? "Ledger account"
                : BULK_EDIT_FIELDS[bulkEditField].label}
              mb={0}
              value={bulkEditValue}
              onChange={(event) => setBulkEditValue(event.target.value)}
            >
              {bulkEditOptions.map((option) => (
                <Option
                  key={option}
                  text={usesLedgerAccounts && bulkEditField === "category"
                    ? getLedgerAccountLabel(option)
                    : option}
                  value={option}
                />
              ))}
            </Select>
          </div>

          <ButtonNext onClick={applyBulkEdit}>
            Apply {BULK_EDIT_FIELDS[bulkEditField].label.toLowerCase()}
          </ButtonNext>
          <ButtonNext variantType="secondary" onClick={() => setBulkEditField(null)}>
            Cancel
          </ButtonNext>
        </Dialog>
      ) : null}

      {/* The Transactions view goes straight from the heading to the feed. */}
      {currentAccount && !showTransactionControls ? (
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

      {usesAccountantStepTable && currentAccount ? (
        <div
          className="bank-accounts-page__panel"
          role="region"
          aria-label={`${accountantStep.label} transactions`}
        >

          {accountantModeActive ? (
            <AccountantModeSteps
              steps={availableSteps}
              statuses={accountantStepStatuses}
            progress={accountantStepProgress}
              selectedStepId={activeStepId}
              onSelectStep={selectStep}
            />
          ) : null}

          {activeStepId === "balance-reconciliation" && currentAccount ? (
            <AccountantReconciliationTotals
              transactions={accountantStepTransactions}
              reconciledIds={reconciledIds}
              targetBalance={currentAccount.balance}
            />
          ) : null}

          <div className="accountant-step-layout">
            <div className="accountant-step-layout__table">
          {stepHasToolbar && stepBulkMode && !usesTransactionsBulkBar ? (
            <AccountantStepToolbar
                bulkMode={stepBulkMode}
                onBulkModeChange={setStepBulkMode}
                searchQuery={stepSearchQuery}
                onSearchChange={setStepSearchQuery}
                onOpenFilters={() => setStepFiltersOpen(true)}
                activeFilterCount={stepActiveFilterCount}
                visibleIds={visibleStepTransactions.map((transaction) => transaction.id)}
                allIds={reviewStateTransactions.map((transaction) => transaction.id)}
                selectedIds={stepSelectedIds}
                onSelectionChange={(ids) => setStepSelectedIds(new Set(ids))}
                completionLabel={completionLabel}
                actions={[
                  {
                    id: "mark-complete",
                    label: completionLabel,
                    onClick: markStepSelectionReviewed,
                  },
                  // Only the transaction steps edit fields in bulk.
                  ...(stepUsesClientTableFormat(activeStepId) ? fieldActions : []),
                ]}
              />
          ) : null}

          {accountantModeActive && stepHasToolbar ? (
            stepBulkMode && usesTransactionsBulkBar ? (
              <div className="bank-accounts-page__tabs-bar">
                <BulkActionsBar
                  actions={stepBulkActions}
                  editFields={stepBulkEditFields}
                  allItemsSelected={stepSelectionAllIds.length > 0
                    && stepSelectionAllIds.every((id) => stepSelectedIds.has(id))}
                  allPageItemsSelected={stepSelectionVisibleIds.length > 0
                    && stepSelectionVisibleIds.every((id) => stepSelectedIds.has(id))}
                  hasPagination={stepSelectionVisibleIds.length < stepSelectionAllIds.length}
                  pageItemCount={stepSelectionVisibleIds.length}
                  selectedCount={stepSelectedIds.size}
                  totalCount={stepSelectionAllIds.length}
                  onClearSelection={clearStepBulkSelection}
                  onClose={clearStepBulkSelection}
                  onSelectAllItems={() => setStepSelectedIds(new Set(stepSelectionAllIds))}
                  onSelectPageItems={() => setStepSelectedIds(new Set(stepSelectionVisibleIds))}
                />
              </div>
            ) : !stepBulkMode ? (
              <div className="bank-accounts-page__tabs-bar">
                {stepTabsToggle}

                <div className="bank-accounts-page__tabs-bar-actions">
                  <AccountantStepTableToolbar
                    searchQuery={stepSearchQuery}
                    onSearchChange={setStepSearchQuery}
                    onOpenFilters={() => setStepFiltersOpen(true)}
                    activeFilterCount={stepActiveFilterCount}
                    columnOptions={stepColumnOptions}
                    hiddenColumns={stepHiddenColumns}
                    onHiddenColumnsChange={setStepHiddenColumns}
                  />
                  <ReviewWithCopilotButton
                    remainingCount={pendingTransactionCount}
                    processedCount={postedTransactionCount}
                  />
                </div>
              </div>
            ) : null
          ) : null}

          {usesTransactionsBulkBar && bulkActionFeedback ? (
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

            <AccountantStepTable
              step={accountantStep}
              transactions={visibleStepTransactions}
              accountName={currentAccount.name}
              // The workflow client reads its rows without the bank account.
              showBankAccount={stepShowBankAccount}
              ledgerAccounts={view === "accountant"}
              hiddenColumns={stepHiddenColumns}
              completionLabel={completionLabel}
              requireCategoryForCompletion={
                activeStepId === "complete-data" && clientTableFormat === "bank-transactions"
              }
              blankCategory={
                activeStepId === "complete-data" && stepReviewState === "requires-review"
              }
              showSelection={stepHasToolbar && activeStepId !== "balance-reconciliation"}
              reconciledIds={reconciledIds}
              onReconciledChange={handleReconciledChange}
              selectedIds={stepSelectedIds}
              onSelectedChange={handleStepSelectedChange}
              onSelectAllChange={(selected) => {
                if (selected) setStepBulkMode(true);
                setStepSelectedIds(
                  selected
                    ? new Set(visibleStepTransactions.map((transaction) => transaction.id))
                    : new Set(),
                );
              }}
              emptyMessage={
                stepHasToolbar && stepReviewState === "requires-review"
                  ? "Everything in this period has been reviewed."
                  : stepHasToolbar
                    ? "Nothing has been reviewed in this period yet."
                    : "No transactions fall inside this period for this step."
              }
              categoryOverrides={stepCategoryOverrides}
              onCategoryChange={(transactionId, category) =>
                setStepCategoryOverrides((current) => ({ ...current, [transactionId]: category }))
              }
              rowActions={
                stepUsesClientTableFormat(activeStepId)
                  ? fieldActions.map((action) => ({
                      ...action,
                      // The menu acts on its own row, so it becomes the selection.
                      onClick: (transactionId: string) => {
                        setStepSelectedIds(new Set([transactionId]));
                        action.onClick();
                      },
                    }))
                  : undefined
              }
              onMarkRowReviewed={
                activeStepId === "balance-reconciliation"
                  ? undefined
                  : activeStepId === "complete-data"
                    ? (transactionId: string) => {
                        const transaction = transactions.find((item) => item.id === transactionId);
                        if (!transaction) return;
                        const category = stepCategoryOverrides[transactionId]
                          ?? transaction.category
                          ?? "";
                        if (!hasTransactionCategoryValue(category)) return;
                        postTransaction(transactionId, {
                          defaultProcessingMode: transaction.defaultProcessingMode ?? "create",
                          contact: transaction.contact,
                          category,
                          vatRate: transaction.vatRate,
                        });
                      }
                    : (transactionId: string) =>
                        setStepReviewedIds((current) => ({
                          ...current,
                          [activeStepId]: new Set([...current[activeStepId], transactionId]),
                        }))
              }
            />
            </div>

          </div>
        </div>
      ) : (
      <div className="bank-accounts-page__tabs">
        {usesWorkflowChrome ? (
          <>

            {accountantModeActive ? (
              <AccountantModeSteps
                steps={availableSteps}
                statuses={accountantStepStatuses}
                progress={accountantStepProgress}
                selectedStepId={activeStepId}
                onSelectStep={selectStep}
              />
            ) : null}

          </>
        ) : null}

        <div
          className={`bank-accounts-page__tabs-bar${
            usesWorkflowChrome && !usesSlimReviewTabsBar
              ? " bank-accounts-page__tabs-bar--hidden"
              : ""
          }`}
        >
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
              {stepTabsToggle}

              <div className="bank-accounts-page__tabs-bar-actions">
                {currentAccount ? (
                  <BankTransactionToolbar
                    activeTab={activeTab}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    filters={filters}
                    onFiltersChange={setFilters}
                    hiddenColumns={hiddenColumns}
                    onHiddenColumnsChange={setHiddenColumns}
                    bankAccountOptions={bankAccountFilterOptions}
                  />
                ) : null}
                {view === "client" ? (
                  <ReviewWithCopilotButton
                    remainingCount={pendingTransactionCount}
                    processedCount={postedTransactionCount}
                  />
                ) : null}
              </div>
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
              // The step is part of the key: each step seeds its rows from its
              // own data, so a row must not carry state across from the last.
              key={`${activeStepId}:${activeTab}:${bulkActionsActive}:${searchQuery}:${JSON.stringify(filters)}`}
              account={currentAccount}
              activeTab={activeTab}
              isVisible
              searchQuery={searchQuery}
              filters={filters}
              hiddenColumns={tableHiddenColumns}
              showAttachments={usesWorkflowChrome}
              // Step 2 reviews finished bookkeeping, so nothing is left blank.
              blankCategory={
                activeStepId === "complete-data" && clientCompletion === "incomplete"
              }
              completionLabel={completionLabel}
              simplifiedCategory={usesWorkflowChrome}
              // Period review posts to nominal codes; the client's own pages
              // keep the plain category wording.
              ledgerAccounts={view === "accountant"}
              matchAction={activeStepId === "match-invoices"}
              // Books kept on the Create / Match workflow reconcile to the
              // penny; a review-list client just ties invoices to the payment.
              matchRequiresAmount={clientTableFormat === "match-invoices"}
              showInvoiceColumns={activeStepId === "match-invoices"}
              // Step 1 / Banking has no line actions; step 2 does.
              showRowActions={
                stepUsesClientTableFormat(activeStepId) || activeStepId === "match-invoices"
              }
              rowActions={
                stepUsesClientTableFormat(activeStepId)
                  ? fieldActions.map((action) => ({
                      ...action,
                      onClick: (transactionId: string) => {
                        setTransactionsSelected([transactionId]);
                        action.onClick();
                      },
                    }))
                  : undefined
              }
              selectionAlwaysVisible={
                activeStepId !== "match-invoices" || accountantModeActive
              }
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
      )}
    </div>
  );
}
