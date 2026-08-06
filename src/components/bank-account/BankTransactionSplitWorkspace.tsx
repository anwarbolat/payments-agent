import { useMemo, useRef, useState, type FormEvent } from "react";
import { IconPlus } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import {
  FlatTable,
  FlatTableBody,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import { FilterableSelect, Option } from "carbon-react/lib/components/select";
import {
  BANK_CONTACT_OPTIONS,
  formatBankBalance,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import ShellIcon from "../product-shell/ShellIcon";
import BankTransactionSplitLineRow, {
  type BankTransactionSplitLine,
} from "./BankTransactionSplitLineRow";

type BankTransactionSplitWorkspaceProps = {
  transaction: BankAccountTransaction;
  onCancel: () => void;
  onPost: (split: BankTransactionSplitPost) => void;
};

export type BankTransactionSplitPost = {
  contact: string;
  lines: BankTransactionSplitLine[];
};

function createSplitLine(
  id: string,
  transaction?: BankAccountTransaction,
): BankTransactionSplitLine {
  return {
    id,
    category: transaction?.category ?? "",
    description: "",
    amount: "",
    vatRate: transaction?.vatRate ?? "",
  };
}

function uniqueContactOptions(current: string) {
  return current && !BANK_CONTACT_OPTIONS.includes(
    current as (typeof BANK_CONTACT_OPTIONS)[number],
  )
    ? [current, ...BANK_CONTACT_OPTIONS]
    : [...BANK_CONTACT_OPTIONS];
}

function amountToPence(value: string) {
  const parsedAmount = Number.parseFloat(value);
  return Number.isFinite(parsedAmount) ? Math.round(parsedAmount * 100) : 0;
}

export default function BankTransactionSplitWorkspace({
  transaction,
  onCancel,
  onPost,
}: BankTransactionSplitWorkspaceProps) {
  const nextLineNumber = useRef(3);
  const initialLines = useMemo(() => [
    createSplitLine(`${transaction.id}-split-1`, transaction),
    createSplitLine(`${transaction.id}-split-2`),
  ], [transaction]);
  const [lines, setLines] = useState<BankTransactionSplitLine[]>(initialLines);
  const initialContact = transaction.contact ?? transaction.merchantName ?? "";
  const [contact, setContact] = useState(initialContact);
  const originalAmountPence = Math.round(Math.abs(transaction.amount) * 100);
  const splitAmountPence = lines.reduce(
    (totalPence, line) => totalPence + amountToPence(line.amount),
    0,
  );
  const differencePence = splitAmountPence - originalAmountPence;
  const linesAreComplete = lines.every(
    (line) => Boolean(line.category && line.vatRate && amountToPence(line.amount) > 0),
  );
  const hasChanges = contact !== initialContact
    || lines.length !== initialLines.length
    || lines.some((line, index) => {
      const initialLine = initialLines[index];
      return !initialLine
        || line.category !== initialLine.category
        || line.description !== initialLine.description
        || line.amount !== initialLine.amount
        || line.vatRate !== initialLine.vatRate;
    });
  const canPost = lines.length > 0 && linesAreComplete && differencePence === 0;

  const addLine = () => {
    const lineNumber = nextLineNumber.current;
    nextLineNumber.current += 1;
    setLines((currentLines) => [
      ...currentLines,
      createSplitLine(`${transaction.id}-split-${lineNumber}`),
    ]);
  };

  const resetLines = () => {
    nextLineNumber.current = 3;
    setContact(initialContact);
    setLines(initialLines);
  };

  const submitSplit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canPost) return;
    onPost({ contact, lines });
  };

  return (
    <form className="bank-split-workspace" onSubmit={submitSplit}>
      <div className="bank-split-workspace__content">
        <div className="bank-split-workspace__shared-fields">
          <FilterableSelect
            label="Contact"
            aria-label="Contact for all split lines"
            size="small"
            placeholder="Select contact"
            value={contact}
            onChange={(event) => setContact(event.target.value)}
          >
            {uniqueContactOptions(contact).map((option) => (
              <Option key={option} text={option} value={option} />
            ))}
          </FilterableSelect>
        </div>
        <div className="bank-split-workspace__table-frame">
          <div className="bank-split-workspace__table bank-transactions__table">
            <FlatTable
              caption="Split transaction lines"
              colorTheme="transparent-base"
              size="medium"
            >
              <FlatTableHead>
                <FlatTableRow>
                  <FlatTableHeader align="left">Description</FlatTableHeader>
                  <FlatTableHeader align="left">Category</FlatTableHeader>
                  <FlatTableHeader align="left">VAT rate</FlatTableHeader>
                  <FlatTableHeader align="left">Amount</FlatTableHeader>
                </FlatTableRow>
              </FlatTableHead>
              <FlatTableBody>
                {lines.map((line, index) => (
                  <BankTransactionSplitLineRow
                    key={line.id}
                    line={line}
                    lineNumber={index + 1}
                    merchantName={transaction.merchantName}
                    transactionAmount={transaction.amount}
                    canDelete={lines.length > 1}
                    onChange={(nextLine) => setLines((currentLines) => currentLines.map(
                      (currentLine) => currentLine.id === nextLine.id ? nextLine : currentLine,
                    ))}
                    onDelete={() => setLines((currentLines) => currentLines.filter(
                      (currentLine) => currentLine.id !== line.id,
                    ))}
                  />
                ))}
              </FlatTableBody>
            </FlatTable>
          </div>
        </div>

        <div className="bank-split-workspace__below-grid">
          <div className="bank-split-workspace__tools">
            <ButtonNext
              type="button"
              size="medium"
              variant="default"
              variantType="subtle"
              onClick={addLine}
            >
              <span className="bank-split-workspace__button-label">
                <ShellIcon icon={IconPlus} size={18} />
                Add lines
              </span>
            </ButtonNext>
            <ButtonNext
              type="button"
              size="medium"
              variant="default"
              variantType="subtle"
              disabled={!hasChanges}
              onClick={resetLines}
            >
              Reset
            </ButtonNext>
          </div>

          <dl className="bank-split-workspace__summary" aria-live="polite">
            <div>
              <dt>Split amount</dt>
              <dd>{formatBankBalance(splitAmountPence / 100)}</dd>
            </div>
            <div>
              <dt>Original amount</dt>
              <dd>{formatBankBalance(originalAmountPence / 100)}</dd>
            </div>
            <div data-balanced={differencePence === 0 ? "true" : "false"}>
              <dt>Difference</dt>
              <dd>{formatBankBalance(differencePence / 100)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <footer className="bank-match-dialog__footer">
        <div className="bank-match-dialog__footer-actions">
          <ButtonNext
            type="button"
            size="medium"
            variant="default"
            variantType="subtle"
            onClick={onCancel}
          >
            Cancel
          </ButtonNext>
          <ButtonNext
            type="submit"
            size="medium"
            variantType="primary"
            disabled={!canPost}
          >
            Post
          </ButtonNext>
        </div>
      </footer>
    </form>
  );
}
