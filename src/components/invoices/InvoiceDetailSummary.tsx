import ProgressTracker from "carbon-react/lib/components/progress-tracker";
import { formatInvoiceGbp, type InvoiceListItem } from "../../data/invoicesPageData";
import type { InvoiceStatusSummary } from "../../utils/invoiceDetailStatus";

type InvoiceDetailSummaryProps = {
  invoice: InvoiceListItem;
  summary: InvoiceStatusSummary;
};

/**
 * Leads with the one figure that matters for this state, then says what it means —
 * same rhythm as the Outstanding block on the Customer record.
 */
export default function InvoiceDetailSummary({ invoice, summary }: InvoiceDetailSummaryProps) {
  const paidPercent =
    invoice.totalGbp > 0 ? Math.round((summary.paidGbp / invoice.totalGbp) * 100) : 0;

  return (
    <section className="invoice-summary" aria-labelledby="invoice-summary-heading">
      <h2 id="invoice-summary-heading" className="invoice-summary__label">
        {summary.amountLabel}
      </h2>
      <p
        className={[
          "invoice-summary__amount",
          summary.cancelled ? "invoice-summary__amount--cancelled" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {formatInvoiceGbp(summary.amountGbp)}
      </p>
      <p className="invoice-summary__sentence">
        {summary.lead ? (
          <strong className={`invoice-summary__lead invoice-summary__lead--${summary.lead.tone}`}>
            {summary.lead.text}
          </strong>
        ) : null}
        {summary.lead && summary.sentence ? " " : null}
        {summary.sentence}
      </p>

      {summary.showProgress ? (
        <div className="invoice-summary__progress">
          <ProgressTracker
            progress={paidPercent}
            length="100%"
            size="small"
            labelsPosition="bottom"
            currentProgressLabel={`${formatInvoiceGbp(summary.paidGbp)} received`}
            customValuePreposition="of"
            maxProgressLabel={formatInvoiceGbp(invoice.totalGbp)}
          />
        </div>
      ) : null}
    </section>
  );
}
