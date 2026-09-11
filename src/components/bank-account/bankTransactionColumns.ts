import type { BankAccountTabId } from "../../data/bankAccountsData";

export type BankTransactionColumnId =
  | "amount"
  | "date"
  | "matchOrCreate"
  | "contact"
  | "category"
  | "vatRate"
  | "postedBy"
  // Accountant mode step columns.
  | "description"
  | "reference"
  | "user"
  | "merchant"
  | "bankAccount"
  | "invoiceNumber"
  | "customer"
  | "total"
  | "attachments"
  | "reconcile"
  | "actions";

export type BankTransactionColumnOption = {
  id: BankTransactionColumnId;
  label: string;
};

const WORKFLOW_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "matchOrCreate", label: "Create or Match" },
  { id: "contact", label: "Contact" },
  { id: "category", label: "Category" },
  { id: "vatRate", label: "VAT rate" },
];

const STATUS_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "category", label: "Category" },
];

const POSTED_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  ...WORKFLOW_COLUMN_OPTIONS,
  { id: "postedBy", label: "Posted by" },
];

export const EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS: ReadonlySet<BankTransactionColumnId> =
  new Set();

export const HIDDEN_BANK_TRANSACTION_COLUMN_ROLE = "bank-transaction-hidden-column";

export function bankTransactionColumnOptions(
  activeTab: BankAccountTabId,
): readonly BankTransactionColumnOption[] {
  if (activeTab === "excluded") return STATUS_COLUMN_OPTIONS;
  if (activeTab === "posted") return POSTED_COLUMN_OPTIONS;
  return WORKFLOW_COLUMN_OPTIONS;
}
