import { useId, useState, type MutableRefObject, type RefObject } from "react";
import { IconSettings } from "@tabler/icons-react";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import type { EntityListColumn } from "../../data/entityListPagesData";
import CompactHoverLabel from "../product-shell/CompactHoverLabel";
import ShellIcon from "../product-shell/ShellIcon";

function assignPopoverButtonRef(
  button: HTMLButtonElement | null,
  popoverRef: RefObject<HTMLButtonElement>,
) {
  (popoverRef as MutableRefObject<HTMLButtonElement | null>).current = button;
}

type ListPageColumnSettingsProps = {
  columns: readonly EntityListColumn[];
  hiddenColumnIds: ReadonlySet<string>;
  onHiddenColumnIdsChange: (hiddenColumnIds: ReadonlySet<string>) => void;
  settingsAriaLabel: string;
  /** Nav-style compact tooltip (defaults to “Table settings”). */
  settingsTooltipLabel?: string;
  lockedColumnLabels: readonly string[];
};

/**
 * Hide/show columns — same popover pattern as Invoices table settings.
 */
export default function ListPageColumnSettings({
  columns,
  hiddenColumnIds,
  onHiddenColumnIdsChange,
  settingsAriaLabel,
  settingsTooltipLabel = "Table settings",
  lockedColumnLabels,
}: ListPageColumnSettingsProps) {
  const headingId = useId();
  const switchIdPrefix = useId();
  const [isOpen, setIsOpen] = useState(false);
  const hiddenCount = columns.filter((column) => hiddenColumnIds.has(column.id)).length;
  const lockedLabel = lockedColumnLabels.join(" and ");
  const helpText =
    lockedColumnLabels.length > 1
      ? `${lockedLabel} stay visible. Turn other columns on or off.`
      : `${lockedLabel || "The first column"} stays visible. Turn other columns on or off.`;

  const toggleColumn = (columnId: string) => {
    const next = new Set(hiddenColumnIds);
    if (next.has(columnId)) next.delete(columnId);
    else next.add(columnId);
    onHiddenColumnIdsChange(next);
  };

  if (columns.length === 0) return null;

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
          hiddenCount > 0 ? `${settingsAriaLabel}, ${hiddenCount} hidden` : settingsAriaLabel
        }
        containerAriaLabel="Table settings"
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
        <div className="list-page-toolbar__columns-panel" role="dialog" aria-labelledby={headingId}>
          <header className="list-page-toolbar__columns-header">
            <Typography id={headingId} variant="strong" as="h3" mb={0}>
              Table settings
            </Typography>
          </header>
          <div className="list-page-toolbar__columns-content">
            <p className="list-page-toolbar__columns-help">{helpText}</p>
            <div className="list-page-toolbar__columns-list">
              {columns.map((column) => (
                <Switch
                  key={column.id}
                  id={`${switchIdPrefix}-${column.id}`}
                  name={`list-column-${column.id}`}
                  label={column.label}
                  labelInline
                  labelWidth={65}
                  size="small"
                  checked={!hiddenColumnIds.has(column.id)}
                  onChange={() => toggleColumn(column.id)}
                />
              ))}
            </div>
          </div>
        </div>
      </PopoverContainer>
    </div>
  );
}
