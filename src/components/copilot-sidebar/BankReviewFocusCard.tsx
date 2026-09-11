import { IconArrowDownLeft, IconArrowUpRight } from "@tabler/icons-react";
import Typography from "carbon-react/lib/components/typography";
import type { BankReviewFocus } from "../../data/bankReviewWorkflowData";
import MerchantIdentity from "../bank-account/MerchantIdentity";
import ShellIcon from "../product-shell/ShellIcon";

type BankReviewFocusCardProps = {
  focus: BankReviewFocus;
  /** When false, only the merchant + amount header is shown (e.g. Find matches canvas). */
  showDetails?: boolean;
};

/**
 * Transaction under review — same hero + facts layout as the invoice document:
 * merchant identity and metadata on the left, direction and amount on the right,
 * then label/value pairs.
 */
export function BankReviewFocusCard({ focus, showDetails = true }: BankReviewFocusCardProps) {
  const isSpent = focus.transaction ? focus.transaction.amount < 0 : focus.amount.startsWith("-");

  return (
    <>
      <header className="sage-copilot-bank-review__hero" aria-label={focus.title}>
        <div className="sage-copilot-bank-review__hero-main bank-match-dialog__merchant">
          {focus.transaction ? (
            <MerchantIdentity
              transaction={focus.transaction}
              secondaryLine={focus.meta}
              nameAs="h3"
            />
          ) : (
            <>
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
            </>
          )}
        </div>
        <div className="sage-copilot-bank-review__amount-block bank-match-dialog__transaction-amount">
          <span className="sage-copilot-bank-review__direction">
            <ShellIcon
              icon={isSpent ? IconArrowUpRight : IconArrowDownLeft}
              size={18}
            />
            {isSpent ? "Spent" : "Received"}
          </span>
          <strong className="sage-copilot-bank-review__amount">{focus.amount}</strong>
        </div>
      </header>

      {showDetails ? (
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
      ) : null}
    </>
  );
}
