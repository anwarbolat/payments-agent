import { useId, useMemo } from "react";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import { BankMatchCandidateLabel } from "../bank-account/BankMatchCandidateLabel";
import type { BankTransactionMatchCandidate } from "../../data/bankTransactionMatchesData";
import "../../pages/spend/bank-accounts.css";

type BankReviewMatchContextGridProps = {
  items: readonly BankTransactionMatchCandidate[];
  selectedIds: ReadonlySet<string>;
  onSelectionChange: (id: string, selected: boolean) => void;
  /** Absolute GBP value for the bank line under review */
  bankTransactionAmount: number;
  /** Read-only view after a full match is confirmed */
  variant?: "select" | "confirmed";
};

function formatSummaryAmount(amountGbp: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amountGbp);
}

function selectedAmountGbp(
  items: readonly BankTransactionMatchCandidate[],
  selectedIds: ReadonlySet<string>,
) {
  return items
    .filter((item) => selectedIds.has(item.id))
    .reduce((total, candidate) => {
      const value = candidate.outstandingGbp;
      return total + (candidate.recordType === "Credit note" ? -value : value);
    }, 0);
}

/**
 * Copilot-only match picker — same record cards as Banking match, checkbox only.
 */
export function BankReviewMatchContextGrid({
  items,
  selectedIds,
  onSelectionChange,
  bankTransactionAmount,
  variant = "select",
}: BankReviewMatchContextGridProps) {
  const checkboxIdPrefix = useId();
  const isConfirmed = variant === "confirmed";
  const selectedTotal = useMemo(
    () => (isConfirmed
      ? selectedAmountGbp(items, new Set(items.map((item) => item.id)))
      : selectedAmountGbp(items, selectedIds)),
    [isConfirmed, items, selectedIds],
  );
  const difference = bankTransactionAmount - selectedTotal;

  return (
    <section
      className="sage-copilot-bank-review__match-context bank-match-dialog__results"
      aria-label={isConfirmed ? "Matched records" : "Suggested records"}
    >
      {isConfirmed ? (
        <div className="sage-copilot-bank-review__match-context-heading">
          <h3 className="bank-match-workspace__section-heading">Matched records</h3>
        </div>
      ) : null}
      <fieldset disabled={isConfirmed}>
        <legend>{isConfirmed ? "Match made" : "Suggested records found by Copilot"}</legend>
        {items.map((item) => {
          const checked = isConfirmed || selectedIds.has(item.id);

          return (
            <div
              key={item.id}
              className="bank-match-dialog__record"
              data-selected={checked ? "true" : "false"}
            >
              {isConfirmed ? (
                <BankMatchCandidateLabel candidate={item} />
              ) : (
                <Checkbox
                  id={`${checkboxIdPrefix}-${item.id}`}
                  name="copilot-match-context"
                  value={item.id}
                  size="small"
                  labelSpacing={2}
                  labelWidth={100}
                  checked={checked}
                  onChange={(event) => onSelectionChange(item.id, event.target.checked)}
                  label={<BankMatchCandidateLabel candidate={item} />}
                />
              )}
            </div>
          );
        })}
      </fieldset>

      <dl
        className="bank-match-workspace__match-summary sage-copilot-bank-review__match-summary"
        aria-live="polite"
        aria-label="Match totals"
      >
        <div>
          <dt>Bank transaction amount:</dt>
          <dd>{formatSummaryAmount(bankTransactionAmount)}</dd>
        </div>
        <div>
          <dt>{isConfirmed ? "Matched amount:" : "Selected amount:"}</dt>
          <dd>{formatSummaryAmount(selectedTotal)}</dd>
        </div>
        <div>
          <dt>{isConfirmed ? "Match status:" : "Difference:"}</dt>
          <dd>{isConfirmed ? "Matched" : formatSummaryAmount(difference)}</dd>
        </div>
      </dl>
    </section>
  );
}
