import type { InvoiceDocument } from "../copilot-sidebar/types";
import type { InvoiceActionId } from "../../data/invoiceActions";
import type { InvoiceListItem } from "../../data/invoicesPageData";
import InvoiceActivityPanel from "./InvoiceActivityPanel";
import InvoiceCustomerDetails from "./InvoiceCustomerDetails";
import InvoiceDetailRailRow from "./InvoiceDetailRailRow";

type InvoiceDetailModernRailProps = {
  invoice: InvoiceListItem;
  document: InvoiceDocument;
  onAction: (actionId: InvoiceActionId, invoice: InvoiceListItem) => void;
};

/** Quiet reference rail — customer, invoice facts, then the activity trail. */
export default function InvoiceDetailModernRail({
  invoice,
  document,
  onAction,
}: InvoiceDetailModernRailProps) {
  return (
    <aside className="invoice-detail-rail" aria-label="Invoice details">
      <InvoiceCustomerDetails invoice={invoice} />

      <section className="invoice-detail-rail__section" aria-labelledby="invoice-facts-heading">
        <h2 id="invoice-facts-heading" className="invoice-detail-rail__heading">
          Details
        </h2>
        <dl className="invoice-detail-rail__list">
          <InvoiceDetailRailRow label="Reference">{invoice.reference}</InvoiceDetailRailRow>
          <InvoiceDetailRailRow label="Invoice date">{invoice.invoiceDate}</InvoiceDetailRailRow>
          <InvoiceDetailRailRow label="Due date">{invoice.dueDate}</InvoiceDetailRailRow>
          {invoice.lifecycleStatus === "paid" && invoice.paidDate ? (
            <InvoiceDetailRailRow label="Paid on">{invoice.paidDate}</InvoiceDetailRailRow>
          ) : null}
          <InvoiceDetailRailRow label="Payment terms">
            {document.paymentTermsLabel ?? "Net 14"}
          </InvoiceDetailRailRow>
        </dl>
      </section>

      <section className="invoice-detail-rail__section invoice-detail-rail__section--activity">
        <InvoiceActivityPanel
          invoice={invoice}
          onCompareVersions={() => onAction("compare-versions", invoice)}
        />
      </section>
    </aside>
  );
}
