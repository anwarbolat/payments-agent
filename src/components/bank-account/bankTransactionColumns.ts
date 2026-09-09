import type { BankAccountTabId } from "../../data/bankAccountsData";

export type BankTransactionColumnId =
  | "description"
  | "amount"
  | "date"
  | "pendingStatus"
  | "matchOrCreate"
  | "details"
  | "contact"
  | "category"
  | "vatRate"
  | "postedBy"
  | "excludedOn"
  | "excludedBy";

export type BankTransactionColumnOption = {
  id: BankTransactionColumnId;
  label: string;
};

const WORKFLOW_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  { id: "description", label: "Description" },
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "pendingStatus", label: "Copilot assessment" },
  { id: "matchOrCreate", label: "Match or Create" },
  { id: "contact", label: "Contact" },
  { id: "category", label: "Category" },
  { id: "vatRate", label: "VAT rate" },
];

const TO_REVIEW_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  { id: "description", label: "Description" },
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "matchOrCreate", label: "Match or Create" },
  { id: "details", label: "Details" },
  { id: "contact", label: "Contact" },
  { id: "category", label: "Category" },
  { id: "vatRate", label: "VAT rate" },
];

const STATUS_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  { id: "description", label: "Description" },
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "category", label: "Category" },
  { id: "excludedOn", label: "Excluded on" },
  { id: "excludedBy", label: "Excluded by" },
];

const POSTED_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  { id: "description", label: "Description" },
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "matchOrCreate", label: "Reconciled" },
];

export const EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS: ReadonlySet<BankTransactionColumnId> =
  new Set();

export const HIDDEN_BANK_TRANSACTION_COLUMN_ROLE = "bank-transaction-hidden-column";

export function bankTransactionColumnOptions(
  activeTab: BankAccountTabId,
): readonly BankTransactionColumnOption[] {
  if (activeTab === "excluded") return STATUS_COLUMN_OPTIONS;
  if (activeTab === "posted") return POSTED_COLUMN_OPTIONS;
  if (activeTab === "to-review") return TO_REVIEW_COLUMN_OPTIONS;
  return WORKFLOW_COLUMN_OPTIONS;
}
