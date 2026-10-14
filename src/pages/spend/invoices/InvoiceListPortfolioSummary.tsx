import { useMemo } from "react";
import PortfolioSummary from "../../../components/list-page/PortfolioSummary";
import {
  getInvoiceListPortfolioSummary,
  invoicePortfolioTabAriaLabel,
} from "../../../data/invoiceListPortfolioSummary";
import type { InvoiceListItem, InvoiceTabId } from "../../../data/invoicesPageData";

type InvoiceListPortfolioSummaryProps = {
  invoices: readonly InvoiceListItem[];
  activeFilter: InvoiceTabId | null;
  onFilterChange: (id: InvoiceTabId | null) => void;
};

export default function InvoiceListPortfolioSummary({
  invoices,
  activeFilter,
  onFilterChange,
}: InvoiceListPortfolioSummaryProps) {
  const segments = useMemo(
    () => getInvoiceListPortfolioSummary(invoices),
    [invoices],
  );

  return (
    <PortfolioSummary
      segments={segments}
      activeFilter={activeFilter}
      onFilterChange={(id) => onFilterChange(id as InvoiceTabId | null)}
      ariaLabel="Filter invoices by status"
      summaryGroupLabel="Invoice summary"
      filterGroupLabel="Invoice summary filters"
      allItemsLiveMessage="Showing all invoices"
      activeFilterLiveMessage={(id) =>
        `Showing ${invoicePortfolioTabAriaLabel(id as InvoiceTabId)} invoices`
      }
    />
  );
}
