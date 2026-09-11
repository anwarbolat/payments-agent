import ButtonNext from "carbon-react/lib/components/button/__next__";

type BankTransactionMatchResultProps = {
  invoiceReferences: string[];
  onFindMatch: () => void;
  /** Opens the matched record itself, from its reference. */
  onOpenDocument: () => void;
};

/**
 * Compact status shown in place of the Create fields while a transaction is in Match mode.
 * Find a match opens the embedded Copilot-style workspace and returns the selected records.
 */
export default function BankTransactionMatchResult({
  invoiceReferences,
  onFindMatch,
  onOpenDocument,
}: BankTransactionMatchResultProps) {
  const matched = invoiceReferences.length > 0;

  return (
    <div
      className="bank-transaction-row__match-result"
      data-match-state={matched ? "matched" : "not-found"}
      role="status"
    >
      <span className="bank-transaction-row__match-result-label">
        {matched ? (
          <>
            Matched to{" "}
            <button
              type="button"
              className="bank-transaction-row__match-result-link"
              onClick={onOpenDocument}
            >
              {invoiceReferences[0]}
            </button>
            {invoiceReferences.length > 1 ? ` and ${invoiceReferences.length - 1} more` : null}
          </>
        ) : (
          "Unable to find a match"
        )}
      </span>
      {!matched ? (
        <span className="bank-transaction-row__match-result-actions">
          <ButtonNext
            className="bank-transaction-row__match-result-action"
            size="small"
            type="button"
            variant="default"
            variantType="subtle"
            onClick={onFindMatch}
          >
            Find a match
          </ButtonNext>
        </span>
      ) : null}
    </div>
  );
}
