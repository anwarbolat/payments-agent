import type { ReactNode } from "react";
import Typography from "carbon-react/lib/components/typography";
import Divider from "carbon-react/lib/components/divider";
import Link from "carbon-react/lib/components/link";
import { Tile, TileContent } from "carbon-react/lib/components/tile";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import type { InvoiceDocument } from "../copilot-sidebar/types";
import "../copilot-sidebar/copilot-sidebar.css";

type InvoiceParty = InvoiceDocument["billTo"];

function InvoiceEmailLink({ email }: { email: string }) {
  return (
    <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
      <Link href={`mailto:${email}`}>{email}</Link>
    </Typography>
  );
}

function InvoicePartyBlock({ label, party }: { label: string; party: InvoiceParty }) {
  return (
    <div className="sage-copilot-invoice-document__party-content">
      <Typography variant="b" as="p" margin={0} className="sage-copilot-invoice-document__label">
        {label}
      </Typography>
      <Typography variant="p" as="p" margin={0} className="sage-copilot-invoice-document__party-name">
        {party.name}
      </Typography>
      {party.addressLines.map((line) => (
        <Typography
          key={line}
          variant="small"
          as="p"
          margin={0}
          className="sage-copilot-invoice-document__muted"
        >
          {line}
        </Typography>
      ))}
      {party.email ? <InvoiceEmailLink email={party.email} /> : null}
    </div>
  );
}

type InvoiceDocumentViewProps = {
  invoice: InvoiceDocument;
  /** Optional slot under line items (e.g. attachment upload on canvas). */
  linesFooter?: ReactNode;
};

/**
 * Presentational sales invoice / quote document.
 * Shared visual template with the Copilot invoice canvas — same layout tokens and structure.
 */
export default function InvoiceDocumentView({ invoice, linesFooter }: InvoiceDocumentViewProps) {
  const isQuote = invoice.documentType === "quote";
  const documentNoun = isQuote ? "quote" : "invoice";
  const amountLabel = isQuote ? "Quote total" : "Amount due";
  const billToLabel = isQuote ? "Prepared for" : "Bill to";
  const dueFactLabel = isQuote ? "Valid until" : "Due date";
  const paymentTerms =
    invoice.paymentTermsLabel ?? (isQuote ? "Valid until Friday" : "14 days");
  const deliverTo = invoice.deliverTo ?? invoice.billTo;

  return (
    <article
      className="sage-copilot-invoice-document"
      aria-label={`${isQuote ? "Quote" : "Invoice"} ${invoice.invoiceNumber}`}
    >
      <header className="sage-copilot-invoice-document__hero">
        <div className="sage-copilot-invoice-document__issuer">
          <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__eyebrow">
            From
          </Typography>
          <Typography variant="h3" as="p" margin={0} className="sage-copilot-invoice-document__company-name">
            {invoice.from.name}
          </Typography>
          {invoice.from.addressLines.map((line) => (
            <Typography
              key={line}
              variant="small"
              as="p"
              margin={0}
              className="sage-copilot-invoice-document__muted"
            >
              {line}
            </Typography>
          ))}
          {invoice.from.email ? <InvoiceEmailLink email={invoice.from.email} /> : null}
        </div>

        <div className="sage-copilot-invoice-document__summary">
          <div className="sage-copilot-invoice-document__amount-due">
            <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__label">
              {amountLabel}
            </Typography>
            <Typography variant="h2" as="p" margin={0} className="sage-copilot-invoice-document__amount">
              {invoice.total}
            </Typography>
            <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
              {isQuote ? `Valid until ${invoice.dueDate}` : `Due ${invoice.dueDate}`}
            </Typography>
          </div>
        </div>
      </header>

      <section
        className="sage-copilot-invoice-document__info"
        aria-label={`${isQuote ? "Quote" : "Invoice"} details`}
      >
        <Tile variant="grey" roundness="large" orientation="horizontal" width="100%">
          <TileContent width="50%">
            <InvoicePartyBlock label={billToLabel} party={invoice.billTo} />
          </TileContent>
          <TileContent width="50%">
            <InvoicePartyBlock label={isQuote ? "Event at" : "Deliver to"} party={deliverTo} />
          </TileContent>
        </Tile>

        <dl className="sage-copilot-invoice-document__facts">
          <div className="sage-copilot-invoice-document__fact">
            <dt>Issue date</dt>
            <dd>{invoice.issueDate}</dd>
          </div>
          <div className="sage-copilot-invoice-document__fact">
            <dt>{dueFactLabel}</dt>
            <dd>{invoice.dueDate}</dd>
          </div>
          <div className="sage-copilot-invoice-document__fact">
            <dt>{isQuote ? "Validity" : "Payment terms"}</dt>
            <dd>{paymentTerms}</dd>
          </div>
        </dl>
      </section>

      <section className="sage-copilot-invoice-document__lines" aria-label="Line items">
        <div className="sage-copilot-invoice-document__lines-block">
          <FlatTable
            caption={`Line items for ${documentNoun} ${invoice.invoiceNumber}`}
            colorTheme="light"
            size="medium"
          >
            <FlatTableHead>
              <FlatTableRow>
                <FlatTableHeader>Description</FlatTableHeader>
                <FlatTableHeader>Qty</FlatTableHeader>
                <FlatTableHeader>Unit price</FlatTableHeader>
                <FlatTableHeader>VAT</FlatTableHeader>
                <FlatTableHeader>Net amount</FlatTableHeader>
              </FlatTableRow>
            </FlatTableHead>
            <FlatTableBody>
              {invoice.lineItems.map((line) => (
                <FlatTableRow key={`${line.description}-${line.amount}`}>
                  <FlatTableCell>{line.description}</FlatTableCell>
                  <FlatTableCell>{line.quantity}</FlatTableCell>
                  <FlatTableCell>{line.unitPrice}</FlatTableCell>
                  <FlatTableCell>
                    <div className="sage-copilot-invoice-document__line-vat">
                      <span className="sage-copilot-invoice-document__muted">{line.vatRate}</span>
                      <span>{line.vatAmount}</span>
                    </div>
                  </FlatTableCell>
                  <FlatTableCell>{line.amount}</FlatTableCell>
                </FlatTableRow>
              ))}
            </FlatTableBody>
          </FlatTable>

          <div className="sage-copilot-invoice-document__totals-row">
            {linesFooter ? (
              <div className="sage-copilot-invoice-document__upload">{linesFooter}</div>
            ) : (
              <div className="sage-copilot-invoice-document__upload" />
            )}
            <div className="sage-copilot-invoice-document__totals">
              <Tile variant="grey" roundness="large" width="100%">
                <TileContent width="100%">
                  <section aria-label={`${isQuote ? "Quote" : "Invoice"} totals`}>
                    <dl className="sage-copilot-invoice-document__totals-list">
                      <div>
                        <dt>Subtotal</dt>
                        <dd>{invoice.subtotal}</dd>
                      </div>
                      {invoice.deliveryFee ? (
                        <div>
                          <dt>Delivery fee</dt>
                          <dd>{invoice.deliveryFee}</dd>
                        </div>
                      ) : null}
                      {invoice.discountAmount ? (
                        <div>
                          <dt>{invoice.discountLabel ?? "Discount"}</dt>
                          <dd>{invoice.discountAmount}</dd>
                        </div>
                      ) : null}
                      <div>
                        <dt>VAT ({invoice.vatRate})</dt>
                        <dd>{invoice.vatAmount}</dd>
                      </div>
                      <div className="sage-copilot-invoice-document__total-row">
                        <dt>Total</dt>
                        <dd>{invoice.total}</dd>
                      </div>
                    </dl>
                  </section>
                </TileContent>
              </Tile>
            </div>
          </div>
        </div>
      </section>

      {invoice.notes ? (
        <>
          <Divider variant="typical" mt={0} mb={0} />
          <footer className="sage-copilot-invoice-document__footer">
            <section className="sage-copilot-invoice-document__notes" aria-label="Notes">
              <Typography variant="b" as="p" margin={0} className="sage-copilot-invoice-document__label">
                Notes
              </Typography>
              <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__muted">
                {invoice.notes}
              </Typography>
            </section>
          </footer>
        </>
      ) : null}
    </article>
  );
}
