import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import BatchSelection from "carbon-react/lib/components/batch-selection";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import { FilterableSelect, Option } from "carbon-react/lib/components/select";
import {
  IconChevronDown,
  IconX,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import "./bulk-actions.css";

export type BulkAction = {
  id: string;
  label: string;
  icon?: TablerIcon;
  variantType: "primary" | "secondary";
  disabled?: boolean;
  onClick: () => void;
};

export type BulkEditField = {
  id: string;
  label: string;
  value: string;
  options: readonly string[];
  /** Renames the options without changing what they set — a nominal code, say. */
  optionLabel?: (option: string) => string;
  onChange: (value: string) => void;
};

type BulkActionsBarProps = {
  actions: BulkAction[];
  editFields?: BulkEditField[];
  allItemsSelected: boolean;
  allPageItemsSelected: boolean;
  hasPagination: boolean;
  pageItemCount: number;
  selectedCount: number;
  totalCount: number;
  onClearSelection: () => void;
  onClose: () => void;
  onSelectAllItems: () => void;
  onSelectPageItems: () => void;
};

function menuLabel(icon: TablerIcon | undefined, label: string) {
  return (
    <span className="bulk-actions-bar__menu-item">
      {icon ? <ShellIcon icon={icon} size={16} /> : null}
      {label}
    </span>
  ) as unknown as string;
}

/**
 * Reusable Sage bulk-actions pattern.
 * Carbon mapping: BatchSelection supplies the shared interaction container;
 * Carbon buttons, checkbox and ActionPopover supply its controls and focus states.
 */
export default function BulkActionsBar({
  actions,
  editFields = [],
  allItemsSelected,
  allPageItemsSelected,
  hasPagination,
  pageItemCount,
  selectedCount,
  totalCount,
  onClearSelection,
  onClose,
  onSelectAllItems,
  onSelectPageItems,
}: BulkActionsBarProps) {
  const actionDisabled = selectedCount === 0;
  const selectionLabel = `${selectedCount} of ${totalCount} items selected`;

  return (
    <div className="bulk-actions-bar" aria-label="Bulk actions">
      <BatchSelection colorTheme="white" selectedCount={selectedCount}>
        <div className="bulk-actions-bar__content">
          <span className="bulk-actions-bar__count" aria-live="polite">
            {selectionLabel}
          </span>

          <div className="bulk-actions-bar__selection">
            {hasPagination ? (
              <ActionPopover
                aria-label="Select transactions"
                renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
                  const {
                    "aria-expanded": ariaExpanded,
                    "aria-haspopup": ariaHasPopup,
                    ...restAria
                  } = ariaAttributes;

                  return (
                    <button
                      type="button"
                      className="bulk-actions-bar__menu-button"
                      tabIndex={tabIndex}
                      data-element={dataElement}
                      aria-haspopup={ariaHasPopup as "true"}
                      aria-expanded={ariaExpanded === "true"}
                      {...restAria}
                    >
                      Select items
                      <ShellIcon icon={IconChevronDown} size={16} />
                    </button>
                  );
                }}
              >
                <ActionPopoverItem onClick={onSelectPageItems}>
                  {`All in this page (${pageItemCount})`}
                </ActionPopoverItem>
                <ActionPopoverItem onClick={onSelectAllItems}>
                  {`All items (${totalCount})`}
                </ActionPopoverItem>
                <ActionPopoverItem disabled={selectedCount === 0} onClick={onClearSelection}>
                  Clear selection
                </ActionPopoverItem>
              </ActionPopover>
            ) : (
              <Checkbox
                checked={allItemsSelected}
                label={allItemsSelected ? "Deselect all" : "Select all"}
                labelInline
                onChange={(event) => {
                  if (event.target.checked) onSelectAllItems();
                  else onClearSelection();
                }}
              />
            )}
          </div>

          {editFields.length ? (
            <div className="bulk-actions-bar__fields" aria-label="Edit selected transactions">
              {editFields.map((field) => (
                <div key={field.id} className="bulk-actions-bar__field">
                  <FilterableSelect
                    label={field.label}
                    aria-label={`${field.label} for selected transactions`}
                    listPlacement="bottom-start"
                    size="small"
                    placeholder={`Select ${field.label.toLowerCase()}`}
                    value={field.value}
                    onChange={(event) => field.onChange(event.target.value)}
                  >
                    {field.options.map((option) => (
                      <Option
                        key={option}
                        text={field.optionLabel?.(option) ?? option}
                        value={option}
                      />
                    ))}
                  </FilterableSelect>
                </div>
              ))}
            </div>
          ) : null}

          <div className="bulk-actions-bar__desktop-actions" aria-label="Available actions">
            {actions.map((action) => (
              <ButtonNext
                key={action.id}
                type="button"
                size="small"
                variant="default"
                variantType={action.variantType}
                disabled={actionDisabled || action.disabled}
                onClick={action.onClick}
              >
                <span className="bulk-actions-bar__button-label">
                  {action.icon ? <ShellIcon icon={action.icon} size={16} /> : null}
                  {action.label}
                </span>
              </ButtonNext>
            ))}
          </div>

          <div className="bulk-actions-bar__mobile-actions">
            <ActionPopover
              aria-label="Transaction actions"
              rightAlignMenu
              renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
                const {
                  "aria-expanded": ariaExpanded,
                  "aria-haspopup": ariaHasPopup,
                  ...restAria
                } = ariaAttributes;

                return (
                  <button
                    type="button"
                    className="bulk-actions-bar__actions-button"
                    disabled={actionDisabled}
                    tabIndex={tabIndex}
                    data-element={dataElement}
                    aria-haspopup={ariaHasPopup as "true"}
                    aria-expanded={ariaExpanded === "true"}
                    {...restAria}
                  >
                    Actions
                    <ShellIcon icon={IconChevronDown} size={16} />
                  </button>
                );
              }}
            >
              {actions.map((action) => (
                <ActionPopoverItem
                  key={action.id}
                  disabled={actionDisabled || action.disabled}
                  onClick={action.onClick}
                >
                  {menuLabel(action.icon, action.label)}
                </ActionPopoverItem>
              ))}
            </ActionPopover>
          </div>

          <button
            type="button"
            className="bulk-actions-bar__close"
            aria-label="Clear selection"
            onClick={onClose}
          >
            <ShellIcon icon={IconX} size={16} />
          </button>
        </div>
      </BatchSelection>
      <span className="bulk-actions-bar__page-selection-status" aria-live="polite">
        {allPageItemsSelected && !allItemsSelected
          ? `All ${pageItemCount} items on this page are selected.`
          : ""}
      </span>
    </div>
  );
}
