import type { BankAccountTabId } from "../../data/bankAccountsData";

export type BankTransactionColumnId =
  | "amount"
  | "date"
  | "matchOrCreate"
  | "contact"
  | "category"
  | "vatRate"
  | "status";

export type BankTransactionColumnOption = {
  id: BankTransactionColumnId;
  label: string;
};

const WORKFLOW_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "matchOrCreate", label: "Match or Create" },
  { id: "contact", label: "Contact" },
  { id: "category", label: "Category" },
  { id: "vatRate", label: "VAT rate" },
];

const STATUS_COLUMN_OPTIONS: readonly BankTransactionColumnOption[] = [
  { id: "amount", label: "Amount" },
  { id: "date", label: "Date" },
  { id: "status", label: "Status" },
  { id: "category", label: "Category" },
];

export const EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS: ReadonlySet<BankTransactionColumnId> =
  new Set();

export const HIDDEN_BANK_TRANSACTION_COLUMN_ROLE = "bank-transaction-hidden-column";

export function bankTransactionColumnOptions(
  activeTab: BankAccountTabId,
): readonly BankTransactionColumnOption[] {
  return activeTab === "excluded" ? STATUS_COLUMN_OPTIONS : WORKFLOW_COLUMN_OPTIONS;
}
