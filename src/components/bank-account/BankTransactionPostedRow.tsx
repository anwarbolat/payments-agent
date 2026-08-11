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
import { CopilotGradientSparkles } from "./BankCategoryConfidenceIcon";
import {
  EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS,
  HIDDEN_BANK_TRANSACTION_COLUMN_ROLE,
  type BankTransactionColumnId,
} from "./bankTransactionColumns";

type BankTransactionPostedRowProps = {
  transaction: BankAccountTransaction;
  onUndo?: () => void;
  /** When false, hides the Undo control (e.g. Copilot canvas). */
  showAction?: boolean;
  /** Controlled selection is opt-in so the main Posted feed stays read-only. */
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  showSelection?: boolean;
  hiddenColumns?: ReadonlySet<BankTransactionColumnId>;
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
  showSelection = Boolean(onSelectedChange),
  hiddenColumns = EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS,
}: BankTransactionPostedRowProps) {
  const processingMode = transaction.defaultProcessingMode
    ?? (transaction.matchingStatus === "Full match" ? "match" : "create");

  return (
    <FlatTableRow selected={showSelection ? selected : undefined}>
      {showSelection && onSelectedChange ? (
        <FlatTableCheckbox
          checked={selected}
          onChange={(event) => onSelectedChange(event.target.checked)}
          ariaLabelledBy={`bank-transaction-${transaction.id}-label`}
          id={`bank-transaction-${transaction.id}-checkbox`}
        />
      ) : (
        <FlatTableCell data-role="bank-transaction-selection-column" aria-hidden="true" />
      )}
      <FlatTableCell id={`bank-transaction-${transaction.id}-label`}>
        <MerchantIdentity transaction={transaction} />
      </FlatTableCell>
      <FlatTableCell
        align="right"
        data-role={hiddenColumns.has("amount")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className={transaction.amount > 0
          ? "bank-transaction-row__amount bank-transaction-row__amount--credit"
          : "bank-transaction-row__amount"}
        >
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
        <span className="bank-transaction-row__readonly-value">
          {PROCESSING_MODE_LABELS[processingMode]}
        </span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("contact")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className="bank-transaction-row__readonly-value">
          {transaction.contact ?? "Not assigned"}
        </span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("category")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className="bank-transaction-row__readonly-value">
          {transaction.category ?? "Uncategorised"}
        </span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("vatRate")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className="bank-transaction-row__readonly-value">
          {transaction.vatRate ?? "Not set"}
        </span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("postedBy")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className="bank-transaction-row__posted-by">
          {(transaction.postedBy ?? "Copilot") === "Copilot" ? (
            <CopilotGradientSparkles variant="single" size={14} />
          ) : null}
          {transaction.postedBy ?? "Copilot"}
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
      ) : (
        <FlatTableCell
          data-role="bank-transaction-action-column-placeholder"
          aria-hidden="true"
        />
      )}
    </FlatTableRow>
  );
}
