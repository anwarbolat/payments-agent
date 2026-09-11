import { useCallback, useId, useState } from "react";
import type { MutableRefObject, RefObject } from "react";
import { createPortal } from "react-dom";
import { IconCalendar, IconFilter2 } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import DateInput from "carbon-react/lib/components/date";
import { Option, Select } from "carbon-react/lib/components/select";
import Textbox from "carbon-react/lib/components/textbox";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Typography from "carbon-react/lib/components/typography";
import ExpandableToolbarSearch from "../toolbar/ExpandableToolbarSearch";
import type { BankAccountTabId } from "../../data/bankAccountsData";
import {
  BANK_TRANSACTION_STATUS_OPTIONS,
  bankFilterAmountValue,
  bankFilterDateValue,
  cloneBankTransactionFilters,
  countActiveBankTransactionFilters,
  createEmptyBankTransactionFilters,
  type BankTransactionDirectionFilter,
  type BankTransactionFilters,
  type BankTransactionStatusFilter,
} from "../../utils/bankTransactionFilters";
import ShellIcon from "../product-shell/ShellIcon";
import BankTransactionColumnSettings from "./BankTransactionColumnSettings";
import type { BankTransactionColumnId } from "./bankTransactionColumns";

export type { BankTransactionDirectionFilter, BankTransactionFilters };

export type BankAccountFilterOption = {
  id: string;
  label: string;
};

export type BankTransactionToolbarProps = {
  activeTab: BankAccountTabId;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filters: BankTransactionFilters;
  onFiltersChange: (filters: BankTransactionFilters) => void;
  hiddenColumns: ReadonlySet<BankTransactionColumnId>;
  onHiddenColumnsChange: (hiddenColumns: ReadonlySet<BankTransactionColumnId>) => void;
  /** When set, the filter panel includes a bank account picker. */
  bankAccountOptions?: readonly BankAccountFilterOption[];
};

function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

const DIRECTION_OPTIONS: {
  id: BankTransactionDirectionFilter;
  label: string;
}[] = [
  { id: "all", label: "All" },
  { id: "in", label: "Money in" },
  { id: "out", label: "Money out" },
];

type BankFilterDateFieldProps = {
  label: string;
  value: string;
  error?: boolean | string;
  datePickerAriaLabel: string;
  onChange: (value: string) => void;
};

/**
 * Keeps Carbon's date-picker behaviour while replacing its font glyph inside
 * the real icon slot with the product shell's Tabler calendar.
 */
function BankFilterDateField({
  label,
  value,
  error,
  datePickerAriaLabel,
  onChange,
}: BankFilterDateFieldProps) {
  const [iconSlot, setIconSlot] = useState<HTMLElement | null>(null);
  const captureField = useCallback((field: HTMLDivElement | null) => {
    const nextIconSlot = field?.querySelector<HTMLElement>(
      '[data-role="input-icon-toggle"]',
    ) ?? null;
    setIconSlot((current) => current === nextIconSlot ? current : nextIconSlot);
  }, []);

  return (
    <div ref={captureField} className="bank-transactions-toolbar__date-field">
      <DateInput
        label={label}
        value={value}
        dateFormatOverride="dd/MM/yyyy"
        allowEmptyValue
        size="small"
        maxWidth="100%"
        error={error}
        datePickerAriaLabel={datePickerAriaLabel}
        onChange={(event) => onChange(event.target.value.formattedValue)}
      />
      {iconSlot
        ? createPortal(<ShellIcon icon={IconCalendar} size={16} />, iconSlot)
        : null}
    </div>
  );
}

/**
 * Search + draft-then-apply filters for the bank transaction table.
 * Filter choices are scoped to the active tab and Cancel discards draft edits.
 */
export default function BankTransactionToolbar({
  activeTab,
  searchQuery,
  onSearchChange,
  filters,
  onFiltersChange,
  hiddenColumns,
  onHiddenColumnsChange,
  bankAccountOptions,
}: BankTransactionToolbarProps) {
  const filterHeadingId = useId();
  const checkboxIdPrefix = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<BankTransactionFilters>(() => (
    cloneBankTransactionFilters(filters)
  ));

  const activeFilterCount = countActiveBankTransactionFilters(filters);
  const draftFilterCount = countActiveBankTransactionFilters(draftFilters);
  const statusOptions = BANK_TRANSACTION_STATUS_OPTIONS[activeTab];

  const dateFromValue = bankFilterDateValue(draftFilters.dateFrom);
  const dateToValue = bankFilterDateValue(draftFilters.dateTo);
  const invalidDateFrom = Boolean(draftFilters.dateFrom) && dateFromValue === null;
  const invalidDateTo = Boolean(draftFilters.dateTo) && dateToValue === null;
  const invalidDateOrder = dateFromValue !== null
    && dateToValue !== null
    && dateFromValue > dateToValue;

  const amountMinValue = bankFilterAmountValue(draftFilters.amountMin);
  const amountMaxValue = bankFilterAmountValue(draftFilters.amountMax);
  const invalidAmountMin = Boolean(draftFilters.amountMin) && amountMinValue === null;
  const invalidAmountMax = Boolean(draftFilters.amountMax) && amountMaxValue === null;
  const invalidAmountOrder = amountMinValue !== null
    && amountMaxValue !== null
    && amountMinValue > amountMaxValue;
  const hasValidationError = invalidDateFrom
    || invalidDateTo
    || invalidDateOrder
    || invalidAmountMin
    || invalidAmountMax
    || invalidAmountOrder;

  const resetDraftAndClose = () => {
    setDraftFilters(cloneBankTransactionFilters(filters));
    setIsOpen(false);
  };

  const toggleStatus = (status: BankTransactionStatusFilter) => {
    setDraftFilters((current) => {
      const statuses = new Set(current.statuses);
      if (statuses.has(status)) statuses.delete(status);
      else statuses.add(status);
      return { ...current, statuses };
    });
  };

  return (
    <div className="bank-transactions-toolbar" role="toolbar" aria-label="Transaction controls">
      <ExpandableToolbarSearch
        value={searchQuery}
        onChange={onSearchChange}
        ariaLabel="Search transactions"
      />

      <div
        className={[
          "bank-transactions-toolbar__filter",
          isOpen ? "bank-transactions-toolbar__filter--open" : "",
          activeFilterCount > 0 ? "bank-transactions-toolbar__filter--active" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <PopoverContainer
          position="left"
          open={isOpen}
          onOpen={() => {
            setDraftFilters(cloneBankTransactionFilters(filters));
            setIsOpen(true);
          }}
          onClose={resetDraftAndClose}
          openButtonAriaLabel={activeFilterCount > 0
            ? `Filter transactions, ${activeFilterCount} filter groups applied`
            : "Filter transactions"}
          containerAriaLabel="Transaction filters"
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
              className="bank-transactions-toolbar__filter-button"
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
          renderCloseComponent={() => (
            <span className="bank-transactions-toolbar__filter-close-slot" />
          )}
        >
          <div
            className="bank-transactions-toolbar__filter-panel"
            role="dialog"
            aria-labelledby={filterHeadingId}
          >
            <header className="bank-transactions-toolbar__filter-header">
              <Typography
                id={filterHeadingId}
                className="bank-transactions-toolbar__filter-heading"
                variant="strong"
                as="h3"
                mb={0}
              >
                Filter
              </Typography>
            </header>

            <div className="bank-transactions-toolbar__filter-content">
              {bankAccountOptions?.length ? (
                <section className="bank-transactions-toolbar__filter-section">
                  <Select
                    id={`${filterHeadingId}-bank-account`}
                    name={`${filterHeadingId}-bank-account`}
                    label="Bank account"
                    size="small"
                    value={draftFilters.bankAccountId}
                    onChange={(event) => setDraftFilters((current) => ({
                      ...current,
                      bankAccountId: event.target.value,
                    }))}
                  >
                    {bankAccountOptions.map((option) => (
                      <Option key={option.id} text={option.label} value={option.id} />
                    ))}
                  </Select>
                </section>
              ) : null}

              <section className="bank-transactions-toolbar__filter-section">
                <div
                  className="bank-transactions-toolbar__date-range"
                  role="group"
                  aria-label="Date range"
                >
                  <BankFilterDateField
                    label="From"
                    value={draftFilters.dateFrom}
                    error={invalidDateFrom || invalidDateOrder
                      ? invalidDateOrder ? "From must be before To" : "Enter a valid date"
                      : undefined}
                    datePickerAriaLabel="Choose filter start date"
                    onChange={(dateFrom) => setDraftFilters((current) => ({
                      ...current,
                      dateFrom,
                    }))}
                  />
                  <BankFilterDateField
                    label="To"
                    value={draftFilters.dateTo}
                    error={invalidDateTo ? "Enter a valid date" : undefined}
                    datePickerAriaLabel="Choose filter end date"
                    onChange={(dateTo) => setDraftFilters((current) => ({
                      ...current,
                      dateTo,
                    }))}
                  />
                </div>
              </section>

              <section className="bank-transactions-toolbar__filter-section">
                <p className="bank-transactions-toolbar__filter-label" id={`${filterHeadingId}-direction`}>
                  Direction
                </p>
                <div
                  className={[
                    "bank-account-status-control",
                    "bank-account-status-control--filter",
                    "bank-transaction-row__mode",
                    draftFilters.direction === "in"
                      ? "bank-account-status-control--posted"
                      : null,
                    draftFilters.direction === "out"
                      ? "bank-account-status-control--excluded"
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  role="group"
                  aria-labelledby={`${filterHeadingId}-direction`}
                >
                  {DIRECTION_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={draftFilters.direction === option.id}
                      onClick={() => setDraftFilters((current) => ({
                        ...current,
                        direction: option.id,
                      }))}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="bank-transactions-toolbar__filter-section">
                <div className="bank-transactions-toolbar__amount-range">
                  <Textbox
                    label="Minimum"
                    size="small"
                    inputMode="decimal"
                    value={draftFilters.amountMin}
                    error={invalidAmountMin || invalidAmountOrder
                      ? invalidAmountOrder ? "Minimum must not exceed maximum" : "Enter zero or more"
                      : undefined}
                    onChange={(event) => setDraftFilters((current) => ({
                      ...current,
                      amountMin: event.target.value,
                    }))}
                  />
                  <Textbox
                    label="Maximum"
                    size="small"
                    inputMode="decimal"
                    value={draftFilters.amountMax}
                    error={invalidAmountMax ? "Enter zero or more" : undefined}
                    onChange={(event) => setDraftFilters((current) => ({
                      ...current,
                      amountMax: event.target.value,
                    }))}
                  />
                </div>
              </section>

              <section className="bank-transactions-toolbar__filter-section">
                <p className="bank-transactions-toolbar__filter-label" id={`${filterHeadingId}-status`}>
                  Status
                </p>
                <div
                  className="bank-transactions-toolbar__status-list"
                  role="group"
                  aria-labelledby={`${filterHeadingId}-status`}
                >
                  {statusOptions.map((option) => (
                    <Checkbox
                      key={option.id}
                      id={`${checkboxIdPrefix}-${option.id}`}
                      name={`bank-transaction-status-${option.id}`}
                      label={option.label}
                      checked={draftFilters.statuses.has(option.id)}
                      onChange={() => toggleStatus(option.id)}
                    />
                  ))}
                </div>
              </section>
            </div>

            <footer className="bank-transactions-toolbar__filter-footer">
              <ButtonNext
                type="button"
                size="small"
                variant="default"
                variantType="subtle"
                disabled={draftFilterCount === 0}
                onClick={() => setDraftFilters(createEmptyBankTransactionFilters())}
              >
                Clear all
              </ButtonNext>
              <div className="bank-transactions-toolbar__filter-actions">
                <ButtonNext
                  type="button"
                  size="small"
                  variant="default"
                  variantType="subtle"
                  onClick={resetDraftAndClose}
                >
                  Cancel
                </ButtonNext>
                <ButtonNext
                  type="button"
                  size="small"
                  variantType="primary"
                  disabled={hasValidationError}
                  onClick={() => {
                    onFiltersChange(cloneBankTransactionFilters(draftFilters));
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

      <BankTransactionColumnSettings
        activeTab={activeTab}
        hiddenColumns={hiddenColumns}
        onHiddenColumnsChange={onHiddenColumnsChange}
      />
    </div>
  );
}
