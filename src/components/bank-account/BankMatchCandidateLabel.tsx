import type { BankTransactionMatchCandidate } from "../../data/bankTransactionMatchesData";

function formatMatchAmount(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

type BankMatchCandidateLabelProps = {
  candidate: BankTransactionMatchCandidate;
};

/** Shared label layout for selectable match records in Banking and Copilot. */
export function BankMatchCandidateLabel({ candidate }: BankMatchCandidateLabelProps) {
  return (
    <span className="bank-match-dialog__record-label">
      <span className="bank-match-dialog__record-copy">
        <span className="bank-match-dialog__record-heading">
          <strong>{candidate.reference}</strong>
        </span>
        <span className="bank-match-dialog__record-contact">
          {candidate.contact} · {candidate.recordType}
        </span>
        <span className="bank-match-dialog__record-reason">{candidate.reason}</span>
      </span>
      <span className="bank-match-dialog__record-values">
        <strong>{formatMatchAmount(candidate.outstandingGbp)}</strong>
        <span>{candidate.date}</span>
      </span>
    </span>
  );
}
