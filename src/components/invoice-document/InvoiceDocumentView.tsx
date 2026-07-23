import type { ReactNode } from "react";
import Typography from "carbon-react/lib/components/typography";
import Divider from "carbon-react/lib/components/divider";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import type { InvoiceDocument } from "../copilot-sidebar/types";
import { InvoiceDocumentInfoSection } from "./InvoiceDocumentInfoSection";
import "../copilot-sidebar/copilot-sidebar.css";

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
  const billToLabel = isQuote ? "Quote for" : "Bill to";

  return (
    <article
      className="sage-copilot-invoice-document"
      aria-label={`${isQuote ? "Quote" : "Invoice"} ${invoice.invoiceNumber}`}
    >
      <header className="sage-copilot-invoice-document__hero">
        <div className="sage-copilot-invoice-document__issuer">
          <Typography variant="h3" as="p" margin={0} className="sage-copilot-invoice-document__company-name">
            {invoice.from.name}
          </Typography>
          {invoice.from.addressLines.length > 0 ? (
            <Typography
              variant="small"
              as="p"
              margin={0}
              className="sage-copilot-invoice-document__muted sage-copilot-invoice-document__issuer-details"
            >
              {invoice.from.addressLines.join(", ")}
            </Typography>
          ) : null}
        </div>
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
      </header>

      <InvoiceDocumentInfoSection invoice={invoice} billToLabel={billToLabel} />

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
                      {line.vatAmount}{" "}
                      <span className="sage-copilot-invoice-document__muted">({line.vatRate})</span>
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
              <div className="sage-copilot-invoice-document__totals-panel">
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
              </div>
            </div>
          </div>
        </div>
      </section>

      {invoice.notes ? (
        <>
          <Divider />
          <footer className="sage-copilot-invoice-document__footer">
            <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-document__label">
              Notes
            </Typography>
            <Typography variant="p" as="p" margin={0} className="sage-copilot-invoice-document__muted">
              {invoice.notes}
            </Typography>
          </footer>
        </>
      ) : null}
    </article>
  );
}
