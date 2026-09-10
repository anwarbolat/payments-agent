import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import {
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import {
  formatBankAmount,
  getBankTransactionDisplayDescription,
  type BankAccountTransaction,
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
  accountName: string;
  onUndo?: () => void;
  /** When false, hides the Undo control (e.g. Copilot canvas). */
  showAction?: boolean;
  /** Controlled selection is opt-in so the main Posted feed stays read-only. */
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  showSelection?: boolean;
  hiddenColumns?: ReadonlySet<BankTransactionColumnId>;
};

function postedReconciliation(transaction: BankAccountTransaction) {
  const isTransfer = transaction.category === "Bank transfer"
    || transaction.merchantType.toLowerCase().includes("transfer");
  const outcome = isTransfer
    ? "Transfer"
    : transaction.defaultProcessingMode === "match"
      || transaction.matchedInvoiceReference
      ? "Matched"
      : "New transaction";
  const actor = transaction.postedBy === "Rose Hudson"
    ? "You"
    : transaction.postedBy === "Copilot"
      ? "Copilot"
      : transaction.matchingStatus === "Partial match"
        ? "Rule"
        : "Copilot";

  return { actor, outcome };
}

/** Read-only counterpart to the Pending transaction editor row. */
export default function BankTransactionPostedRow({
  transaction,
  accountName,
  onUndo,
  showAction = true,
  selected = false,
  onSelectedChange,
  showSelection = Boolean(onSelectedChange),
  hiddenColumns = EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS,
}: BankTransactionPostedRowProps) {
  const reconciliation = postedReconciliation(transaction);
  return (
    <>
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
        <span className="bank-transaction-row__reconciliation">
          <Pill
            data-role="bank-transaction-copilot-pill"
            pillRole="status"
            size="S"
            colorVariant="neutral"
          >
            {reconciliation.outcome}
          </Pill>
          <span className="bank-transaction-row__reconciliation-actor">
            {reconciliation.actor === "Copilot" ? (
              <CopilotGradientSparkles size={16} />
            ) : null}
            {reconciliation.actor}
          </span>
        </span>
      </FlatTableCell>
      {showAction ? (
        <FlatTableCell
          align="right"
          data-role="bank-transaction-action-column"
        >
          <div className="bank-transaction-row__actions">
            <ButtonNext
              className="bank-transaction-row__save-button"
              size="small"
              type="button"
              variant="default"
              variantType="subtle"
              onClick={() => onUndo?.()}
            >
              Undo
            </ButtonNext>
          </div>
        </FlatTableCell>
      ) : (
        <FlatTableCell
          data-role="bank-transaction-action-column-placeholder"
          aria-hidden="true"
        />
      )}
    </FlatTableRow>
    </>
  );
}
