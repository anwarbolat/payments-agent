import { useMemo } from "react";
import PortfolioSummary from "../../../components/list-page/PortfolioSummary";
import {
  formatPortfolioAmount,
  getCustomerListPortfolioSummary,
  portfolioTabAriaLabel,
  type CustomerListTabId,
} from "../../../data/customerListSummary";

type CustomerListPortfolioSummaryProps = {
  activeFilter: CustomerListTabId | null;
  onFilterChange: (id: CustomerListTabId | null) => void;
};

export default function CustomerListPortfolioSummary({
  activeFilter,
  onFilterChange,
}: CustomerListPortfolioSummaryProps) {
  const segments = useMemo(
    () =>
      getCustomerListPortfolioSummary().map((segment) => ({
        id: segment.id,
        amountLabel: formatPortfolioAmount(segment.amountPence),
        caption: segment.caption,
      })),
    [],
  );

  return (
    <PortfolioSummary
      segments={segments}
      activeFilter={activeFilter}
      onFilterChange={(id) => onFilterChange(id as CustomerListTabId | null)}
      ariaLabel="Filter customers by receivables stage"
      summaryGroupLabel="Receivables summary"
      filterGroupLabel="Receivables summary filters"
      allItemsLiveMessage="Showing all customers"
      activeFilterLiveMessage={(id) => `Showing ${portfolioTabAriaLabel(id as CustomerListTabId)}`}
    />
  );
}
