import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import type { BankReviewFocus } from "../../data/bankReviewWorkflowData";

type BankReviewFocusCardProps = {
  focus: BankReviewFocus;
};

/**
 * Transaction under review — same hero + facts layout as the invoice document:
 * title and meta on the left, amount and status on the right, then label/value pairs.
 */
export function BankReviewFocusCard({ focus }: BankReviewFocusCardProps) {
  return (
    <>
      <header className="sage-copilot-bank-review__hero" aria-label={focus.title}>
        <div className="sage-copilot-bank-review__hero-main">
          <Typography
            variant="h3"
            as="h3"
            mb={0}
            className="sage-copilot-bank-review__title"
          >
            {focus.title}
          </Typography>
          <Typography
            className="sage-copilot-bank-review__meta"
            variant="small"
            as="p"
            mb={0}
          >
            {focus.meta}
          </Typography>
        </div>
        <div className="sage-copilot-bank-review__amount-block">
          <Typography
            variant="small"
            as="p"
            mb={0}
            className="sage-copilot-bank-review__amount-label"
          >
            Amount
          </Typography>
          <p className="sage-copilot-bank-review__amount">{focus.amount}</p>
          <Pill
            data-role="bank-review-focus-status"
            pillRole="status"
            size="S"
            colorVariant={focus.statusTone ?? "neutral"}
            fill
          >
            {focus.status}
          </Pill>
        </div>
      </header>

      <section className="sage-copilot-bank-review__info" aria-label="Transaction details">
        <dl className="sage-copilot-bank-review__facts">
          {focus.facts.map((fact) => (
            <div key={fact.label} className="sage-copilot-bank-review__fact">
              <dt className="sage-copilot-bank-review__fact-label">{fact.label}</dt>
              <dd className="sage-copilot-bank-review__fact-value">{fact.value}</dd>
            </div>
          ))}
        </dl>

        {focus.note ? (
          <Typography
            className="sage-copilot-bank-review__note"
            variant="small"
            as="p"
            mb={0}
          >
            {focus.note}
          </Typography>
        ) : null}
      </section>
    </>
  );
}
