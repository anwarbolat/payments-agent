import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import type { InvoiceDocument } from "../copilot-sidebar/types";
import InvoiceDocumentAttachmentFooter from "../invoice-document/InvoiceDocumentAttachmentFooter";
import { APP_SHELL_FLAT_TABLE_PROPS } from "../list-page/appShellFlatTableProps";
import { formatInvoiceGbp, type InvoiceListItem } from "../../data/invoicesPageData";
import type { InvoiceStatusSummary } from "../../utils/invoiceDetailStatus";

type InvoiceDetailModernDocumentProps = {
  invoice: InvoiceListItem;
  document: InvoiceDocument;
  summary: InvoiceStatusSummary;
};

/** Line items, notes, and totals — the invoice as the customer received it. */
export default function InvoiceDetailModernDocument({
  invoice,
  document,
  summary,
}: InvoiceDetailModernDocumentProps) {
  const showPayments = summary.paidGbp > 0 && !summary.cancelled;

  return (
    <section className="invoice-detail-modern__document" aria-labelledby="invoice-items-heading">
      <h2 id="invoice-items-heading" className="invoice-detail-modern__section-heading">
        Items
      </h2>

      <div className="invoice-detail-modern__lines">
        <FlatTable
          caption={`Line items for invoice ${document.invoiceNumber}`}
          {...APP_SHELL_FLAT_TABLE_PROPS}
          size="medium"
        >
          <FlatTableHead>
            <FlatTableRow>
              <FlatTableHeader>Description</FlatTableHeader>
              <FlatTableHeader align="right">Qty</FlatTableHeader>
              <FlatTableHeader align="right">Unit price</FlatTableHeader>
              <FlatTableHeader align="right">VAT</FlatTableHeader>
              <FlatTableHeader align="right">Amount</FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
          <FlatTableBody>
            {document.lineItems.map((line) => (
              <FlatTableRow key={`${line.description}-${line.amount}`}>
                <FlatTableCell>{line.description}</FlatTableCell>
                <FlatTableCell align="right">{line.quantity}</FlatTableCell>
                <FlatTableCell align="right">{line.unitPrice}</FlatTableCell>
                <FlatTableCell align="right">{line.vatRate}</FlatTableCell>
                <FlatTableCell align="right">{line.amount}</FlatTableCell>
              </FlatTableRow>
            ))}
          </FlatTableBody>
        </FlatTable>
      </div>

      <div className="invoice-detail-modern__document-footer">
        {document.notes ? (
          <p className="invoice-detail-modern__notes">{document.notes}</p>
        ) : (
          <span />
        )}
        <dl
          className={[
            "invoice-detail-modern__totals",
            summary.cancelled ? "invoice-detail-modern__totals--cancelled" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <div>
            <dt>Subtotal</dt>
            <dd>{document.subtotal}</dd>
          </div>
          <div>
            <dt>VAT ({document.vatRate})</dt>
            <dd>{document.vatAmount}</dd>
          </div>
          <div className="invoice-detail-modern__total">
            <dt>Total</dt>
            <dd>{document.total}</dd>
          </div>
          {showPayments ? (
            <>
              <div>
                <dt>Paid</dt>
                <dd>−{formatInvoiceGbp(summary.paidGbp)}</dd>
              </div>
              <div className="invoice-detail-modern__total">
                <dt>Amount due</dt>
                <dd>{formatInvoiceGbp(invoice.outstandingGbp)}</dd>
              </div>
            </>
          ) : null}
        </dl>
      </div>

      {summary.cancelled ? null : (
        <div className="invoice-detail-modern__attachments">
          <InvoiceDocumentAttachmentFooter invoiceNumber={invoice.number} />
        </div>
      )}
    </section>
  );
}
