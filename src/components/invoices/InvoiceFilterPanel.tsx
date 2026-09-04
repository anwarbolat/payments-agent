import { useId, useState, type MutableRefObject, type RefObject } from "react";
import { IconFilter2 } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import DateInput from "carbon-react/lib/components/date";
import Textbox from "carbon-react/lib/components/textbox";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "../product-shell/ShellIcon";
import {
  INVOICE_LIFECYCLE_LABELS,
  type InvoiceLifecycleStatus,
  type InvoiceListItem,
  type InvoiceTabId,
} from "../../data/invoicesPageData";
import {
  cloneInvoiceListFilters,
  countActiveInvoiceListFilters,
  createEmptyInvoiceListFilters,
  parseFilterAmount,
  parseFilterDate,
  statusOptionsForTab,
  type InvoiceListFilters,
} from "../../utils/invoiceListFilters";

function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

type InvoiceFilterPanelProps = {
  tabId: InvoiceTabId;
  invoices: InvoiceListItem[];
  filters: InvoiceListFilters;
  onFiltersChange: (filters: InvoiceListFilters) => void;
};

export default function InvoiceFilterPanel({
  tabId,
  invoices,
  filters,
  onFiltersChange,
}: InvoiceFilterPanelProps) {
  const headingId = useId();
  const checkboxIdPrefix = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<InvoiceListFilters>(() => cloneInvoiceListFilters(filters));

  const customers = [...new Set(invoices.map((invoice) => invoice.customer))].sort((a, b) =>
    a.localeCompare(b, "en-GB"),
  );
  const statusOptions = statusOptionsForTab(tabId);
  const activeCount = countActiveInvoiceListFilters(filters);

  const amountMin = parseFilterAmount(draft.amountMin);
  const amountMax = parseFilterAmount(draft.amountMax);
  const invalidAmountMin = Boolean(draft.amountMin) && amountMin === null;
  const invalidAmountMax = Boolean(draft.amountMax) && amountMax === null;
  const invalidAmountOrder =
    amountMin != null && amountMax != null && amountMin > amountMax;
  const dueFrom = parseFilterDate(draft.dueFrom);
  const dueTo = parseFilterDate(draft.dueTo);
  const invalidDueFrom = Boolean(draft.dueFrom) && dueFrom === null;
  const invalidDueTo = Boolean(draft.dueTo) && dueTo === null;
  const invalidDueOrder = dueFrom != null && dueTo != null && dueFrom > dueTo;
  const hasValidationError =
    invalidAmountMin
    || invalidAmountMax
    || invalidAmountOrder
    || invalidDueFrom
    || invalidDueTo
    || invalidDueOrder;

  const resetAndClose = () => {
    setDraft(cloneInvoiceListFilters(filters));
    setIsOpen(false);
  };

  const toggleCustomer = (customer: string) => {
    setDraft((current) => {
      const next = new Set(current.customers);
      if (next.has(customer)) next.delete(customer);
      else next.add(customer);
      return { ...current, customers: next };
    });
  };

  const toggleStatus = (status: InvoiceLifecycleStatus) => {
    setDraft((current) => {
      const next = new Set(current.statuses);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return { ...current, statuses: next };
    });
  };

  return (
    <div
      className={[
        "invoice-toolbar__filter",
        isOpen ? "invoice-toolbar__filter--open" : "",
        activeCount > 0 ? "invoice-toolbar__filter--active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <PopoverContainer
        position="left"
        open={isOpen}
        onOpen={() => {
          setDraft(cloneInvoiceListFilters(filters));
          setIsOpen(true);
        }}
        onClose={resetAndClose}
        openButtonAriaLabel={
          activeCount > 0
            ? `Filter invoices, ${activeCount} filter groups applied`
            : "Filter invoices"
        }
        containerAriaLabel="Invoice filters"
        p={0}
        borderRadius="borderRadius200"
        renderOpenComponent={({
          tabIndex,
          onClick,
          ref,
          "aria-label": ariaLabel,
          "aria-expanded": ariaExpanded,
          "aria-haspopup": ariaHasPopup,
          "data-element": dataElement,
          id,
        }) => (
          <button
            type="button"
            className="invoice-toolbar__icon-button"
            ref={(node) => assignPopoverButtonRef(node, ref)}
            tabIndex={tabIndex}
            onClick={onClick}
            id={id}
            data-element={dataElement}
            aria-label={ariaLabel}
            aria-expanded={ariaExpanded}
            aria-haspopup={ariaHasPopup}
          >
            <ShellIcon icon={IconFilter2} size={16} />
          </button>
        )}
        renderCloseComponent={() => <span className="invoice-toolbar__filter-close-slot" />}
      >
        <div className="invoice-toolbar__filter-panel" role="dialog" aria-labelledby={headingId}>
          <header className="invoice-toolbar__filter-header">
            <Typography id={headingId} variant="strong" as="h3" mb={0}>
              Filter
            </Typography>
          </header>

          <div className="invoice-toolbar__filter-content">
            <section className="invoice-toolbar__filter-section">
              <p className="invoice-toolbar__filter-label">Customer</p>
              <div className="invoice-toolbar__filter-checks">
                {customers.map((customer) => (
                  <Checkbox
                    key={customer}
                    id={`${checkboxIdPrefix}-customer-${customer}`}
                    label={customer}
                    name="invoice-filter-customer"
                    checked={draft.customers.has(customer)}
                    onChange={() => toggleCustomer(customer)}
                    size="small"
                  />
                ))}
              </div>
            </section>

            {statusOptions.length > 1 ? (
              <section className="invoice-toolbar__filter-section">
                <p className="invoice-toolbar__filter-label">Status</p>
                <div className="invoice-toolbar__filter-checks">
                  {statusOptions.map((status) => (
                    <Checkbox
                      key={status}
                      id={`${checkboxIdPrefix}-status-${status}`}
                      label={INVOICE_LIFECYCLE_LABELS[status]}
                      name="invoice-filter-status"
                      checked={draft.statuses.has(status)}
                      onChange={() => toggleStatus(status)}
                      size="small"
                    />
                  ))}
                </div>
              </section>
            ) : null}

            <section className="invoice-toolbar__filter-section">
              <p className="invoice-toolbar__filter-label">Amount</p>
              <div className="invoice-toolbar__filter-pair">
                <Textbox
                  label="Minimum"
                  value={draft.amountMin}
                  size="small"
                  maxWidth="100%"
                  error={invalidAmountMin || invalidAmountOrder || undefined}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, amountMin: event.target.value }))
                  }
                />
                <Textbox
                  label="Maximum"
                  value={draft.amountMax}
                  size="small"
                  maxWidth="100%"
                  error={invalidAmountMax || invalidAmountOrder || undefined}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, amountMax: event.target.value }))
                  }
                />
              </div>
            </section>

            <section className="invoice-toolbar__filter-section">
              <p className="invoice-toolbar__filter-label">Due date</p>
              <div className="invoice-toolbar__filter-pair">
                <DateInput
                  label="From"
                  value={draft.dueFrom}
                  dateFormatOverride="dd/MM/yyyy"
                  allowEmptyValue
                  size="small"
                  maxWidth="100%"
                  error={invalidDueFrom || invalidDueOrder || undefined}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      dueFrom: event.target.value.formattedValue,
                    }))
                  }
                />
                <DateInput
                  label="To"
                  value={draft.dueTo}
                  dateFormatOverride="dd/MM/yyyy"
                  allowEmptyValue
                  size="small"
                  maxWidth="100%"
                  error={invalidDueTo || invalidDueOrder || undefined}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      dueTo: event.target.value.formattedValue,
                    }))
                  }
                />
              </div>
            </section>
          </div>

          <footer className="invoice-toolbar__filter-footer">
            <ButtonNext
              variantType="tertiary"
              size="small"
              onClick={() => {
                const empty = createEmptyInvoiceListFilters();
                setDraft(empty);
                onFiltersChange(empty);
                setIsOpen(false);
              }}
            >
              Clear
            </ButtonNext>
            <div className="invoice-toolbar__filter-actions">
              <ButtonNext variantType="secondary" size="small" onClick={resetAndClose}>
                Cancel
              </ButtonNext>
              <ButtonNext
                variantType="primary"
                size="small"
                disabled={hasValidationError}
                onClick={() => {
                  onFiltersChange(cloneInvoiceListFilters(draft));
                  setIsOpen(false);
                }}
              >
                Apply
              </ButtonNext>
            </div>
          </footer>
        </div>
      </PopoverContainer>
    </div>
  );
}
