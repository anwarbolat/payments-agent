import type { CSSProperties } from "react";
import {
  formatDaysAgo,
  formatPence,
  type CustomerRecord,
} from "../../../../data/customerDetailData";

type CustomerBalanceSummaryProps = {
  customer: CustomerRecord;
};

function pluralInvoices(count: number) {
  return count === 1 ? "1 invoice" : `${count} invoices`;
}

function BalanceSentence({ customer }: CustomerBalanceSummaryProps) {
  if (customer.invoices.length === 0) {
    return <>No invoices yet.</>;
  }

  if (customer.outstandingPence === 0) {
    return (
      <>
        Nothing to collect.
        {customer.lastPayment
          ? ` Last paid ${formatPence(customer.lastPayment.pence)} on ${formatDaysAgo(customer.lastPayment.daysAgo)}.`
          : null}
      </>
    );
  }

  if (customer.overduePence > 0) {
    const days = customer.oldestOverdueDays;
    return (
      <>
        <strong className="customer-balance__overdue">{formatPence(customer.overduePence)} overdue</strong>
        {` across ${pluralInvoices(customer.overdueInvoiceCount)}. The oldest is ${days} ${days === 1 ? "day" : "days"} late.`}
      </>
    );
  }

  const nextDue = customer.invoices
    .filter((invoice) => invoice.outstandingPence > 0 && invoice.status === "outstanding")
    .reduce((soonest, invoice) => Math.max(soonest, invoice.dueDaysAgo), -Infinity);

  return (
    <>
      Nothing overdue.
      {Number.isFinite(nextDue) ? ` Next payment due ${formatDaysAgo(nextDue)}.` : null}
    </>
  );
}

/**
 * Leads the page with the one figure that matters, then an ageing schedule —
 * the debtor-ageing report accountants already read, at customer scale.
 */
export default function CustomerBalanceSummary({ customer }: CustomerBalanceSummaryProps) {
  const total = customer.outstandingPence;

  return (
    <section className="customer-balance" aria-labelledby="customer-balance-heading">
      <h2 id="customer-balance-heading" className="customer-balance__label">
        Outstanding
      </h2>
      <p className="customer-balance__amount">{formatPence(total)}</p>
      <p className="customer-balance__sentence">
        <BalanceSentence customer={customer} />
      </p>

      {total > 0 ? (
        <div className="customer-ageing">
          <div className="customer-ageing__bar" aria-hidden="true">
            {customer.ageing
              .filter((bucket) => bucket.pence > 0)
              .map((bucket) => (
                <span
                  key={bucket.id}
                  className={`customer-ageing__segment customer-ageing__segment--${bucket.id}`}
                  style={{ "--customer-ageing-share": bucket.pence } as CSSProperties}
                />
              ))}
          </div>
          <dl className="customer-ageing__schedule" aria-label="Outstanding by age">
            {customer.ageing.map((bucket) => (
              <div
                key={bucket.id}
                className={[
                  "customer-ageing__bucket",
                  `customer-ageing__bucket--${bucket.id}`,
                  bucket.pence === 0 ? "customer-ageing__bucket--empty" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <dt>{bucket.label}</dt>
                <dd>{formatPence(bucket.pence)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </section>
  );
}
