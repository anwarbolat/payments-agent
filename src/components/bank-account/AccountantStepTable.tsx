import { useLocation, useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import {
  IconChevronDown,
  IconFileDescription,
  IconPaperclip,
  IconSparkles,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { Option, Select } from "carbon-react/lib/components/select";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import { APP_SHELL_FLAT_TABLE_PROPS } from "../list-page/appShellFlatTableProps";
import "../list-page/list-page.css";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import {
  getCategoryFromLedgerAccountLabel,
  getLedgerAccountLabel,
  getLedgerAccountLabels,
} from "../../data/ledgerAccountsData";
import {
  formatBankAmount,
  getBankTransactionDisplayCategory,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import {
  formatJournalAmount,
  getJournalPurpose,
  getJournalReference,
  getJournalUser,
} from "../../data/journalLedgerData";
import { getTransactionCategoryLabels } from "../../data/transactionCategoriesData";
import {
  hasTransactionCategoryValue,
  type AccountantModeStep,
} from "../../data/accountantModeSteps";
import type {
  BankTransactionColumnId,
  BankTransactionColumnOption,
} from "./bankTransactionColumns";
import { buildBankTransactionAskCopilotSeed } from "../../data/bankTransactionAskCopilot";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import { bankTransactionRowActionIcon } from "./bankTransactionRowActionIcon";
import BankTransactionAttachments from "./BankTransactionAttachments";
import MerchantIdentity from "./MerchantIdentity";
import ShellIcon from "../product-shell/ShellIcon";

/** Carbon types the label as a string; runtime supports the established icon + label pattern. */
function menuItemLabel(icon: TablerIcon, label: string) {
  return (
    <span className="bank-transaction-row__menu-item">
      <ShellIcon icon={icon} size={16} />
      {label}
    </span>
  ) as unknown as string;
}

type AccountantStepTableProps = {
  step: AccountantModeStep;
  transactions: readonly BankAccountTransaction[];
  /** Selection column — paired with the batch action tile above the table. */
  showSelection?: boolean;
  selectedIds?: ReadonlySet<string>;
  onSelectedChange?: (transactionId: string, selected: boolean) => void;
  /** Header checkbox — selects or clears every row in view. */
  onSelectAllChange?: (selected: boolean) => void;
  categoryOverrides: Readonly<Record<string, string>>;
  onCategoryChange: (transactionId: string, category: string) => void;
  /** Fallback when a single account is chosen and rows carry no source. */
  accountName?: string;
  /** Balance reconciliation ticks rows off against the bank. */
  reconciledIds?: ReadonlySet<string>;
  onReconciledChange?: (transactionId: string, reconciled: boolean) => void;
  /** Row button — omitted where the step has no line action. */
  onMarkRowReviewed?: (transactionId: string) => void;
  /** Row menu — the batch actions, for one row. */
  rowActions?: readonly {
    id: string;
    label: string;
    onClick: (transactionId: string) => void;
  }[];
  /** Why the table is empty, in the caller's words. */
  emptyMessage?: string;
  /** Client's Incomplete list: the category is theirs to fill in, so start blank. */
  blankCategory?: boolean;
  /** Business owners complete a transaction; accountants review it. */
  completionLabel?: string;
  /** Whether the rows' bank account gets a column of its own. */
  showBankAccount?: boolean;
  /** Accountants post to a nominal code; owners pick a plain category. */
  ledgerAccounts?: boolean;
  /** Post stays off until the row has a ledger account or category set. */
  requireCategoryForCompletion?: boolean;
  /** Optional column visibility — description and actions stay fixed. */
  hiddenColumns?: ReadonlySet<BankTransactionColumnId>;
};

const COLUMN_LABELS: Partial<Record<BankTransactionColumnId, string>> = {
  date: "Date",
  description: "Description",
  amount: "Amount",
  reference: "Reference",
  user: "User",
  bankAccount: "Bank account",
  attachments: "Attachments",
  category: "Category",
  reconcile: "Reconcile",
  actions: "Action",
};

/** Columns that sit right-aligned at the end of the row. */
const RIGHT_ALIGNED: ReadonlySet<BankTransactionColumnId> = new Set(["amount", "actions"]);

const ALWAYS_VISIBLE_STEP_COLUMNS: ReadonlySet<BankTransactionColumnId> = new Set([
  "description",
  "actions",
  "reconcile",
]);

type ResolveAccountantStepColumnsOptions = {
  showBankAccountColumn: boolean;
  transactions: readonly BankAccountTransaction[];
  showRowActions: boolean;
};

/** The columns a step table would show before optional hiding. */
export function resolveAccountantStepColumns(
  step: AccountantModeStep,
  {
    showBankAccountColumn,
    transactions,
    showRowActions,
  }: ResolveAccountantStepColumnsOptions,
): BankTransactionColumnId[] {
  const showBankAccount =
    showBankAccountColumn && transactions.some((transaction) => transaction.sourceAccountName);

  return (showBankAccount
    ? step.columns.flatMap((column) =>
        column === "description" ? [column, "bankAccount" as const] : [column],
      )
    : step.columns
  ).filter((column) => column !== "actions" || showRowActions);
}

/** Toggleable columns for the step table settings panel. */
export function accountantStepHideableColumnOptions(
  columns: readonly BankTransactionColumnId[],
  ledgerAccounts: boolean,
): BankTransactionColumnOption[] {
  return columns
    .filter((column) => !ALWAYS_VISIBLE_STEP_COLUMNS.has(column))
    .map((column) => ({
      id: column,
      label: column === "category" && ledgerAccounts
        ? "Ledger account"
        : COLUMN_LABELS[column] ?? column,
    }));
}

/**
 * Focused transaction table for an Accountant mode step. Each step declares its
 * own columns, so this renders exactly what that step needs — the full
 * Create / Match workflow table is used for Match invoices instead.
 */
export default function AccountantStepTable({
  step,
  transactions,
  showSelection = false,
  selectedIds,
  onSelectedChange,
  onSelectAllChange,
  accountName,
  reconciledIds,
  onReconciledChange,
  categoryOverrides,
  onCategoryChange,
  onMarkRowReviewed,
  rowActions,
  emptyMessage = "No transactions fall inside this period for this step.",
  blankCategory = false,
  completionLabel = "Mark as complete",
  showBankAccount: showBankAccountColumn = true,
  ledgerAccounts = false,
  requireCategoryForCompletion = false,
  hiddenColumns,
}: AccountantStepTableProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { startAgentHubTask } = useAskSageCopilot();

  /** No line action and no row menu means the column has nothing to show. */
  const showRowActions = Boolean(onMarkRowReviewed || rowActions?.length);

  const askCopilotForTransaction = (transaction: BankAccountTransaction) => {
    const amount = formatBankAmount(transaction.amount);
    startAgentHubTask(
      {
        id: `bank-transaction-${transaction.id}`,
        title: `${transaction.merchantName} — ${amount}`,
        timestamp: formatClockTime(new Date().getHours(), new Date().getMinutes()),
        lastMessage: `Bank transaction on ${transaction.date}.`,
        status: "completed",
        workflowPrompt: `Help me with this bank transaction: ${transaction.description}`,
        seededState: buildBankTransactionAskCopilotSeed(transaction, {
          usesLedgerAccounts: true,
        }),
      },
      { returnPath: `${location.pathname}${location.search}` },
    );
    navigate(PRODUCT_SHELL_ROUTES.businessFeed);
  };
  const columns = resolveAccountantStepColumns(step, {
    showBankAccountColumn,
    transactions,
    showRowActions,
  }).filter((column) => !hiddenColumns?.has(column));

  const isJournals = step.id === "journals";
  const isRoomy = true;
  const allSelected =
    transactions.length > 0
    && transactions.every((transaction) => selectedIds?.has(transaction.id));

  if (transactions.length === 0) {
    return (
      <div className="bank-transactions__empty">
        <h2>Nothing to review</h2>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div
      // The step tables wear the same chrome as the Create / Match table.
      className={`list-page-table bank-transactions bank-transactions__table accountant-step-table${
        isRoomy ? " accountant-step-table--roomy" : ""
      }${isJournals ? " accountant-step-table--journals" : ""}`}
    >
      <FlatTable caption={step.label} {...APP_SHELL_FLAT_TABLE_PROPS}>
        <FlatTableHead>
          <FlatTableRow>
            {showSelection ? (
              <FlatTableHeader data-role="accountant-step-selection-column">
                <Checkbox
                  id={`accountant-step-select-all-${step.id}`}
                  name={`accountant-step-select-all-${step.id}`}
                  aria-label="Select all transactions"
                  checked={allSelected}
                  onChange={(event) => onSelectAllChange?.(event.target.checked)}
                />
              </FlatTableHeader>
            ) : null}
            {columns.map((column) => (
              <FlatTableHeader
                key={column}
                data-column={column}
                align={RIGHT_ALIGNED.has(column) ? "right" : "left"}
              >
                {column === "category" && ledgerAccounts
                  ? "Ledger account"
                  : COLUMN_LABELS[column] ?? column}
              </FlatTableHeader>
            ))}
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          {transactions.map((transaction) => {
            const category =
              categoryOverrides[transaction.id]
              ?? (blankCategory ? "" : getBankTransactionDisplayCategory(transaction));

            return (
              <FlatTableRow key={transaction.id}>
                {showSelection ? (
                  <FlatTableCell data-role="accountant-step-selection-column">
                    <Checkbox
                      id={`accountant-step-${transaction.id}`}
                      name={`accountant-step-${transaction.id}`}
                      aria-label={`Select ${transaction.merchantName}`}
                      checked={selectedIds?.has(transaction.id) ?? false}
                      onChange={(event) =>
                        onSelectedChange?.(transaction.id, event.target.checked)
                      }
                    />
                  </FlatTableCell>
                ) : null}
                {columns.map((column) => {
                  switch (column) {
                    case "date":
                      return (
                        <FlatTableCell key={column} data-column={column}>
                          <span className="bank-transaction-row__date">{transaction.date}</span>
                        </FlatTableCell>
                      );
                    case "description":
                      return (
                        <FlatTableCell
                          key={column}
                          data-column={column}
                          id={`bank-transaction-${transaction.id}-label`}
                        >
                          {isJournals ? (
                            // A journal is the accountant's entry, so it reads as their note.
                            <span className="accountant-step-table__journal-purpose">
                              {getJournalPurpose(transaction, category)}
                            </span>
                          ) : (
                            <MerchantIdentity
                              transaction={transaction}
                              hideSourceAccount
                            />
                          )}
                        </FlatTableCell>
                      );
                    case "amount":
                      return (
                        <FlatTableCell key={column} data-column={column} align="right">
                          <span
                            className={
                              !isJournals && transaction.amount > 0
                                ? "bank-transaction-row__amount bank-transaction-row__amount--credit"
                                : "bank-transaction-row__amount"
                            }
                          >
                            {isJournals
                              ? formatJournalAmount(transaction.amount)
                              : formatBankAmount(transaction.amount, { signed: true })}
                          </span>
                        </FlatTableCell>
                      );
                    case "attachments":
                      return (
                        <FlatTableCell key={column} data-column={column}>
                          <BankTransactionAttachments transaction={transaction} />
                        </FlatTableCell>
                      );
                    case "user":
                      return (
                        <FlatTableCell key={column} data-column={column}>
                          <span className="bank-transaction-row__readonly-value">
                            {getJournalUser(transaction)}
                          </span>
                        </FlatTableCell>
                      );
                    case "category":
                      return (
                        <FlatTableCell key={column} data-column={column}>
                          <div className="accountant-step-table__field">
                            <Select
                              aria-label={`${ledgerAccounts ? "Ledger account" : "Category"} for ${transaction.merchantName}`}
                              size="small"
                              // The list is wider than the input, so it hangs
                              // from the left edge rather than off the row.
                              listPlacement="bottom-start"
                              // An unset category reads as blank, not as a
                              // prompt. Carbon falls back to its own wording
                              // on an empty string, so this is a space.
                              placeholder=" "
                              value={ledgerAccounts
                                ? getLedgerAccountLabel(category)
                                : category}
                              onChange={(event) =>
                                onCategoryChange(
                                  transaction.id,
                                  // The row stores a category whichever way it
                                  // was picked, so the two views stay in step.
                                  ledgerAccounts
                                    ? getCategoryFromLedgerAccountLabel(event.target.value)
                                    : event.target.value,
                                )
                              }
                            >
                              {[
                                ledgerAccounts ? getLedgerAccountLabel(category) : category,
                                ...(ledgerAccounts
                                  ? getLedgerAccountLabels(transaction.amount)
                                  : getTransactionCategoryLabels(transaction.amount)),
                              ]
                                // An unset category is no option — it would
                                // open the list on a blank row.
                                .filter(
                                  (option, index, all) =>
                                    option !== "" && all.indexOf(option) === index,
                                )
                                .map((option) => (
                                  <Option key={option} text={option} value={option} />
                                ))}
                            </Select>

                          </div>
                        </FlatTableCell>
                      );
                    case "bankAccount":
                      return (
                        <FlatTableCell key={column} data-column={column}>
                          <span className="bank-transaction-row__readonly-value">
                            {transaction.sourceAccountName ?? accountName ?? "—"}
                          </span>
                        </FlatTableCell>
                      );
                    case "reference":
                      return (
                        <FlatTableCell key={column} data-column={column}>
                          <span className="accountant-step-table__reference">
                            {getJournalReference(transaction)}
                          </span>
                        </FlatTableCell>
                      );
                    case "reconcile":
                      return (
                        <FlatTableCell key={column} data-column={column}>
                          <Checkbox
                            id={`reconcile-${transaction.id}`}
                            name={`reconcile-${transaction.id}`}
                            aria-label={`Reconcile ${transaction.merchantName}`}
                            checked={reconciledIds?.has(transaction.id) ?? false}
                            onChange={(event) =>
                              onReconciledChange?.(transaction.id, event.target.checked)
                            }
                          />
                        </FlatTableCell>
                      );
                    case "actions":
                      return (
                        <FlatTableCell key={column} data-column={column} align="right">
                          <div className="bank-transaction-row__actions">
                            {onMarkRowReviewed ? (
                              <ButtonNext
                                type="button"
                                className="bank-transaction-row__save-button"
                                size="small"
                                variant="default"
                                variantType="subtle"
                                disabled={
                                  requireCategoryForCompletion
                                    && !hasTransactionCategoryValue(category)
                                }
                                onClick={() => onMarkRowReviewed(transaction.id)}
                              >
                                {completionLabel}
                              </ButtonNext>
                            ) : null}
                          <ActionPopover
                            rightAlignMenu
                            aria-label={`More actions for ${transaction.merchantName}`}
                            renderButton={({
                              tabIndex,
                              "data-element": dataElement,
                              ariaAttributes,
                            }) => {
                              const {
                                "aria-expanded": ariaExpanded,
                                "aria-haspopup": ariaHasPopup,
                                ...restAria
                              } = ariaAttributes;

                              return (
                                <button
                                  type="button"
                                  className="bank-transaction-row__menu-button"
                                  tabIndex={tabIndex}
                                  data-element={dataElement}
                                  aria-haspopup={ariaHasPopup as "true"}
                                  aria-expanded={ariaExpanded === "true"}
                                  {...restAria}
                                >
                                  <ShellIcon icon={IconChevronDown} size={16} />
                                </button>
                              );
                            }}
                          >
                            {/* The step's batch actions, for one row. */}
                            {(rowActions ?? []).map((action) => (
                              <ActionPopoverItem
                                key={action.id}
                                onClick={() => action.onClick(transaction.id)}
                              >
                                {menuItemLabel(bankTransactionRowActionIcon(action.id), action.label)}
                              </ActionPopoverItem>
                            ))}
                            {/* PROTOTYPE: wire these to their product flows. */}
                            <ActionPopoverItem onClick={() => undefined}>
                              {menuItemLabel(IconFileDescription, "View details")}
                            </ActionPopoverItem>
                            <ActionPopoverItem onClick={() => undefined}>
                              {menuItemLabel(IconPaperclip, "Add attachment")}
                            </ActionPopoverItem>
                            <ActionPopoverDivider />
                            <ActionPopoverItem onClick={() => askCopilotForTransaction(transaction)}>
                              {menuItemLabel(IconSparkles, "Ask Copilot")}
                            </ActionPopoverItem>
                          </ActionPopover>
                          </div>
                        </FlatTableCell>
                      );
                    default:
                      return <FlatTableCell key={column} />;
                  }
                })}
              </FlatTableRow>
            );
          })}
        </FlatTableBody>
      </FlatTable>
    </div>
  );
}
