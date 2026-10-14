import type { ReactNode } from "react";
import Link from "carbon-react/lib/components/link";
import {
  formatDaysAgo,
  formatPence,
  type CustomerRecord,
} from "../../../../data/customerDetailData";
type RailRow = { label: string; value: ReactNode };

function RailSection({ id, title, rows }: { id: string; title: string; rows: RailRow[] }) {
  return (
    <section className="customer-rail__section" aria-labelledby={id}>
      <h2 id={id} className="customer-rail__heading">
        {title}
      </h2>
      <dl className="customer-rail__list">
        {rows.map((row) => (
          <div key={row.label} className="customer-rail__row">
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function CreditAvailable({ customer }: { customer: CustomerRecord }) {
  const availablePence = customer.creditLimitPence - customer.outstandingPence;
  if (availablePence >= 0) return <>{formatPence(availablePence)}</>;
  return (
    <span className="customer-rail__warning">Over limit by {formatPence(-availablePence)}</span>
  );
}

/** Reference facts — read occasionally, so they sit beside the work, not above it. */
export default function CustomerDetailsRail({ customer }: { customer: CustomerRecord }) {
  const hasPayments = customer.lastPayment !== undefined;

  return (
    <aside className="customer-rail" aria-label={`${customer.name} details`}>
      <RailSection
        id="customer-rail-contact"
        title="Contact"
        rows={[
          { label: "Name", value: customer.contactName },
          { label: "Email", value: <Link href={`mailto:${customer.email}`}>{customer.email}</Link> },
          {
            label: "Phone",
            value: <Link href={`tel:${customer.phone.replace(/\s/g, "")}`}>{customer.phone}</Link>,
          },
          {
            label: "Invoice address",
            value: (
              <address className="customer-rail__address">
                {customer.addressLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </address>
            ),
          },
        ]}
      />

      <RailSection
        id="customer-rail-terms"
        title="Terms"
        rows={[
          { label: "Payment terms", value: `${customer.paymentTermsDays} days` },
          { label: "Credit limit", value: formatPence(customer.creditLimitPence) },
          { label: "Credit available", value: <CreditAvailable customer={customer} /> },
        ]}
      />

      {hasPayments ? (
        <RailSection
          id="customer-rail-behaviour"
          title="Payment history"
          rows={[
            { label: "Usually pays in", value: `${customer.averageDaysToPay} days` },
            {
              label: "Last payment",
              value: `${formatPence(customer.lastPayment!.pence)} on ${formatDaysAgo(customer.lastPayment!.daysAgo)}`,
            },
            { label: "Sales this year", value: formatPence(customer.salesThisYearPence) },
            { label: "Lifetime sales", value: formatPence(customer.lifetimeSalesPence) },
          ]}
        />
      ) : null}

      <RailSection
        id="customer-rail-details"
        title="Details"
        rows={[
          { label: "Account reference", value: customer.reference },
          { label: "VAT number", value: customer.vatNumber ?? "Not provided" },
        ]}
      />
    </aside>
  );
}
