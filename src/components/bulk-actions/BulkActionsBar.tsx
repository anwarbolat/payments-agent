import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import BatchSelection from "carbon-react/lib/components/batch-selection";
import ButtonNext from "carbon-react/lib/components/button/__next__";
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
  onClick: () => void;
};

export type BulkEditField = {
  id: string;
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
};

type BulkActionsBarProps = {
  actions: BulkAction[];
  editFields?: BulkEditField[];
  editDescription?: string;
  editActionLabel?: string;
  editActionDisabled?: boolean;
  onApplyEdits?: () => void;
  selectedCount: number;
  totalCount: number;
  onClose: () => void;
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
  editDescription,
  editActionLabel = "Apply changes",
  editActionDisabled = false,
  onApplyEdits,
  selectedCount,
  totalCount,
  onClose,
}: BulkActionsBarProps) {
  const actionDisabled = selectedCount === 0;
  const selectionLabel = `${selectedCount} of ${totalCount} transactions selected`;

  return (
    <div className="bulk-actions-bar" aria-label="Bulk actions">
      <BatchSelection colorTheme="white" selectedCount={selectedCount}>
        <div className="bulk-actions-bar__content">
          <div className="bulk-actions-bar__summary" aria-live="polite">
            <span className="bulk-actions-bar__count">{selectionLabel}</span>
            {editDescription ? (
              <span className="bulk-actions-bar__edit-description">{editDescription}</span>
            ) : null}
          </div>

          {editFields.length ? (
            <div className="bulk-actions-bar__edit" aria-label="Edit selected transactions">
              <div className="bulk-actions-bar__fields">
                {editFields.map((field) => (
                  <div key={field.id} className="bulk-actions-bar__field">
                    <FilterableSelect
                      label={field.label}
                      aria-label={`${field.label} for selected transactions`}
                      size="small"
                      placeholder={`Select ${field.label.toLowerCase()}`}
                      value={field.value}
                      onChange={(event) => field.onChange(event.target.value)}
                    >
                      {field.options.map((option) => (
                        <Option key={option} text={option} value={option} />
                      ))}
                    </FilterableSelect>
                  </div>
                ))}
                {onApplyEdits ? (
                  <ButtonNext
                    type="button"
                    className="bulk-actions-bar__apply"
                    size="small"
                    variant="default"
                    variantType="secondary"
                    disabled={editActionDisabled}
                    onClick={onApplyEdits}
                  >
                    {editActionLabel}
                  </ButtonNext>
                ) : null}
              </div>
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
                disabled={actionDisabled}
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
                <ActionPopoverItem key={action.id} onClick={action.onClick}>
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
    </div>
  );
}
