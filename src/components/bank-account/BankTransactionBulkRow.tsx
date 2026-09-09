import Pill from "carbon-react/lib/components/pill";
import {
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import {
  bankTransactionCopilotAssessment,
  formatBankAmount,
  getBankTransactionDisplayCategory,
  getBankTransactionDisplayDescription,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import { getBankRecommendedProcessingMode } from "../../data/bankTransactionMatchesData";
import MerchantIdentity from "./MerchantIdentity";
import {
  HIDDEN_BANK_TRANSACTION_COLUMN_ROLE,
  type BankTransactionColumnId,
} from "./bankTransactionColumns";

type BankTransactionBulkRowProps = {
  transaction: BankAccountTransaction;
  accountName: string;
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
  accountName,
  selected,
  hiddenColumns,
  onSelectedChange,
}: BankTransactionBulkRowProps) {
  const copilotAssessment = bankTransactionCopilotAssessment(transaction);

  return (
    <FlatTableRow selected={selected}>
      <FlatTableCheckbox
        checked={selected}
        onChange={(event) => onSelectedChange(event.target.checked)}
        ariaLabelledBy={`bank-transaction-${transaction.id}-label`}
        id={`bank-transaction-${transaction.id}-checkbox`}
      />
      <FlatTableCell id={`bank-transaction-${transaction.id}-label`}>
        <MerchantIdentity transaction={transaction} accountName={accountName} />
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("description")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span
          className="bank-transaction-row__description"
          title={getBankTransactionDisplayDescription(transaction)}
        >
          {getBankTransactionDisplayDescription(transaction)}
        </span>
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
        data-role={hiddenColumns.has("pendingStatus")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {copilotAssessment ? (
          <Pill
            pillRole="status"
            size="S"
            fill
            borderColor={copilotAssessment === "Auto-categorised" ? "#6c41f2" : undefined}
            colorVariant={copilotAssessment === "Matched"
              ? "positive"
              : copilotAssessment === "Auto-categorised"
                ? "information"
                : "neutral"}
          >
            {copilotAssessment}
          </Pill>
        ) : (
          <span className="bank-transaction-row__readonly-value">—</span>
        )}
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("matchOrCreate")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {getBankRecommendedProcessingMode(transaction) === "match" ? "Match" : "Create"}
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("details")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className="bank-transaction-row__readonly-value">
          {transaction.unresolvedDetail ?? "Match not found"}
        </span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("contact")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {copilotAssessment === "Matched" ? null : transaction.contact || "—"}
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("category")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {copilotAssessment === "Matched"
          ? null
          : getBankTransactionDisplayCategory(transaction)}
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("vatRate")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        {copilotAssessment === "Matched" ? null : transaction.vatRate || "—"}
      </FlatTableCell>
      <FlatTableCell
        data-role="bank-transaction-action-column-placeholder"
        aria-hidden="true"
      />
    </FlatTableRow>
  );
}
