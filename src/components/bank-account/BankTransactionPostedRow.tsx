import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import {
  formatBankAmount,
  type BankAccountTransaction,
  type BankTransactionProcessingMode,
} from "../../data/bankAccountsData";
import MerchantIdentity from "./MerchantIdentity";

type BankTransactionPostedRowProps = {
  transaction: BankAccountTransaction;
  onUndo?: () => void;
  /** When false, hides the Undo control (e.g. Copilot canvas). */
  showAction?: boolean;
  /** Controlled selection is opt-in so the main Posted feed stays read-only. */
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
};

const PROCESSING_MODE_LABELS: Record<BankTransactionProcessingMode, string> = {
  match: "Match",
  create: "Create",
};

/** Read-only counterpart to the Pending transaction editor row. */
export default function BankTransactionPostedRow({
  transaction,
  onUndo,
  showAction = true,
  selected = false,
  onSelectedChange,
}: BankTransactionPostedRowProps) {
  const processingMode = transaction.defaultProcessingMode
    ?? (transaction.matchingStatus === "Full match" ? "match" : "create");

  return (
    <FlatTableRow selected={onSelectedChange ? selected : undefined}>
      {onSelectedChange ? (
        <FlatTableCheckbox
          checked={selected}
          onChange={(event) => onSelectedChange(event.target.checked)}
          ariaLabelledBy={`bank-transaction-${transaction.id}-label`}
          id={`bank-transaction-${transaction.id}-checkbox`}
        />
      ) : null}
      <FlatTableCell id={`bank-transaction-${transaction.id}-label`}>
        <MerchantIdentity transaction={transaction} />
      </FlatTableCell>
      <FlatTableCell align="right">
        <span className={transaction.amount > 0
          ? "bank-transaction-row__amount bank-transaction-row__amount--credit"
          : "bank-transaction-row__amount"}
        >
          {formatBankAmount(transaction.amount)}
        </span>
      </FlatTableCell>
      <FlatTableCell>
        <span className="bank-transaction-row__date">{transaction.date}</span>
      </FlatTableCell>
      <FlatTableCell>
        <span className="bank-transaction-row__readonly-value">
          {PROCESSING_MODE_LABELS[processingMode]}
        </span>
      </FlatTableCell>
      <FlatTableCell>
        <span className="bank-transaction-row__readonly-value">
          {transaction.contact ?? "Not assigned"}
        </span>
      </FlatTableCell>
      <FlatTableCell>
        <span className="bank-transaction-row__readonly-value">
          {transaction.category ?? "Uncategorised"}
        </span>
      </FlatTableCell>
      <FlatTableCell>
        <span className="bank-transaction-row__readonly-value">
          {transaction.vatRate ?? "Not set"}
        </span>
      </FlatTableCell>
      {showAction ? (
        <FlatTableCell
          align="right"
          data-role="bank-transaction-action-column"
        >
          <ButtonNext
            className="bank-transaction-row__undo-button"
            size="small"
            type="button"
            variant="default"
            variantType="subtle"
            onClick={() => onUndo?.()}
          >
            Undo
          </ButtonNext>
        </FlatTableCell>
      ) : null}
    </FlatTableRow>
  );
}
