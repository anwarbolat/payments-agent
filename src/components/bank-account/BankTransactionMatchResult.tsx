import ButtonNext from "carbon-react/lib/components/button/__next__";
import { IconCircleCheck, IconSearch } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";

type BankTransactionMatchResultProps = {
  invoiceReference: string | null;
  onFindMatch: () => void;
};

/**
 * Compact status shown in place of the Create fields while a transaction is in Match mode.
 * PROTOTYPE: Find a match resolves immediately to seeded data; production should open matching results.
 */
export default function BankTransactionMatchResult({
  invoiceReference,
  onFindMatch,
}: BankTransactionMatchResultProps) {
  const matched = Boolean(invoiceReference);

  return (
    <div
      className="bank-transaction-row__match-result"
      data-match-state={matched ? "matched" : "not-found"}
      role="status"
    >
      <span className="bank-transaction-row__match-result-icon" aria-hidden="true">
        <ShellIcon icon={matched ? IconCircleCheck : IconSearch} size={16} />
      </span>
      <span className="bank-transaction-row__match-result-label">
        {matched ? (
          <>Matched to <strong>{invoiceReference}</strong></>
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
