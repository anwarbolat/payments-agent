import { useId, useState } from "react";
import type { MutableRefObject, RefObject } from "react";
import { IconSettings } from "@tabler/icons-react";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import type { BankAccountTabId } from "../../data/bankAccountsData";
import ShellIcon from "../product-shell/ShellIcon";
import {
  bankTransactionColumnOptions,
  type BankTransactionColumnId,
} from "./bankTransactionColumns";

type BankTransactionColumnSettingsProps = {
  activeTab: BankAccountTabId;
  hiddenColumns: ReadonlySet<BankTransactionColumnId>;
  onHiddenColumnsChange: (hiddenColumns: ReadonlySet<BankTransactionColumnId>) => void;
};

function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

/** Immediate column visibility controls; Merchant and workflow actions stay fixed. */
export default function BankTransactionColumnSettings({
  activeTab,
  hiddenColumns,
  onHiddenColumnsChange,
}: BankTransactionColumnSettingsProps) {
  const headingId = useId();
  const switchIdPrefix = useId();
  const [isOpen, setIsOpen] = useState(false);
  const options = bankTransactionColumnOptions(activeTab);
  const hiddenOptionCount = options.filter((option) => hiddenColumns.has(option.id)).length;

  const toggleColumn = (columnId: BankTransactionColumnId) => {
    const nextHiddenColumns = new Set(hiddenColumns);
    if (nextHiddenColumns.has(columnId)) nextHiddenColumns.delete(columnId);
    else nextHiddenColumns.add(columnId);
    onHiddenColumnsChange(nextHiddenColumns);
  };

  return (
    <div
      className={[
        "bank-transactions-toolbar__filter",
        "bank-transactions-toolbar__columns",
        isOpen ? "bank-transactions-toolbar__filter--open" : "",
      ].filter(Boolean).join(" ")}
    >
      <PopoverContainer
        position="left"
        open={isOpen}
        onOpen={() => setIsOpen(true)}
        onClose={() => setIsOpen(false)}
        openButtonAriaLabel={hiddenOptionCount > 0
          ? `Choose table columns, ${hiddenOptionCount} hidden`
          : "Choose table columns"}
        containerAriaLabel="Table column settings"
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
            <ShellIcon icon={IconSettings} size={16} />
          </button>
        )}
        renderCloseComponent={() => (
          <span className="bank-transactions-toolbar__filter-close-slot" />
        )}
      >
          <div
            className="bank-transactions-toolbar__filter-panel bank-transactions-toolbar__columns-panel"
            role="dialog"
            aria-labelledby={headingId}
          >
            <header className="bank-transactions-toolbar__filter-header">
              <Typography
                id={headingId}
                className="bank-transactions-toolbar__filter-heading"
                variant="strong"
                as="h3"
                mb={0}
              >
                Table columns
              </Typography>
            </header>
            <div className="bank-transactions-toolbar__filter-content bank-transactions-toolbar__columns-content">
              <p className="bank-transactions-toolbar__columns-help">
                Choose which columns are shown. Merchant and actions are always visible.
              </p>
              <div className="bank-transactions-toolbar__columns-list">
              {options.map((option) => (
                <Switch
                  key={option.id}
                  id={`${switchIdPrefix}-${option.id}`}
                  name={`bank-transaction-column-${option.id}`}
                  label={option.label}
                  labelInline
                  labelWidth={65}
                  size="small"
                  checked={!hiddenColumns.has(option.id)}
                  onChange={() => toggleColumn(option.id)}
                />
              ))}
            </div>
          </div>
        </div>
      </PopoverContainer>
    </div>
  );
}
