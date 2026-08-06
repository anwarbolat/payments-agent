import { IconTrash } from "@tabler/icons-react";
import Decimal from "carbon-react/lib/components/decimal";
import {
  FlatTableCell,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import { FilterableSelect, Option } from "carbon-react/lib/components/select";
import Textbox from "carbon-react/lib/components/textbox";
import {
  BANK_VAT_RATE_OPTIONS,
  type BankTransactionVatRate,
} from "../../data/bankAccountsData";
import ShellIcon from "../product-shell/ShellIcon";
import BankTransactionSplitCategoryField from "./BankTransactionSplitCategoryField";

export type BankTransactionSplitLine = {
  id: string;
  category: string;
  description: string;
  amount: string;
  vatRate: BankTransactionVatRate | "";
};

type BankTransactionSplitLineRowProps = {
  line: BankTransactionSplitLine;
  lineNumber: number;
  merchantName: string;
  transactionAmount: number;
  canDelete: boolean;
  onChange: (line: BankTransactionSplitLine) => void;
  onDelete: () => void;
};

const SPLIT_VAT_RATE_LABELS: Record<BankTransactionVatRate, string> = {
  "Standard 20%": "20% std",
  "Reduced 5%": "5% reduced",
  "Zero 0%": "0% zero",
  "No VAT": "No VAT",
};

export default function BankTransactionSplitLineRow({
  line,
  lineNumber,
  merchantName,
  transactionAmount,
  canDelete,
  onChange,
  onDelete,
}: BankTransactionSplitLineRowProps) {
  const updateLine = (updates: Partial<BankTransactionSplitLine>) => {
    onChange({ ...line, ...updates });
  };

  return (
    <BankTransactionSplitCategoryField
      lineNumber={lineNumber}
      merchantName={merchantName}
      transactionAmount={transactionAmount}
      value={line.category}
      onChange={(category) => updateLine({ category })}
    >
      {({ field, followUp }) => (
        <>
          <FlatTableRow>
            <FlatTableCell>
              <Textbox
                aria-label={`Description for split line ${lineNumber}`}
                size="small"
                maxWidth="100%"
                value={line.description}
                onChange={(event) => updateLine({ description: event.target.value })}
              />
            </FlatTableCell>
            <FlatTableCell>{field}</FlatTableCell>
            <FlatTableCell>
              <FilterableSelect
                aria-label={`VAT rate for split line ${lineNumber}`}
                size="small"
                placeholder="Select VAT rate"
                value={line.vatRate}
                onChange={(event) => updateLine({
                  vatRate: event.target.value as BankTransactionVatRate,
                })}
              >
                {BANK_VAT_RATE_OPTIONS.map((option) => (
                  <Option
                    key={option}
                    text={SPLIT_VAT_RATE_LABELS[option]}
                    value={option}
                  />
                ))}
              </FilterableSelect>
            </FlatTableCell>
            <FlatTableCell align="left">
              <div className="bank-split-workspace__amount-cell">
                <Decimal
                  aria-label={`Amount for split line ${lineNumber}`}
                  size="small"
                  maxWidth="100%"
                  prefix="£"
                  precision={2}
                  align="right"
                  allowEmptyValue
                  value={line.amount}
                  onChange={(event) => updateLine({ amount: event.target.value.rawValue })}
                />
                <button
                  type="button"
                  className="bank-split-workspace__delete"
                  disabled={!canDelete}
                  aria-label={`Delete split line ${lineNumber}`}
                  onClick={onDelete}
                >
                  <ShellIcon icon={IconTrash} size={18} />
                </button>
              </div>
            </FlatTableCell>
          </FlatTableRow>
          {followUp ? (
            <FlatTableRow data-role="bank-split-category-follow-up">
              <FlatTableCell />
              <FlatTableCell colspan={3}>{followUp}</FlatTableCell>
            </FlatTableRow>
          ) : null}
        </>
      )}
    </BankTransactionSplitCategoryField>
  );
}
