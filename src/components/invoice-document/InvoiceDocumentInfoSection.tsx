import Typography from "carbon-react/lib/components/typography";
import Link from "carbon-react/lib/components/link";
import type { InvoiceDocument } from "../copilot-sidebar/types";

type InvoiceParty = InvoiceDocument["billTo"];

function InvoiceEmailLink({ email }: { email: string }) {
  return (
    <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
      <Link href={`mailto:${email}`} ariaLabel={`Email ${email}`}>
        {email}
      </Link>
    </Typography>
  );
}

function InvoiceBillToBlock({ label, party }: { label: string; party: InvoiceParty }) {
  return (
    <div className="sage-copilot-invoice-document__party-content">
      <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__label">
        {label}
      </Typography>
      <Typography variant="p" as="p" margin={0} className="sage-copilot-invoice-document__party-name">
        {party.name}
      </Typography>
      {party.addressLines.length > 0 ? (
        <Typography
          variant="small"
          as="p"
          margin={0}
          className="sage-copilot-invoice-document__muted sage-copilot-invoice-document__party-address"
        >
          {party.addressLines.join(", ")}
        </Typography>
      ) : null}
      {party.email ? <InvoiceEmailLink email={party.email} /> : null}
    </div>
  );
}

type InvoiceDocumentInfoSectionProps = {
  invoice: InvoiceDocument;
  billToLabel?: string;
};

/**
 * Bill to, dates, and payment details — three-column band between hero and line items.
 */
export function InvoiceDocumentInfoSection({
  invoice,
  billToLabel,
}: InvoiceDocumentInfoSectionProps) {
  const isQuote = invoice.documentType === "quote";
  const resolvedBillToLabel = billToLabel ?? (isQuote ? "Quote for" : "Bill to");
  const issueDateLabel = isQuote ? "Quote date" : "Invoice date";
  const dueDateLabel = isQuote ? "Valid until" : "Due date";
  const paymentTermsLabel = isQuote ? "Validity" : "Payment terms";
  const paymentTerms =
    invoice.paymentTermsLabel ?? (isQuote ? "Valid until Friday" : "Net 14");
  const paymentMethod = invoice.paymentMethodLabel ?? "Bank transfer";

  return (
    <section
      className="sage-copilot-invoice-document__info"
      aria-label={`${isQuote ? "Quote" : "Invoice"} details`}
    >
      <div className="sage-copilot-invoice-document__info-grid">
        <div className="sage-copilot-invoice-document__info-column">
          <InvoiceBillToBlock label={resolvedBillToLabel} party={invoice.billTo} />
        </div>

        <dl className="sage-copilot-invoice-document__info-column sage-copilot-invoice-document__info-stack">
          <div className="sage-copilot-invoice-document__info-pair">
            <dt>{issueDateLabel}</dt>
            <dd>{invoice.issueDate}</dd>
          </div>
          <div className="sage-copilot-invoice-document__info-pair">
            <dt>{dueDateLabel}</dt>
            <dd>{invoice.dueDate}</dd>
          </div>
        </dl>

        <dl className="sage-copilot-invoice-document__info-column sage-copilot-invoice-document__info-stack">
          <div className="sage-copilot-invoice-document__info-pair">
            <dt>{paymentTermsLabel}</dt>
            <dd>{paymentTerms}</dd>
          </div>
          <div className="sage-copilot-invoice-document__info-pair">
            <dt>Payment method</dt>
            <dd>{paymentMethod}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
