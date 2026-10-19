import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  IconChevronDown,
  IconCircleCheck,
  IconDotsVertical,
  IconFilter2,
  IconPaperclip,
  IconTrash,
} from "@tabler/icons-react";
import { ActionPopover, ActionPopoverItem } from "carbon-react/lib/components/action-popover";
import Badge from "carbon-react/lib/components/badge";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox, CheckboxGroup } from "carbon-react/lib/components/checkbox";
import DateInput from "carbon-react/lib/components/date";
import Dialog from "carbon-react/lib/components/dialog";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import Link from "carbon-react/lib/components/link";
import Message from "carbon-react/lib/components/message";
import Pager from "carbon-react/lib/components/pager";
import Pill from "carbon-react/lib/components/pill";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import { RadioButton, RadioButtonGroup } from "carbon-react/lib/components/radio-button";
import { MultiSelect, Option, OptionGroupHeader, Select } from "carbon-react/lib/components/select";
import Sidebar from "carbon-react/lib/components/sidebar";
import Switch from "carbon-react/lib/components/switch";
import Textarea from "carbon-react/lib/components/textarea";
import Textbox from "carbon-react/lib/components/textbox";
import SageAiSparkle from "../../components/SageAiSparkle";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { APP_SHELL_FLAT_TABLE_PROPS } from "../../components/list-page/appShellFlatTableProps";
import ToolbarSearchField from "../../components/toolbar/ToolbarSearchField";
import ListPageStatusControl from "../../components/list-page/ListPageStatusControl";
import SortableFlatTableHeader, {
  type SortDirection,
} from "../../components/list-page/SortableFlatTableHeader";
import "../../components/list-page/entity-list-page.css";
import "../../components/list-page/list-page.css";
import "./bank-accounts.css";
import "./sole-trader-transactions-redesign.css";

type TransactionType = "Refund" | "Transfer";

type DraftTransaction = {
  id: string;
  date: string;
  description: string;
  account: string;
  type?: TransactionType;
  amount: string;
  moneyIn?: boolean;
  nonAllowable?: string;
  category: string;
  suggested?: boolean;
  attachments?: number;
};

type SortColumn = "date" | "description" | "account" | "type" | "amount" | "category";
type TransactionStatus = "draft" | "completed";
type CardSort = "date-newest" | "date-oldest" | "amount-high" | "amount-low";
type BankId = "hsbc" | "monzo" | "barclays" | "starling";
type TransactionDialogKind = "edit" | "comments" | "delete";

type TransactionDialogState = {
  kind: TransactionDialogKind;
  status: TransactionStatus;
  transaction: DraftTransaction;
};

type FilterValues = {
  dateRange: string;
  categorisedBy: "all" | "copilot";
  categories: string[];
  description: string;
  moneyIn: boolean;
  moneyOut: boolean;
  amountFrom: string;
  amountTo: string;
  manualTransaction: boolean;
  connectedBank: boolean;
  uploadedReceipt: boolean;
  importedStatement: boolean;
  customDateFrom: string;
  customDateTo: string;
};

function CopilotMark() {
  return <SageAiSparkle size={20} />;
}

const CATEGORY_OPTIONS = [
  "Non-business money in",
  "Turnover",
  "Other business money in",
  "Grants and funding",
  "Sale of assets",
  "Advertising and marketing",
  "Bank, credit card and other finance charges",
  "Business and other expenses",
  "Cars, vans and travel expenses",
  "Materials and other costs",
];

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Non-business money in": "Items that are not earnings of this business.",
  Turnover: "Income from the sale of goods or services.",
  "Other business money in": "Any other business income not included in turnover.",
  "Grants and funding": "Grants or payments received to support this business.",
  "Sale of assets": "Sale of assets such as machinery, equipment, and business vehicles.",
  "Advertising and marketing": "Costs of promoting and marketing your business.",
  "Bank, credit card and other finance charges": "Bank fees, card charges, and other finance costs.",
  "Business and other expenses": "Other allowable costs incurred by the business.",
  "Cars, vans and travel expenses": "Business vehicle, mileage, and travel costs.",
  "Materials and other costs": "Materials, stock, and other direct business costs.",
};

const BANK_ACCOUNTS: readonly {
  id: BankId;
  label: string;
  accountName: string;
  number: string;
  transactionCount: number;
  logo: string;
  logoClass: string;
  warning?: string;
}[] = [
  {
    id: "hsbc",
    label: "Main Account",
    accountName: "HSBC Current Account",
    number: "****4821",
    transactionCount: 2,
    logo: "/logos/hsbc-bank.svg",
    logoClass: "st-transactions-redesign__bank-logo--hsbc",
  },
  {
    id: "monzo",
    label: "Bank Account",
    accountName: "Monzo Business",
    number: "****1046",
    transactionCount: 5,
    logo: "/logos/monzo-bank.svg",
    logoClass: "st-transactions-redesign__bank-logo--monzo",
  },
  {
    id: "barclays",
    label: "Business Account",
    accountName: "Barclays Business Current Account",
    number: "****7319",
    transactionCount: 1,
    logo: "/logos/barclays.co.uk.png",
    logoClass: "st-transactions-redesign__bank-logo--barclays",
    warning: "Connection expires in 4 days",
  },
  {
    id: "starling",
    label: "Everyday Account",
    accountName: "Starling Business Account",
    number: "****2684",
    transactionCount: 0,
    logo: "/logos/starlingbank.com.png",
    logoClass: "st-transactions-redesign__bank-logo--starling",
  },
];

const ALL_BANK_IDS = new Set<BankId>(BANK_ACCOUNTS.map((bank) => bank.id));

function bankIdForAccount(account: string): BankId | null {
  const normalized = account.toLowerCase();
  if (normalized.includes("hsbc")) return "hsbc";
  if (normalized.includes("monzo")) return "monzo";
  if (normalized.includes("barclays")) return "barclays";
  if (normalized.includes("starling")) return "starling";
  return null;
}

function selectedBanksSummary(selectedBankIds: ReadonlySet<BankId>) {
  const names = BANK_ACCOUNTS.filter((bank) => selectedBankIds.has(bank.id)).map((bank) => {
    if (bank.id === "barclays") return "Barclays";
    if (bank.id === "monzo") return "Monzo";
    if (bank.id === "starling") return "Starling";
    return "HSBC";
  });
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  if (names.length === 3) return `${names[0]}, ${names[1]} & ${names[2]}`;
  const additionalCount = names.length - 3;
  return `${names.slice(0, 3).join(", ")} & ${additionalCount} ${additionalCount === 1 ? "other" : "others"}`;
}

function BankSelector({
  selectedBankIds,
  onChange,
  open,
  onOpenChange,
}: {
  selectedBankIds: ReadonlySet<BankId>;
  onChange: (bankIds: ReadonlySet<BankId>) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const allSelected = BANK_ACCOUNTS.every((bank) => selectedBankIds.has(bank.id));
  const selectedBanks = ["monzo", "barclays", "hsbc", "starling"]
    .map((bankId) => BANK_ACCOUNTS.find((bank) => bank.id === bankId))
    .filter((bank): bank is (typeof BANK_ACCOUNTS)[number] => Boolean(bank && selectedBankIds.has(bank.id)));
  const visibleSelectedBanks = selectedBanks.slice(0, 3);
  const additionalSelectedBankCount = selectedBanks.length - visibleSelectedBanks.length;

  const toggleBank = (bankId: BankId) => {
    if (allSelected) {
      onChange(new Set<BankId>([bankId]));
      return;
    }

    const next = new Set(selectedBankIds);
    if (next.has(bankId)) next.delete(bankId);
    else next.add(bankId);
    onChange(next);
  };

  return (
    <PopoverContainer
      position="right"
      open={open}
      onOpen={() => onOpenChange(true)}
      onClose={() => onOpenChange(false)}
      openButtonAriaLabel="Choose transaction accounts"
      containerAriaLabel="Choose transaction accounts"
      p={0}
      borderRadius="borderRadius200"
      renderOpenComponent={({
        ref,
        onClick,
        tabIndex,
        id,
        "aria-label": ariaLabel,
        "aria-expanded": ariaExpanded,
        "aria-haspopup": ariaHasPopup,
        "data-element": dataElement,
      }) => (
        <div className="st-transactions-redesign__identity">
          <span
            className="st-transactions-redesign__bank-logos"
            role="img"
            aria-label={
              selectedBankIds.size > 0
                ? `Selected accounts: ${selectedBanksSummary(selectedBankIds)}`
                : "No transaction accounts selected"
            }
          >
            {visibleSelectedBanks.map((bank) => (
              <span
                key={bank.id}
                className={`st-transactions-redesign__bank-logo ${bank.logoClass}`}
              >
                <img src={bank.logo} alt="" />
              </span>
            ))}
            {additionalSelectedBankCount > 0 ? (
              <span className="st-transactions-redesign__bank-logo st-transactions-redesign__bank-logo--additional">
                +{additionalSelectedBankCount}
              </span>
            ) : null}
          </span>
          <div>
            <div className="st-transactions-redesign__title-row">
              <h1>Transactions</h1>
              <button
                type="button"
                ref={ref}
                className="st-transactions-redesign__account-button"
                tabIndex={tabIndex}
                onClick={onClick}
                id={id}
                data-element={dataElement}
                aria-label={ariaLabel}
                aria-expanded={ariaExpanded}
                aria-haspopup={ariaHasPopup}
              >
                <ShellIcon icon={IconChevronDown} size={16} />
              </button>
              {selectedBankIds.has("barclays") ? (
                <span className="st-transactions-redesign__header-bank-warning">
                  <Message
                    open
                    size="medium"
                    variant="warning-subtle"
                    title={allSelected ? "Barclays connection expires in 4 days" : "Connection expires in 4 days"}
                  />
                </span>
              ) : null}
            </div>
            {selectedBankIds.size > 0 ? <p>{selectedBanksSummary(selectedBankIds)}</p> : null}
          </div>
        </div>
      )}
      renderCloseComponent={() => (
        <span className="st-transactions-redesign__bank-selector-close-slot" aria-hidden="true" />
      )}
    >
      <div className="st-transactions-redesign__bank-selector-panel">
        <div className="st-transactions-redesign__bank-selector-all">
          <Checkbox
            id="transactions-bank-selector-all"
            name="transactions-bank-selector-all"
            aria-label="All accounts"
            size="small"
            checked={allSelected}
            mb={0}
            onChange={() =>
              onChange(allSelected ? new Set<BankId>() : new Set<BankId>(ALL_BANK_IDS))
            }
          />
          <span>
            <strong>All accounts</strong>
          </span>
        </div>

        <div className="st-transactions-redesign__bank-selector-list">
          {BANK_ACCOUNTS.map((bank) => (
            <div className="st-transactions-redesign__bank-selector-option" key={bank.id}>
              <Checkbox
                id={`transactions-bank-selector-${bank.id}`}
                name={`transactions-bank-selector-${bank.id}`}
                aria-label={bank.accountName}
                size="small"
                checked={!allSelected && selectedBankIds.has(bank.id)}
                mb={0}
                onChange={() => toggleBank(bank.id)}
              />
              <span className={`st-transactions-redesign__bank-logo ${bank.logoClass}`} aria-hidden="true">
                <img src={bank.logo} alt="" />
              </span>
              <span className="st-transactions-redesign__bank-selector-details">
                <strong>{bank.label}</strong>
                <span>{bank.accountName}</span>
                <span>{bank.number}</span>
              </span>
              {bank.transactionCount > 0 ? (
                <Pill pillRole="status" colorVariant="neutral" fill={false} size="S">
                  {`${bank.transactionCount} draft`}
                </Pill>
              ) : null}
              {bank.warning ? (
                <div className="st-transactions-redesign__bank-selector-warning">
                  <Message open size="medium" variant="warning-subtle" title={bank.warning} />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </PopoverContainer>
  );
}

const TRANSACTION_PAGE_SIZE_OPTIONS = [10, 25, 50].map((size) => ({
  id: String(size),
  name: size,
}));

const EMPTY_FILTERS: FilterValues = {
  dateRange: "last-3-months",
  categorisedBy: "all",
  categories: [],
  description: "",
  moneyIn: false,
  moneyOut: false,
  amountFrom: "",
  amountTo: "",
  manualTransaction: false,
  connectedBank: false,
  uploadedReceipt: false,
  importedStatement: false,
  customDateFrom: "",
  customDateTo: "",
};

function activeFilterCount(filters: FilterValues, status: TransactionStatus) {
  return (
    Number(filters.dateRange !== EMPTY_FILTERS.dateRange) +
    Number(status === "draft" && filters.categorisedBy !== EMPTY_FILTERS.categorisedBy) +
    filters.categories.length +
    Number(Boolean(filters.description.trim())) +
    Number(filters.moneyIn) +
    Number(filters.moneyOut) +
    Number(Boolean(filters.amountFrom.trim())) +
    Number(Boolean(filters.amountTo.trim())) +
    Number(filters.manualTransaction) +
    Number(filters.connectedBank) +
    Number(filters.uploadedReceipt) +
    Number(filters.importedStatement)
  );
}

function dateRangeOptions(includeCustom = false) {
  return [
    <Option key="this-month" value="this-month" text="This month" />,
    <Option key="previous-month" value="previous-month" text="Previous month" />,
    <Option key="last-30-days" value="last-30-days" text="Last 30 days" />,
    <Option key="last-3-months" value="last-3-months" text="Last 3 months" />,
    <Option key="last-6-months" value="last-6-months" text="Last 6 months" />,
    <Option key="last-12-months" value="last-12-months" text="Last 12 months" />,
    ...(includeCustom
      ? [<Option key="custom" value="custom" text="Custom" />]
      : []),

    <OptionGroupHeader key="tax-year-heading" label="TAX YEAR 26/27" />,
    <Option key="tax-year-to-date" value="tax-year-to-date" text="Year to date • from 6 Apr" />,
    <Option key="tax-q1" value="tax-q1" text="Q1 • 6 Apr – 5 Jul" />,
    <Option key="tax-q2" value="tax-q2" text="Q2 • 6 Jul – 5 Oct" />,
    <Option key="tax-q3" value="tax-q3" text="Q3 • 6 Oct – 5 Jan" />,
    <Option key="tax-q4" value="tax-q4" text="Q4 • 6 Jan – 5 Apr" />,

    <OptionGroupHeader key="calendar-year-heading" label="CALENDAR YEAR 2026" />,
    <Option key="calendar-year-to-date" value="calendar-year-to-date" text="Year to date • from 1 Apr" />,
    <Option key="calendar-q1" value="calendar-q1" text="Q1 • 1 Apr – 30 Jun" />,
    <Option key="calendar-q2" value="calendar-q2" text="Q2 • 1 Jul – 30 Sep" />,
    <Option key="calendar-q3" value="calendar-q3" text="Q3 • 1 Oct – 31 Dec" />,
    <Option key="calendar-q4" value="calendar-q4" text="Q4 • 1 Jan – 31 Mar" />,
  ];
}

// Northbridge Design examples cover both concise everyday entries and realistic
// stress cases: long bank references, wrapping account names, mixed-use costs,
// large values, attachments, transfers, refunds, and incomplete categorisation.
const DRAFT_TRANSACTIONS: readonly DraftTransaction[] = [
  {
    id: "adobe",
    date: "20 Oct 2026",
    description: "Adobe Creative Cloud – monthly design software subscription",
    account: "HSBC Credit Card",
    amount: "−£56.98",
    category: "Business and other expenses",
    suggested: true,
    attachments: 1,
  },
  {
    id: "stock-image-refund",
    date: "20 Oct 2026",
    description: "Refund for cancelled stock image licence INV-0987",
    account: "Monzo Business",
    type: "Refund",
    amount: "+£120.00",
    moneyIn: true,
    category: "Business and other expenses",
    suggested: true,
  },
  {
    id: "mobile-plan",
    date: "20 Oct 2026",
    description: "EE mobile – monthly plan",
    account: "Barclays Business Current Account",
    amount: "−£46.00",
    nonAllowable: "Non-allowable £9.20",
    category: "",
    attachments: 1,
  },
  {
    id: "brand-project-payment",
    date: "19 Oct 2026",
    description: "FASTER PAYMENT RECEIVED FROM HAWTHORN & CO LTD REF NORTHBRIDGE BRAND PROJECT INV-1048",
    account: "Monzo Business",
    amount: "+£12,450.75",
    moneyIn: true,
    category: "",
  },
  {
    id: "savings-transfer-one",
    date: "18 Oct 2026",
    description: "Transfer to tax savings",
    account: "Monzo Business",
    type: "Transfer",
    amount: "−£1,500.00",
    category: "",
  },
  {
    id: "macbook",
    date: "18 Oct 2026",
    description: "Apple Store – MacBook Pro for studio and personal use",
    account: "HSBC Business Current Account",
    amount: "−£2,499.00",
    nonAllowable: "Non-allowable £499.80",
    category: "Materials and other costs",
    suggested: true,
    attachments: 2,
  },
  {
    id: "stripe",
    date: "18 Oct 2026",
    description: "Stripe payout – Northbridge Design website projects",
    account: "Monzo Business",
    amount: "+£8,420.12",
    moneyIn: true,
    category: "Turnover",
    suggested: true,
  },
  {
    id: "invoice-1052",
    date: "17 Oct 2026",
    description: "Payment received from Alder & Finch Ltd – logo design and brand guidelines INV-1052",
    account: "Monzo Business",
    amount: "+£850.00",
    moneyIn: true,
    category: "",
    attachments: 3,
  },
] as const;

function TransactionActionsMenu({
  description,
  currentTransaction,
  onTransactionAction,
}: {
  description: string;
  currentTransaction: DraftTransaction;
  onTransactionAction?: (kind: TransactionDialogKind, transaction: DraftTransaction) => void;
}) {
  return (
    <ActionPopover
      aria-label={`Actions for ${description}`}
      renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
        const {
          "aria-expanded": ariaExpanded,
          "aria-haspopup": ariaHasPopup,
          ...restAria
        } = ariaAttributes;

        return (
          <button
            type="button"
            className="entity-list-page__menu-button"
            tabIndex={tabIndex}
            data-element={dataElement}
            aria-haspopup={ariaHasPopup as "true"}
            aria-expanded={ariaExpanded === "true"}
            {...restAria}
          >
            <ShellIcon icon={IconDotsVertical} size={16} />
          </button>
        );
      }}
    >
      <ActionPopoverItem onClick={() => onTransactionAction?.("edit", currentTransaction)}>
        Edit
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => onTransactionAction?.("comments", currentTransaction)}>
        Comments
      </ActionPopoverItem>
      <ActionPopoverItem onClick={() => onTransactionAction?.("delete", currentTransaction)}>
        Delete
      </ActionPopoverItem>
    </ActionPopover>
  );
}

function AddMenu() {
  return (
    <ActionPopover
      aria-label="Add"
      rightAlignMenu
      renderButton={({ ariaAttributes }) => (
        <ButtonNext
          variantType="primary"
          size="medium"
          aria-label="Add"
          aria-haspopup="true"
          aria-expanded={ariaAttributes["aria-expanded"] === "true"}
          aria-controls={ariaAttributes["aria-controls"]}
        >
          <span className="st-transactions-redesign__button-label">
            Add
            <ShellIcon icon={IconChevronDown} size={16} />
          </span>
        </ButtonNext>
      )}
    >
      <ActionPopoverItem onClick={() => undefined}>Transaction</ActionPopoverItem>
      <ActionPopoverItem onClick={() => undefined}>Journal</ActionPopoverItem>
      <ActionPopoverItem onClick={() => undefined}>Import bank statement</ActionPopoverItem>
    </ActionPopover>
  );
}

function CopilotUsagePanel() {
  return (
    <section
      className="st-transactions-redesign__copilot-panel"
      aria-labelledby="st-copilot-usage-title"
    >
      <span className="st-transactions-redesign__copilot-accent" aria-hidden="true" />
      <div className="st-transactions-redesign__copilot-content">
        <div className="st-transactions-redesign__copilot-title-row">
          <span className="st-transactions-redesign__copilot-mark" aria-hidden="true">
            <CopilotMark />
          </span>
          <h2 id="st-copilot-usage-title">
            20 of 25 Copilot categorised transactions left this month
          </h2>
        </div>
        <div className="st-transactions-redesign__copilot-progress-row">
          <progress value="5" max="25" aria-label="5 of 25 Copilot transactions used">
            5 of 25 used
          </progress>
          <Link href="#upgrade">Upgrade plan</Link>
        </div>
      </div>
    </section>
  );
}

function FilterSidebar({
  open,
  status,
  onClose,
  onApply,
}: {
  open: boolean;
  status: TransactionStatus;
  onClose: () => void;
  onApply: (status: TransactionStatus, count: number) => void;
}) {
  const [draftFilters, setDraftFilters] = useState<FilterValues>(() => ({ ...EMPTY_FILTERS }));
  const [completedFilters, setCompletedFilters] = useState<FilterValues>(() => ({ ...EMPTY_FILTERS }));
  const filters = status === "draft" ? draftFilters : completedFilters;
  const setFilters = status === "draft" ? setDraftFilters : setCompletedFilters;
  const updateFilters = (updates: Partial<FilterValues>) =>
    setFilters((current) => ({ ...current, ...updates }));

  return (
    <Sidebar
      className="st-transactions-filter"
      open={open}
      onCancel={onClose}
      position="right"
      width="400px"
      header={<h2 className="st-transactions-filter__title">Filter</h2>}
      headerPadding={{ p: 3 }}
      aria-label={`${status === "draft" ? "Draft" : "Completed"} transaction filters`}
    >
      <form
        className="st-transactions-filter__form"
        onSubmit={(event) => {
          event.preventDefault();
          onApply(status, activeFilterCount(filters, status));
          onClose();
        }}
      >
        <div className="st-transactions-filter__fields">
          <Select
            id={`${status}-filter-date-range`}
            name={`${status}-filter-date-range`}
            label="Date range"
            size="medium"
            value={filters.dateRange}
            onChange={(event) => updateFilters({ dateRange: String(event.target.value) })}
          >
            {dateRangeOptions(true)}
          </Select>

          {filters.dateRange === "custom" ? (
            <div className="st-transactions-filter__custom-dates">
              <DateInput
                label="Date from"
                value={filters.customDateFrom}
                dateFormatOverride="dd/MM/yyyy"
                allowEmptyValue
                size="medium"
                maxWidth="100%"
                datePickerAriaLabel="Choose start date"
                onChange={(event) =>
                  updateFilters({ customDateFrom: event.target.value.formattedValue })
                }
              />
              <DateInput
                label="Date to"
                value={filters.customDateTo}
                dateFormatOverride="dd/MM/yyyy"
                allowEmptyValue
                size="medium"
                maxWidth="100%"
                datePickerAriaLabel="Choose end date"
                onChange={(event) =>
                  updateFilters({ customDateTo: event.target.value.formattedValue })
                }
              />
            </div>
          ) : null}

          {status === "draft" ? (
            <div className="st-transactions-filter__categorised-by">
              <div className="st-transactions-filter__legend">
                <CopilotMark />
                <span>Categorised by</span>
              </div>
              <RadioButtonGroup
                name="draft-filter-categorised-by"
                value={filters.categorisedBy}
                size="medium"
                onChange={(event) =>
                  updateFilters({ categorisedBy: event.target.value as FilterValues["categorisedBy"] })
                }
              >
                <RadioButton id="draft-filter-categorised-all" value="all" label="All" />
                <RadioButton id="draft-filter-categorised-copilot" value="copilot" label="Copilot" />
              </RadioButtonGroup>
            </div>
          ) : null}

          <Textarea
            id={`${status}-filter-description`}
            name={`${status}-filter-description`}
            label="Description"
            value={filters.description}
            rows={3}
            characterLimit={50}
            onChange={(event) => updateFilters({ description: event.target.value })}
          />

          <MultiSelect
            id={`${status}-filter-categories`}
            name={`${status}-filter-categories`}
            label="Categories"
            placeholder="Select a category"
            size="medium"
            wrapPillText
            value={filters.categories}
            onChange={(event) =>
              updateFilters({
                categories: Array.isArray(event.target.value)
                  ? event.target.value.map((value) => String(value))
                  : [],
              })
            }
          >
            {CATEGORY_OPTIONS.map((category) => (
              <Option key={category} value={category} text={category} />
            ))}
          </MultiSelect>

          <CheckboxGroup legend="Money movement" id={`${status}-filter-money-movement`}>
            <Checkbox
              id={`${status}-filter-money-in`}
              name={`${status}-filter-money-in`}
              label="Money in"
              checked={filters.moneyIn}
              onChange={(event) => updateFilters({ moneyIn: event.target.checked })}
            />
            <Checkbox
              id={`${status}-filter-money-out`}
              name={`${status}-filter-money-out`}
              label="Money out"
              checked={filters.moneyOut}
              onChange={(event) => updateFilters({ moneyOut: event.target.checked })}
            />
          </CheckboxGroup>

          <div className="st-transactions-filter__amounts">
            <Textbox
              id={`${status}-filter-amount-from`}
              name={`${status}-filter-amount-from`}
              label="Amount from (£)"
              size="small"
              inputMode="decimal"
              value={filters.amountFrom}
              onChange={(event) => updateFilters({ amountFrom: event.target.value })}
            />
            <Textbox
              id={`${status}-filter-amount-to`}
              name={`${status}-filter-amount-to`}
              label="Amount to (£)"
              size="small"
              inputMode="decimal"
              value={filters.amountTo}
              onChange={(event) => updateFilters({ amountTo: event.target.value })}
            />
          </div>

          <CheckboxGroup legend="Created from" id={`${status}-filter-created-from`}>
            <Checkbox
              id={`${status}-filter-manual`}
              name={`${status}-filter-manual`}
              label="Manual transaction"
              checked={filters.manualTransaction}
              onChange={(event) => updateFilters({ manualTransaction: event.target.checked })}
            />
            <Checkbox
              id={`${status}-filter-connected-bank`}
              name={`${status}-filter-connected-bank`}
              label="Connected bank"
              checked={filters.connectedBank}
              onChange={(event) => updateFilters({ connectedBank: event.target.checked })}
            />
            <Checkbox
              id={`${status}-filter-uploaded-receipt`}
              name={`${status}-filter-uploaded-receipt`}
              label="Uploaded receipt or invoice"
              checked={filters.uploadedReceipt}
              onChange={(event) => updateFilters({ uploadedReceipt: event.target.checked })}
            />
            <Checkbox
              id={`${status}-filter-imported-statement`}
              name={`${status}-filter-imported-statement`}
              label="Imported bank statement"
              checked={filters.importedStatement}
              onChange={(event) => updateFilters({ importedStatement: event.target.checked })}
            />
          </CheckboxGroup>
        </div>

        <div className="st-transactions-filter__footer">
          <ButtonNext
            type="button"
            variantType="secondary"
            size="medium"
            onClick={() => setFilters({ ...EMPTY_FILTERS })}
          >
            Clear filters
          </ButtonNext>
          <ButtonNext type="submit" variantType="primary" size="medium">
            Save
          </ButtonNext>
        </div>
      </form>
    </Sidebar>
  );
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dateForInput(date: string) {
  const [day, month, year] = date.split(" ");
  const monthNumber = MONTH_NAMES.indexOf(month) + 1;
  return monthNumber > 0 ? `${day.padStart(2, "0")}/${String(monthNumber).padStart(2, "0")}/${year}` : date;
}

function dateForTransaction(date: string) {
  const [day, month, year] = date.split("/");
  const monthName = MONTH_NAMES[Number(month) - 1];
  return day && monthName && year ? `${Number(day)} ${monthName} ${year}` : date;
}

function amountForInput(amount: string) {
  return amount.replace(/[^0-9.,]/g, "").replaceAll(",", "");
}

function formatTransactionAmount(amount: string, moneyIn = false) {
  const value = Number(amount.replaceAll(",", ""));
  if (!Number.isFinite(value)) return amount;
  const formatted = Math.abs(value).toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${moneyIn ? "+" : "−"}£${formatted}`;
}

function TransactionPanelSummary({ transaction }: { transaction: DraftTransaction }) {
  return (
    <section className="st-transaction-panel__summary" aria-label="Transaction summary">
      <span>{transaction.date}</span>
      <div>
        <h3>{transaction.description}</h3>
        <strong className={transaction.moneyIn ? "st-transactions-redesign__amount--money-in" : undefined}>
          {transaction.amount}
        </strong>
      </div>
      <p>{transaction.account}</p>
    </section>
  );
}

function EditTransactionSidebar({
  transaction,
  onClose,
  onSave,
  onDelete,
}: {
  transaction: DraftTransaction;
  onClose: () => void;
  onSave: (transaction: DraftTransaction) => void;
  onDelete: () => void;
}) {
  const [date, setDate] = useState(() => dateForInput(transaction.date));
  const [description, setDescription] = useState(transaction.description);
  const [amount, setAmount] = useState(() => amountForInput(transaction.amount));
  const [category, setCategory] = useState(transaction.category);
  const [attachments, setAttachments] = useState(transaction.attachments ?? 0);
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  return (
    <Sidebar
      className="st-transaction-panel"
      open
      onCancel={onClose}
      position="right"
      width="400px"
      header={<h2 className="st-transaction-panel__title">Edit transaction</h2>}
      headerPadding={{ p: 3 }}
      aria-label={`Edit ${transaction.description}`}
    >
      <form
        className="st-transaction-panel__form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave({
            ...transaction,
            date: date ? dateForTransaction(date) : transaction.date,
            description: description.trim() || transaction.description,
            amount: formatTransactionAmount(amount, transaction.moneyIn),
            category,
            attachments,
          });
        }}
      >
        <TransactionPanelSummary transaction={transaction} />
        <div className="st-transaction-panel__fields">
          <DateInput
            label="Date"
            value={date}
            dateFormatOverride="dd/MM/yyyy"
            allowEmptyValue
            size="medium"
            maxWidth="100%"
            datePickerAriaLabel="Choose transaction date"
            onChange={(event) => setDate(event.target.value.formattedValue)}
          />
          <div className="st-transaction-panel__description-field">
            <Textbox
              id={`edit-description-${transaction.id}`}
              name={`edit-description-${transaction.id}`}
              label="Description"
              value={description}
              characterLimit={120}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <Textbox
            id={`edit-amount-${transaction.id}`}
            name={`edit-amount-${transaction.id}`}
            label="Amount (£)"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <Select
            id={`edit-category-${transaction.id}`}
            name={`edit-category-${transaction.id}`}
            label="Category"
            size="medium"
            placeholder="Select a category"
            value={category}
            onChange={(event) => setCategory(String(event.target.value))}
          >
            <Option value="" text="Select a category" disabled />
            {CATEGORY_OPTIONS.map((option) => (
              <Option key={option} value={option} text={option} />
            ))}
          </Select>
          <div className="st-transaction-panel__read-only">
            <span>Account</span>
            <strong>{transaction.account}</strong>
          </div>
        </div>
        <div className="st-transaction-panel__secondary-actions">
          <input
            ref={attachmentInputRef}
            className="st-transaction-panel__file-input"
            type="file"
            multiple
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              const added = event.target.files?.length ?? 0;
              if (added) setAttachments((current) => current + added);
              event.target.value = "";
            }}
          />
          <ButtonNext
            type="button"
            variantType="subtle"
            size="medium"
            fullWidth
            onClick={() => attachmentInputRef.current?.click()}
          >
            <span className="st-transaction-panel__action-label">
              <ShellIcon icon={IconPaperclip} size={16} />
              Add attachment
            </span>
          </ButtonNext>
          <ButtonNext
            className="st-transaction-panel__delete-action"
            type="button"
            variantType="subtle"
            size="medium"
            fullWidth
            onClick={onDelete}
          >
            <span className="st-transaction-panel__action-label">
              <ShellIcon icon={IconTrash} size={16} className="st-transaction-panel__delete-icon" />
              Delete transaction
            </span>
          </ButtonNext>
        </div>
        <div className="st-transaction-panel__footer">
          <ButtonNext type="button" variantType="secondary" size="medium" onClick={onClose}>
            Cancel
          </ButtonNext>
          <ButtonNext type="submit" variantType="primary" size="medium">
            Save changes
          </ButtonNext>
        </div>
      </form>
    </Sidebar>
  );
}

function CommentsUpgradeDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      className="st-transaction-comments-upgrade"
      open
      size="medium-small"
      title="Add comments to your transactions"
      onCancel={onClose}
      footer={
        <div className="st-transaction-comments-upgrade__footer">
          <ButtonNext type="button" variantType="tertiary" size="medium" onClick={onClose}>
            Stay on free plan
          </ButtonNext>
          <ButtonNext type="button" variantType="primary" size="medium" onClick={onClose}>
            Upgrade plan
          </ButtonNext>
        </div>
      }
    >
      <div className="st-transaction-comments-upgrade__content">
        <p>
          Remember what a transaction was for, add extra details and give your accountant context
          when needed.
        </p>
        <p className="st-transaction-comments-upgrade__lead">
          Upgrade for less than £2 a week. You’ll also get:
        </p>
        <ul>
          <li>
            <ShellIcon icon={IconCircleCheck} size={16} className="st-transaction-comments-upgrade__list-icon" />
            <span>Unlimited invoicing, auto-categorisations and multi actions</span>
          </li>
          <li>
            <ShellIcon icon={IconCircleCheck} size={16} className="st-transaction-comments-upgrade__list-icon" />
            <span>Snap and scan receipts</span>
          </li>
          <li>
            <ShellIcon icon={IconCircleCheck} size={16} className="st-transaction-comments-upgrade__list-icon" />
            <span>2GB attachment limit</span>
          </li>
        </ul>
      </div>
    </Dialog>
  );
}

function DeleteTransactionDialog({
  transaction,
  onClose,
  onDelete,
}: {
  transaction: DraftTransaction;
  onClose: () => void;
  onDelete: () => void;
}) {
  return (
    <Dialog
      className="st-transaction-delete"
      open
      size="small"
      title="Delete transaction?"
      onCancel={onClose}
      footer={
        <div className="st-transaction-delete__footer">
          <ButtonNext variantType="secondary" size="medium" onClick={onClose}>
            Cancel
          </ButtonNext>
          <ButtonNext variantType="primary" variant="destructive" size="medium" onClick={onDelete}>
            Delete transaction
          </ButtonNext>
        </div>
      }
    >
      <div className="st-transaction-delete__content">
        <p>If you delete this transaction, it cannot be recovered.</p>
        <div className="st-transaction-delete__summary">
          <strong>{transaction.description}</strong>
          <span>{transaction.amount}</span>
        </div>
      </div>
    </Dialog>
  );
}

function CategorySelect({
  transaction,
  value,
  showCopilotMark,
  onChange,
  idSuffix = "table",
}: {
  transaction: DraftTransaction;
  value: string;
  showCopilotMark: boolean;
  onChange: (value: string) => void;
  idSuffix?: string;
}) {
  const [showDescriptions, setShowDescriptions] = useState(true);

  return (
    <span
      className={
        showCopilotMark
          ? "st-transactions-redesign__category st-transactions-redesign__category--suggested"
          : "st-transactions-redesign__category"
      }
    >
      {showCopilotMark ? (
        <span className="st-transactions-redesign__category-mark" aria-hidden="true">
          <CopilotMark />
        </span>
      ) : null}
      <Select
        id={`category-${transaction.id}-${idSuffix}`}
        name={`category-${transaction.id}-${idSuffix}`}
        aria-label={`Category for ${transaction.description}`}
        size={idSuffix === "card" ? "small" : "medium"}
        listPlacement="bottom"
        flipEnabled
        listMaxHeight={360}
        placeholder="Select a category"
        value={value}
        onChange={(event) => {
          const selectionConfirmed =
            "selectionConfirmed" in event ? event.selectionConfirmed !== false : true;
          if (!selectionConfirmed) return;
          onChange(String(event.target.value));
        }}
      >
        {CATEGORY_OPTIONS.map((category) => (
          <Option key={category} value={category} text={category}>
            <span className="st-transactions-redesign__category-option">
              <strong>{category}</strong>
              {showDescriptions ? <span>{CATEGORY_DESCRIPTIONS[category]}</span> : null}
            </span>
          </Option>
        ))}
        <Option text="Show descriptions">
          <span
            className="st-transactions-redesign__category-description-toggle"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
          >
            <Switch
              id={`category-descriptions-${transaction.id}-${idSuffix}`}
              name={`category-descriptions-${transaction.id}-${idSuffix}`}
              label="Show descriptions"
              labelInline
              labelWidth={70}
              size="small"
              checked={showDescriptions}
              onChange={(event) => setShowDescriptions(event.target.checked)}
            />
          </span>
        </Option>
      </Select>
    </span>
  );
}

function AttachmentsButton({ transaction }: { transaction: DraftTransaction }) {
  const count = transaction.attachments ?? 0;

  return (
    <ButtonNext
      className="st-transactions-redesign__attachment-button"
      variantType="subtle"
      size="small"
      aria-label={`${count} attachment${count === 1 ? "" : "s"} for ${transaction.description}`}
    >
      {count ? (
        <Badge counter={count} size="medium" variant="subtle">
          <ShellIcon icon={IconPaperclip} size={16} className="st-transactions-redesign__attachment-icon" />
        </Badge>
      ) : (
        <ShellIcon icon={IconPaperclip} size={16} className="st-transactions-redesign__attachment-icon" />
      )}
    </ButtonNext>
  );
}

type TransactionsEmptyStateVariant =
  | "draft-complete"
  | "no-results"
  | "completed-empty"
  | "no-accounts";

const EMPTY_STATE_CONTENT: Record<
  TransactionsEmptyStateVariant,
  { title: string; body: string; illustration: string }
> = {
  "draft-complete": {
    title: "You’re all caught up",
    body: "There are no draft transactions left to categorise in the selected date range.",
    illustration: "/illustrations/transactions-draft-complete.svg",
  },
  "no-results": {
    title: "No transactions match your search or filters",
    body: "Try a different search, change the date range or clear your filters.",
    illustration: "/illustrations/transactions-no-results.svg",
  },
  "completed-empty": {
    title: "No completed transactions yet",
    body: "Transactions will appear here after you categorise and save them from Draft.",
    illustration: "/illustrations/transactions-completed-empty.svg",
  },
  "no-accounts": {
    title: "Select an account to view transactions",
    body: "Choose one or more accounts from the Transactions dropdown.",
    illustration: "/illustrations/transactions-completed-empty.svg",
  },
};

function TransactionsEmptyState({
  variant,
  actionLabel,
  onAction,
}: {
  variant: TransactionsEmptyStateVariant;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const content = EMPTY_STATE_CONTENT[variant];

  return (
    <div className="st-transactions-redesign__empty-state" role="status" aria-live="polite">
      <img
        className="st-transactions-redesign__empty-state-illustration"
        src={content.illustration}
        alt=""
        aria-hidden="true"
      />
      <div className="st-transactions-redesign__empty-state-copy">
        <h2>{content.title}</h2>
        <p>{content.body}</p>
        {actionLabel && onAction ? (
          <ButtonNext variantType="primary" size="medium" onClick={onAction}>
            {actionLabel}
          </ButtonNext>
        ) : null}
      </div>
    </div>
  );
}

function TransactionsTable({
  searchTerm,
  status,
  cardSort,
  transactions,
  onComplete,
  onTransactionAction,
  onClearSearch,
  accountFilterActive = false,
  onClearFilters,
  noAccountsSelected = false,
  hasAnyTransactions = transactions.length > 0,
}: {
  searchTerm: string;
  status: TransactionStatus;
  cardSort: CardSort;
  transactions: readonly DraftTransaction[];
  onComplete?: (transaction: DraftTransaction) => void;
  onTransactionAction?: (kind: TransactionDialogKind, transaction: DraftTransaction) => void;
  onClearSearch?: () => void;
  accountFilterActive?: boolean;
  onClearFilters?: () => void;
  noAccountsSelected?: boolean;
  hasAnyTransactions?: boolean;
}) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const [categories, setCategories] = useState<Record<string, string>>(() =>
    Object.fromEntries(transactions.map((transaction) => [transaction.id, transaction.category])),
  );
  const [manuallyCategorised, setManuallyCategorised] = useState<ReadonlySet<string>>(() => new Set());
  const previousTransactionCategories = useRef<Record<string, string>>(
    Object.fromEntries(transactions.map((transaction) => [transaction.id, transaction.category])),
  );
  const [sortColumn, setSortColumn] = useState<SortColumn>("date");
  const [sortDirections, setSortDirections] = useState<Record<SortColumn, SortDirection>>({
    date: "desc",
    description: "asc",
    account: "asc",
    type: "asc",
    amount: "asc",
    category: "asc",
  });
  const sortDirection = sortDirections[sortColumn];
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  useEffect(() => {
    const nextTransactionCategories = Object.fromEntries(
      transactions.map((transaction) => [transaction.id, transaction.category]),
    );
    setCategories((current) => {
      let changed = false;
      const next = { ...current };
      Object.entries(nextTransactionCategories).forEach(([id, category]) => {
        if (previousTransactionCategories.current[id] !== category) {
          next[id] = category;
          changed = true;
        }
      });
      return changed ? next : current;
    });
    previousTransactionCategories.current = nextTransactionCategories;
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return normalized
      ? transactions.filter((transaction) =>
          [transaction.description, transaction.account, transaction.amount, transaction.category]
            .join(" ")
            .toLowerCase()
            .includes(normalized),
        )
      : [...transactions];
  }, [searchTerm, transactions]);

  const tableTransactions = useMemo(() => {
    const amountValue = (transaction: DraftTransaction) =>
      Number(transaction.amount.replace("−", "-").replace(/[^0-9.-]/g, ""));
    const textValue = (transaction: DraftTransaction) => {
      switch (sortColumn) {
        case "description":
          return transaction.description;
        case "account":
          return transaction.account;
        case "type":
          return transaction.type ?? "";
        case "category":
          return categories[transaction.id] ?? transaction.category;
        default:
          return "";
      }
    };

    return [...filteredTransactions].sort((a, b) => {
      let comparison: number;
      if (sortColumn === "date") comparison = Date.parse(a.date) - Date.parse(b.date);
      else if (sortColumn === "amount") comparison = amountValue(a) - amountValue(b);
      else comparison = textValue(a).localeCompare(textValue(b), undefined, { sensitivity: "base" });
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [categories, filteredTransactions, sortColumn, sortDirection]);

  const cardTransactions = useMemo(() => {
    const amountValue = (transaction: DraftTransaction) =>
      Number(transaction.amount.replace("−", "-").replace(/[^0-9.-]/g, ""));
    return [...filteredTransactions].sort((a, b) => {
      if (cardSort === "date-oldest") return Date.parse(a.date) - Date.parse(b.date);
      if (cardSort === "amount-high") return amountValue(b) - amountValue(a);
      if (cardSort === "amount-low") return amountValue(a) - amountValue(b);
      return Date.parse(b.date) - Date.parse(a.date);
    });
  }, [cardSort, filteredTransactions]);

  const pagerTotalRecords = filteredTransactions.length;
  const lastPage = Math.max(1, Math.ceil(pagerTotalRecords / pageSize));
  const currentPage = Math.min(page, lastPage);
  const pageTransactions = tableTransactions;
  const groupedTransactions = useMemo(() => {
    const groups = new Map<string, DraftTransaction[]>();
    cardTransactions.forEach((transaction) => {
      const group = groups.get(transaction.date) ?? [];
      group.push(transaction);
      groups.set(transaction.date, group);
    });
    return Array.from(groups.entries());
  }, [cardTransactions]);

  const allSelected =
    pageTransactions.length > 0 &&
    pageTransactions.every((transaction) => selected.has(transaction.id));

  const handleSort = (column: SortColumn) => {
    if (column === sortColumn) {
      setSortDirections((current) => ({
        ...current,
        [column]: current[column] === "asc" ? "desc" : "asc",
      }));
      return;
    }
    setSortColumn(column);
  };

  if (filteredTransactions.length === 0) {
    let emptyStateVariant: TransactionsEmptyStateVariant;
    if (noAccountsSelected) emptyStateVariant = "no-accounts";
    else if (!hasAnyTransactions) {
      emptyStateVariant = status === "draft" ? "draft-complete" : "completed-empty";
    } else if (searchTerm.trim() || accountFilterActive) emptyStateVariant = "no-results";
    else emptyStateVariant = status === "draft" ? "draft-complete" : "completed-empty";

    return (
      <section
        className={`st-transactions-redesign__table-region st-transactions-redesign__table-region--${status}`}
        aria-label={`${status === "draft" ? "Draft" : "Completed"} transactions`}
      >
        <TransactionsEmptyState
          variant={emptyStateVariant}
          actionLabel={
            emptyStateVariant === "no-results"
                ? accountFilterActive
                  ? "Clear filters"
                  : "Clear search"
                : undefined
          }
          onAction={
            emptyStateVariant === "no-results"
                ? accountFilterActive
                  ? onClearFilters
                  : onClearSearch
                : undefined
          }
        />
      </section>
    );
  }

  return (
    <section
      className={`st-transactions-redesign__table-region st-transactions-redesign__table-region--${status}`}
      aria-label={`${status === "draft" ? "Draft" : "Completed"} transactions`}
    >
      <span id={`st-select-all-${status}-transactions-label`} className="st-transactions-redesign__visually-hidden">
        Select all {status} transactions
      </span>
      <div className="list-page-table list-page-table--transactions">
        <FlatTable
          {...APP_SHELL_FLAT_TABLE_PROPS}
          caption={`${status === "draft" ? "Draft" : "Completed"} transactions`}
        >
          <FlatTableHead>
            <FlatTableRow>
              <FlatTableCheckbox
                as="th"
                data-role="selection-column"
                id={`st-select-all-${status}-transactions`}
                ariaLabelledBy={`st-select-all-${status}-transactions-label`}
                checked={allSelected}
                onChange={(event) => {
                  setSelected(
                    event.target.checked
                      ? new Set(pageTransactions.map((transaction) => transaction.id))
                      : new Set(),
                  );
                }}
              />
              <SortableFlatTableHeader key="date" label="Date" column="date" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <SortableFlatTableHeader key="description" label="Description" column="description" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <SortableFlatTableHeader key="account" label="Account" column="account" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <SortableFlatTableHeader key="type" label="Type" column="type" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <SortableFlatTableHeader key="amount" label="Amount" column="amount" activeColumn={sortColumn} direction={sortDirection} align="right" onSort={handleSort} />
              <SortableFlatTableHeader key="category" label="Category" column="category" activeColumn={sortColumn} direction={sortDirection} onSort={handleSort} />
              <FlatTableHeader align="center">Attachments</FlatTableHeader>
              <FlatTableHeader data-role="transactions-action-column-header">Actions</FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
        <FlatTableBody>
          {pageTransactions.map((transaction) => {
            const category = categories[transaction.id] ?? "";
            const isSelected = selected.has(transaction.id);
            const showCopilotMark = Boolean(category && transaction.suggested && !manuallyCategorised.has(transaction.id));
            const currentTransaction = { ...transaction, category, suggested: showCopilotMark };

            return (
              <FlatTableRow key={transaction.id} selected={isSelected}>
                <FlatTableCheckbox
                  data-role="selection-column"
                  id={`select-${transaction.id}`}
                  ariaLabelledBy={`transaction-description-${transaction.id}`}
                  checked={isSelected}
                  onChange={(event) => {
                    setSelected((current) => {
                      const next = new Set(current);
                      if (event.target.checked) next.add(transaction.id);
                      else next.delete(transaction.id);
                      return next;
                    });
                  }}
                />
                <FlatTableCell>{transaction.date}</FlatTableCell>
                <FlatTableCell id={`transaction-description-${transaction.id}`}>{transaction.description}</FlatTableCell>
                <FlatTableCell>{transaction.account}</FlatTableCell>
                <FlatTableCell>
                  {transaction.type ? (
                    <Pill pillRole="status" colorVariant="neutral" fill={false} size="S">
                      {transaction.type}
                    </Pill>
                  ) : null}
                </FlatTableCell>
                <FlatTableCell align="right">
                  <span className="list-page-table__stacked">
                    <span
                      className={`list-page-table__amount${transaction.moneyIn ? " st-transactions-redesign__amount--money-in" : ""}`}
                    >
                      {transaction.amount}
                    </span>
                    {transaction.nonAllowable ? (
                      <span className="list-page-table__secondary">{transaction.nonAllowable}</span>
                    ) : null}
                  </span>
                </FlatTableCell>
                <FlatTableCell>
                  {status === "draft" ? (
                    <CategorySelect
                      transaction={transaction}
                      value={category}
                      showCopilotMark={showCopilotMark}
                      onChange={(value) => {
                        setCategories((current) => ({ ...current, [transaction.id]: value }));
                        setManuallyCategorised((current) => new Set(current).add(transaction.id));
                      }}
                    />
                  ) : (
                    <span className="st-transactions-redesign__category-read-only">
                      {transaction.suggested ? (
                        <span className="st-transactions-redesign__category-read-only-mark" aria-hidden="true">
                          <CopilotMark />
                        </span>
                      ) : null}
                      {category}
                    </span>
                  )}
                </FlatTableCell>
                <FlatTableCell align="center"><AttachmentsButton transaction={transaction} /></FlatTableCell>
                <FlatTableCell data-role="transactions-action-column">
                  <span className={`st-transactions-redesign__row-actions${status === "completed" ? " st-transactions-redesign__row-actions--completed" : ""}`}>
                    <TransactionActionsMenu
                      description={transaction.description}
                      currentTransaction={currentTransaction}
                      onTransactionAction={onTransactionAction}
                    />
                    {status === "draft" ? (
                      <ButtonNext
                        variantType="secondary"
                        size="small"
                        disabled={!category}
                        onClick={() => onComplete?.(currentTransaction)}
                      >
                        Save
                      </ButtonNext>
                    ) : null}
                  </span>
                </FlatTableCell>
              </FlatTableRow>
            );
          })}
        </FlatTableBody>
        </FlatTable>
      </div>
      <div className="st-transactions-redesign__cards" aria-label={`${status === "draft" ? "Draft" : "Completed"} transaction cards`}>
        {groupedTransactions.map(([date, dateTransactions]) => (
          <section className="st-transactions-redesign__card-group" key={date} aria-labelledby={`${status}-${date.replaceAll(" ", "-")}`}>
            <h2 id={`${status}-${date.replaceAll(" ", "-")}`}>{date}</h2>
            {dateTransactions.map((transaction) => {
              const category = categories[transaction.id] ?? "";
              const showCopilotMark = Boolean(category && transaction.suggested && !manuallyCategorised.has(transaction.id));
              const currentTransaction = { ...transaction, category, suggested: showCopilotMark };
              return (
                <article className="st-transactions-redesign__card" key={transaction.id}>
                  <div className="st-transactions-redesign__card-summary">
                    <div className="st-transactions-redesign__card-copy">
                      <h3>{transaction.description}</h3>
                      <div className="st-transactions-redesign__card-meta">
                        <span>{transaction.account}</span>
                        {transaction.type ? (
                          <Pill pillRole="status" colorVariant="neutral" fill={false} size="S">
                            {transaction.type}
                          </Pill>
                        ) : null}
                      </div>
                    </div>
                    <span className="st-transactions-redesign__card-amount">
                      <strong className={transaction.moneyIn ? "st-transactions-redesign__amount--money-in" : undefined}>
                        {transaction.amount}
                      </strong>
                      {transaction.nonAllowable ? <span>{transaction.nonAllowable}</span> : null}
                    </span>
                  </div>
                  <div className="st-transactions-redesign__card-controls">
                    <div className="st-transactions-redesign__card-category">
                      {status === "draft" ? (
                        <CategorySelect
                          transaction={transaction}
                          value={category}
                          showCopilotMark={showCopilotMark}
                          idSuffix="card"
                          onChange={(value) => {
                            setCategories((current) => ({ ...current, [transaction.id]: value }));
                            setManuallyCategorised((current) => new Set(current).add(transaction.id));
                          }}
                        />
                      ) : (
                        <span className="st-transactions-redesign__category-read-only">
                          {transaction.suggested ? (
                            <span className="st-transactions-redesign__category-read-only-mark" aria-hidden="true">
                              <CopilotMark />
                            </span>
                          ) : null}
                          {category}
                        </span>
                      )}
                    </div>
                    <div className={`st-transactions-redesign__card-actions${status === "completed" ? " st-transactions-redesign__card-actions--completed" : ""}`}>
                      <AttachmentsButton transaction={transaction} />
                      <TransactionActionsMenu
                        description={transaction.description}
                        currentTransaction={currentTransaction}
                        onTransactionAction={onTransactionAction}
                      />
                      {status === "draft" ? (
                        <ButtonNext
                          variantType="secondary"
                          size="small"
                          disabled={!category}
                          onClick={() => onComplete?.(currentTransaction)}
                        >
                          Save
                        </ButtonNext>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ))}
      </div>
      <div className="list-page__pager">
        <Pager
          aria-label={`${status === "draft" ? "Draft" : "Completed"} transactions pagination`}
          currentPage={currentPage}
          interactivePageNumber
          totalRecords={pagerTotalRecords}
          pageSize={pageSize}
          pageSizeSelectionOptions={TRANSACTION_PAGE_SIZE_OPTIONS}
          onPagination={(nextPage, nextPageSize) => {
            setPage(nextPage);
            setPageSize(nextPageSize);
          }}
          showPageSizeSelection
          showTotalRecords
          showFirstAndLastButtons
          size="small"
        />
      </div>
    </section>
  );
}

const LIST_PAGE_STATUS_TRANSITION_MS = 280;

function tabPanelContentDelayMs() {
  if (typeof window === "undefined") return LIST_PAGE_STATUS_TRANSITION_MS;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : LIST_PAGE_STATUS_TRANSITION_MS;
}

/** Draft Transactions redesign from the Accounting Modernisation Figma source. */
export default function SoleTraderTransactionsPage() {
  const [status, setStatus] = useState<TransactionStatus>("draft");
  /** Lags `status` so list content swaps after the thumb finishes sliding (avoids mismatched flash). */
  const [panelStatus, setPanelStatus] = useState<TransactionStatus>("draft");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState("last-3-months");
  const [cardSort, setCardSort] = useState<CardSort>("date-newest");
  const [filterOpen, setFilterOpen] = useState(false);
  const [appliedFilterCounts, setAppliedFilterCounts] = useState<Record<TransactionStatus, number>>({
    draft: 0,
    completed: 0,
  });
  const [draftTransactions, setDraftTransactions] = useState<readonly DraftTransaction[]>(
    DRAFT_TRANSACTIONS,
  );
  const [completedTransactions, setCompletedTransactions] = useState<readonly DraftTransaction[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [transactionDialog, setTransactionDialog] = useState<TransactionDialogState | null>(null);
  const [selectedBankIds, setSelectedBankIds] = useState<ReadonlySet<BankId>>(
    () => new Set<BankId>(["hsbc", "monzo"]),
  );
  const [bankSelectorOpen, setBankSelectorOpen] = useState(false);
  const pageScrollRef = useRef<HTMLDivElement>(null);
  const tabPanelsRef = useRef<HTMLDivElement>(null);
  const panelStatusDelayRef = useRef<number | null>(null);

  const filterBySelectedBank = (transactions: readonly DraftTransaction[]) =>
    transactions.filter((transaction) => {
      const bankId = bankIdForAccount(transaction.account);
      return bankId ? selectedBankIds.has(bankId) : true;
    });

  const visibleDraftTransactions = filterBySelectedBank(draftTransactions);
  const visibleCompletedTransactions = filterBySelectedBank(completedTransactions);
  // Shared segmented switcher: a white thumb slides between options, with a shadow.
  const transactionStatusOptions = useMemo(
    (): readonly { id: TransactionStatus; label: string; panelId: string }[] => [
      {
        id: "draft",
        label: `Draft (${visibleDraftTransactions.length})`,
        panelId: "st-transactions-panel-draft",
      },
      {
        id: "completed",
        label: "Completed",
        panelId: "st-transactions-panel-completed",
      },
    ],
    [visibleDraftTransactions.length],
  );
  const accountFilterActive = selectedBankIds.size !== BANK_ACCOUNTS.length;
  const appliedFilterCount = appliedFilterCounts[status];

  const handleStatusChange = (nextStatus: TransactionStatus) => {
    if (nextStatus === status) return;

    if (panelStatusDelayRef.current !== null) {
      window.clearTimeout(panelStatusDelayRef.current);
      panelStatusDelayRef.current = null;
    }

    const tabPanels = tabPanelsRef.current;
    if (tabPanels) {
      tabPanels.style.minHeight = `${tabPanels.offsetHeight}px`;
    }

    setStatus(nextStatus);

    const delayMs = tabPanelContentDelayMs();
    if (delayMs === 0) {
      setPanelStatus(nextStatus);
      return;
    }

    panelStatusDelayRef.current = window.setTimeout(() => {
      setPanelStatus(nextStatus);
      panelStatusDelayRef.current = null;
    }, delayMs);
  };

  useEffect(
    () => () => {
      if (panelStatusDelayRef.current !== null) {
        window.clearTimeout(panelStatusDelayRef.current);
      }
    },
    [],
  );

  useLayoutEffect(() => {
    const scrollHost = pageScrollRef.current;
    const tabPanels = tabPanelsRef.current;
    if (tabPanels) {
      tabPanels.style.minHeight = "";
    }
    if (!scrollHost) return;
    const maxScrollTop = Math.max(0, scrollHost.scrollHeight - scrollHost.clientHeight);
    if (scrollHost.scrollTop > maxScrollTop) {
      scrollHost.scrollTop = maxScrollTop;
    }
  }, [panelStatus]);

  const clearTransactionFilters = () => {
    setSearchTerm("");
    setSelectedBankIds(new Set(ALL_BANK_IDS));
  };

  const completeTransaction = (transaction: DraftTransaction) => {
    setDraftTransactions((current) => current.filter((item) => item.id !== transaction.id));
    setCompletedTransactions((current) => [transaction, ...current]);
    setSuccessMessage("Transaction moved to Completed");
  };

  const openTransactionDialog = (
    kind: TransactionDialogKind,
    transaction: DraftTransaction,
  ) => setTransactionDialog({ kind, transaction, status: panelStatus });

  const updateTransaction = (dialogState: TransactionDialogState, updated: DraftTransaction) => {
    const update = (transactions: readonly DraftTransaction[]) =>
      transactions.map((transaction) => (transaction.id === updated.id ? updated : transaction));
    if (dialogState.status === "draft") setDraftTransactions(update);
    else setCompletedTransactions(update);
    setTransactionDialog(null);
    setSuccessMessage("Transaction updated");
  };

  const deleteTransaction = (dialogState: TransactionDialogState) => {
    const remove = (transactions: readonly DraftTransaction[]) =>
      transactions.filter((transaction) => transaction.id !== dialogState.transaction.id);
    if (dialogState.status === "draft") setDraftTransactions(remove);
    else setCompletedTransactions(remove);
    setTransactionDialog(null);
    setSuccessMessage("Transaction deleted");
  };

  return (
    <div
      ref={pageScrollRef}
      className="product-shell-page--full-width entity-list-page st-transactions-redesign"
      aria-label="Transactions"
      style={
        {
          "--list-page-status-duration": `${LIST_PAGE_STATUS_TRANSITION_MS}ms`,
        } as CSSProperties
      }
    >
      <header className="entity-list-page__header st-transactions-redesign__header">
        <BankSelector
          selectedBankIds={selectedBankIds}
          onChange={setSelectedBankIds}
          open={bankSelectorOpen}
          onOpenChange={setBankSelectorOpen}
        />
        <div className="entity-list-page__actions st-transactions-redesign__header-actions">
          <AddMenu />
        </div>
      </header>

      {successMessage ? (
        <div className="st-transactions-redesign__success-message">
          <Message
            open
            size="medium"
            variant="success-subtle"
            title={successMessage}
            closeButtonAriaLabel="Dismiss transaction confirmation"
            onDismiss={() => setSuccessMessage(null)}
          />
        </div>
      ) : null}

      <CopilotUsagePanel />

      <div className="entity-list-page__controls">
        <div className="st-transactions-redesign__controls-chrome">
        <div className="list-page__tabs-bar st-transactions-redesign__controls">
          <div className="st-transactions-redesign__status-tabs">
            <ListPageStatusControl
              activeId={status}
              ariaLabel="Transaction status"
              onChange={handleStatusChange}
              options={transactionStatusOptions}
            />
          </div>

          <div className="list-page-toolbar st-transactions-redesign__toolbar">
            <div className="st-transactions-redesign__search">
              <ToolbarSearchField
                size="medium"
                value={searchTerm}
                onChange={setSearchTerm}
                ariaLabel="Search transactions"
              />
            </div>

            <div className="st-transactions-redesign__card-sort">
              <label id="transaction-sort-label" htmlFor="transaction-sort">Sort by</label>
              <Select
                id="transaction-sort"
                name="transaction-sort"
                aria-labelledby="transaction-sort-label"
                size="small"
                value={cardSort}
                onChange={(event) => setCardSort(event.target.value as CardSort)}
              >
                <Option value="date-newest" text="Date · Newest to oldest" />
                <Option value="date-oldest" text="Date · Oldest to newest" />
                <Option value="amount-high" text="Amount · Highest first" />
                <Option value="amount-low" text="Amount · Lowest first" />
              </Select>
            </div>

            <span className="st-transactions-redesign__filter-button">
              {appliedFilterCount > 0 ? (
                <Badge counter={appliedFilterCount} size="medium" variant="subtle">
                  <ButtonNext
                    variantType="secondary"
                    size="medium"
                    aria-label={`Filter, ${appliedFilterCount} applied`}
                    aria-expanded={filterOpen}
                    aria-haspopup="dialog"
                    onClick={() => setFilterOpen(true)}
                  >
                    <span className="st-transactions-redesign__button-label">
                      <ShellIcon icon={IconFilter2} size={16} />
                      Filter
                    </span>
                  </ButtonNext>
                </Badge>
              ) : (
                <ButtonNext
                  variantType="secondary"
                  size="medium"
                  aria-label="Filter"
                  aria-expanded={filterOpen}
                  aria-haspopup="dialog"
                  onClick={() => setFilterOpen(true)}
                >
                  <span className="st-transactions-redesign__button-label">
                    <ShellIcon icon={IconFilter2} size={16} />
                    Filter
                  </span>
                </ButtonNext>
              )}
            </span>

            <div className="st-transactions-redesign__date-range">
              <label id="transaction-date-range-label" htmlFor="transaction-date-range">Date range</label>
              <div className="st-transactions-redesign__date-range-select">
                <Select id="transaction-date-range" name="transaction-date-range" aria-labelledby="transaction-date-range-label" size="small" value={dateRange} onChange={(event) => setDateRange(String(event.target.value))}>
                  {dateRangeOptions()}
                </Select>
              </div>
            </div>
          </div>
        </div>
        </div>

        <div
          ref={tabPanelsRef}
          className="entity-list-page__table-block st-transactions-redesign__tab-panels"
          aria-busy={panelStatus !== status}
        >
          <div
            id="st-transactions-panel-draft"
            className="st-transactions-redesign__tab-panel"
            role="tabpanel"
            hidden={panelStatus !== "draft"}
          >
            <TransactionsTable
              searchTerm={searchTerm}
              status="draft"
              cardSort={cardSort}
              transactions={visibleDraftTransactions}
              onComplete={completeTransaction}
              onTransactionAction={openTransactionDialog}
              onClearSearch={() => setSearchTerm("")}
              accountFilterActive={accountFilterActive}
              onClearFilters={clearTransactionFilters}
              noAccountsSelected={selectedBankIds.size === 0}
              hasAnyTransactions={draftTransactions.length > 0}
            />
          </div>
          <div
            id="st-transactions-panel-completed"
            className="st-transactions-redesign__tab-panel"
            role="tabpanel"
            hidden={panelStatus !== "completed"}
          >
            <TransactionsTable
              searchTerm={searchTerm}
              status="completed"
              cardSort={cardSort}
              transactions={visibleCompletedTransactions}
              onTransactionAction={openTransactionDialog}
              onClearSearch={() => setSearchTerm("")}
              accountFilterActive={accountFilterActive}
              onClearFilters={clearTransactionFilters}
              noAccountsSelected={selectedBankIds.size === 0}
              hasAnyTransactions={completedTransactions.length > 0}
            />
          </div>
        </div>
      </div>
      <FilterSidebar
        open={filterOpen}
        status={status}
        onClose={() => setFilterOpen(false)}
        onApply={(filterStatus, count) =>
          setAppliedFilterCounts((current) => ({ ...current, [filterStatus]: count }))
        }
      />
      {transactionDialog?.kind === "edit" ? (
        <EditTransactionSidebar
          key={`edit-${transactionDialog.transaction.id}`}
          transaction={transactionDialog.transaction}
          onClose={() => setTransactionDialog(null)}
          onSave={(updated) => updateTransaction(transactionDialog, updated)}
          onDelete={() =>
            setTransactionDialog({ ...transactionDialog, kind: "delete" })
          }
        />
      ) : null}
      {transactionDialog?.kind === "comments" ? (
        <CommentsUpgradeDialog
          key={`comments-${transactionDialog.transaction.id}`}
          onClose={() => setTransactionDialog(null)}
        />
      ) : null}
      {transactionDialog?.kind === "delete" ? (
        <DeleteTransactionDialog
          transaction={transactionDialog.transaction}
          onClose={() => setTransactionDialog(null)}
          onDelete={() => deleteTransaction(transactionDialog)}
        />
      ) : null}
    </div>
  );
}
