import type { ReactNode } from "react";
import Pill from "carbon-react/lib/components/pill";
import type { InvoiceActionId } from "../../data/invoiceActions";
import type { InvoiceListItem } from "../../data/invoicesPageData";
import type { InvoiceStatusSummary } from "../../utils/invoiceDetailStatus";
import { InvoiceHeaderActions } from "./InvoiceRowActions";

type InvoiceDetailHeaderProps = {
  invoice: InvoiceListItem;
  summary: InvoiceStatusSummary;
  breadcrumbs?: ReactNode;
  pager: ReactNode;
  onAction: (actionId: InvoiceActionId, invoice: InvoiceListItem) => void;
};

/** Identity and status on the left, the state-aware actions on the right. */
export default function InvoiceDetailHeader({
  invoice,
  summary,
  breadcrumbs,
  pager,
  onAction,
}: InvoiceDetailHeaderProps) {
  return (
    <header className="invoice-detail__header">
      {breadcrumbs || pager ? (
        <div className="invoice-detail__nav">
          {breadcrumbs ? (
            <div className="invoice-detail__breadcrumbs">{breadcrumbs}</div>
          ) : null}
          {pager ? <div className="invoice-detail__pager">{pager}</div> : null}
        </div>
      ) : null}

      <div className="invoice-detail__title-bar">
        <div className="invoice-detail__identity">
          <div className="invoice-detail__title-row">
            <h1 className="invoice-detail__title">Invoice {invoice.number}</h1>
            <Pill pillRole="status" size="M" colorVariant={summary.pillVariant}>
              {summary.pillLabel}
            </Pill>
          </div>
          <p className="invoice-detail__meta">
            <span>{invoice.customer}</span>
            <span>{invoice.reference}</span>
          </p>
        </div>

        <div className="invoice-detail__actions">
          <InvoiceHeaderActions invoice={invoice} onAction={onAction} />
        </div>
      </div>
    </header>
  );
}
