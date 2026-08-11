import {
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import {
  formatBankAmount,
  getBankTransactionDisplayCategory,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import MerchantIdentity from "./MerchantIdentity";
import {
  HIDDEN_BANK_TRANSACTION_COLUMN_ROLE,
  type BankTransactionColumnId,
} from "./bankTransactionColumns";

type BankTransactionBulkRowProps = {
  transaction: BankAccountTransaction;
  selected: boolean;
  hiddenColumns: ReadonlySet<BankTransactionColumnId>;
  onSelectedChange: (selected: boolean) => void;
};

/**
 * Read-only Pending row used during bulk selection. This deliberately removes
 * draft controls so bulk Post always reflects the values visible to the user.
 */
export default function BankTransactionBulkRow({
  transaction,
  selected,
  hiddenColumns,
  onSelectedChange,
}: BankTransactionBulkRowProps) {
  return (
    <FlatTableRow selected={selected}>
      <FlatTableCheckbox
        checked={selected}
        onChange={(event) => onSelectedChange(event.target.checked)}
        ariaLabelledBy={`bank-transaction-${transaction.id}-label`}
        id={`bank-transaction-${transaction.id}-checkbox`}
      />
      <FlatTableCell id={`bank-transaction-${transaction.id}-label`}>
        <MerchantIdentity transaction={transaction} />
      </FlatTableCell>
      <FlatTableCell
        align="right"
        data-role={hiddenColumns.has("amount")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className="bank-transaction-row__amount">
          {formatBankAmount(transaction.amount)}
        </span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("date")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className="bank-transaction-row__date">{transaction.date}</span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("matchOrCreate")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {transaction.defaultProcessingMode === "match" ? "Match" : "Create"}
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("contact")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {transaction.contact || "—"}
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("category")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {getBankTransactionDisplayCategory(transaction)}
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("vatRate")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {transaction.vatRate || "—"}
      </FlatTableCell>
      <FlatTableCell
        data-role="bank-transaction-action-column-placeholder"
        aria-hidden="true"
      />
    </FlatTableRow>
  );
}
