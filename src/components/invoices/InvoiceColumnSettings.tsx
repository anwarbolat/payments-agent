import { useId, useState, type MutableRefObject, type RefObject } from "react";
import { IconSettings } from "@tabler/icons-react";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import CompactHoverLabel from "../product-shell/CompactHoverLabel";
import ShellIcon from "../product-shell/ShellIcon";
import type { InvoiceTabId } from "../../data/invoicesPageData";
import {
  invoiceColumnOptions,
  type InvoiceColumnId,
} from "../../utils/invoiceListFilters";

function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

type InvoiceColumnSettingsProps = {
  tabId: InvoiceTabId;
  hiddenColumns: ReadonlySet<InvoiceColumnId>;
  onHiddenColumnsChange: (hiddenColumns: ReadonlySet<InvoiceColumnId>) => void;
  settingsTooltipLabel?: string;
};

export default function InvoiceColumnSettings({
  tabId,
  hiddenColumns,
  onHiddenColumnsChange,
  settingsTooltipLabel = "Table settings",
}: InvoiceColumnSettingsProps) {
  const headingId = useId();
  const switchIdPrefix = useId();
  const [isOpen, setIsOpen] = useState(false);
  const options = invoiceColumnOptions(tabId);
  const hiddenCount = options.filter((option) => hiddenColumns.has(option.id)).length;

  const toggleColumn = (columnId: InvoiceColumnId) => {
    const next = new Set(hiddenColumns);
    if (next.has(columnId)) next.delete(columnId);
    else next.add(columnId);
    onHiddenColumnsChange(next);
  };

  return (
    <div
      className={[
        "list-page-toolbar__icon-action",
        "list-page-toolbar__columns",
        isOpen ? "list-page-toolbar__columns--open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <PopoverContainer
        position="left"
        open={isOpen}
        onOpen={() => setIsOpen(true)}
        onClose={() => setIsOpen(false)}
        openButtonAriaLabel={
          hiddenCount > 0
            ? `Invoice table settings, ${hiddenCount} hidden`
            : "Invoice table settings"
        }
        containerAriaLabel="Invoice table columns"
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
          <CompactHoverLabel label={settingsTooltipLabel} placement="bottom">
            <button
              type="button"
              className="list-page-toolbar__icon-button"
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
          </CompactHoverLabel>
        )}
        renderCloseComponent={() => <span className="list-page-toolbar__columns-close-slot" />}
      >
        <div className="invoice-toolbar__filter-panel" role="dialog" aria-labelledby={headingId}>
          <header className="invoice-toolbar__filter-header">
            <Typography id={headingId} variant="strong" as="h3" mb={0}>
              Table settings
            </Typography>
          </header>
          <div className="invoice-toolbar__filter-content">
            <p className="invoice-toolbar__columns-help">
              Invoice and customer stay visible. Turn other columns on or off.
            </p>
            <div className="invoice-toolbar__columns-list">
              {options.map((option) => (
                <Switch
                  key={option.id}
                  id={`${switchIdPrefix}-${option.id}`}
                  name={`invoice-column-${option.id}`}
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
