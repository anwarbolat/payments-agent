import { useState } from "react";
import { IconFilter2 } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ListPageFilterSidebar from "../list-page/ListPageFilterSidebar";
import ShellIcon from "../product-shell/ShellIcon";
import {
  countActiveInvoiceListFilters,
  type InvoiceListFilters,
} from "../../utils/invoiceListFilters";

type InvoiceFilterPanelProps = {
  filters: InvoiceListFilters;
};

/** Opens the shared list filter sidebar (fields TBD — matches banking prototype). */
export default function InvoiceFilterPanel({ filters }: InvoiceFilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const activeCount = countActiveInvoiceListFilters(filters);

  return (
    <>
      <div
        className={[
          "invoice-toolbar__filter",
          isOpen ? "invoice-toolbar__filter--open" : "",
          activeCount > 0 ? "invoice-toolbar__filter--active" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <ButtonNext
          variantType="secondary"
          size="medium"
          mb={0}
          className="invoice-toolbar__filter-button"
          aria-label={
            activeCount > 0
              ? `Filter invoices, ${activeCount} filter groups applied`
              : "Filter invoices"
          }
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          onClick={() => setIsOpen(true)}
        >
          <span className="invoice-toolbar__filter-button-icon" aria-hidden="true">
            <ShellIcon icon={IconFilter2} size={16} />
          </span>
          {activeCount > 0 ? `Filter (${activeCount})` : "Filter"}
        </ButtonNext>
      </div>

      <ListPageFilterSidebar
        open={isOpen}
        onClose={() => setIsOpen(false)}
        ariaLabel="Invoice filters"
      />
    </>
  );
}
