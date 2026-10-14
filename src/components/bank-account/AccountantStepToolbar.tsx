import type { ReactNode } from "react";
import { IconFilter2 } from "@tabler/icons-react";
import Button from "carbon-react/lib/components/button";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Icon from "carbon-react/lib/components/icon";
import IconButton from "carbon-react/lib/components/icon-button";
import MultiActionButton from "carbon-react/lib/components/multi-action-button";
import Textbox from "carbon-react/lib/components/textbox";
import { Tile } from "carbon-react/lib/components/tile";
import ShellIcon from "../product-shell/ShellIcon";

export const ACCOUNTANT_STEP_SORT_OPTIONS = [
  { value: "date-desc", text: "Date (newest first)" },
  { value: "date-asc", text: "Date (oldest first)" },
  { value: "amount-desc", text: "Amount (highest first)" },
  { value: "amount-asc", text: "Amount (lowest first)" },
] as const;

export type AccountantStepSort = (typeof ACCOUNTANT_STEP_SORT_OPTIONS)[number]["value"];

type AccountantStepToolbarProps = {
  bulkMode: boolean;
  onBulkModeChange: (bulkMode: boolean) => void;
  searchQuery: string;
  onSearchChange: (searchQuery: string) => void;
  onOpenFilters: () => void;
  /** Tax year, period and bank account — shown in the tile, not behind Filters. */
  periodFilters?: ReactNode;
  /** The list's own split — Incomplete / Complete — leads the tile. */
  reviewStateToggle?: ReactNode;
  activeFilterCount: number;
  /** Ids in view, for "All on this page" / "All items". */
  visibleIds: readonly string[];
  allIds: readonly string[];
  selectedIds: ReadonlySet<string>;
  onSelectionChange: (ids: readonly string[]) => void;
  /** Step-specific batch action, shown first when the step offers one. */
  onMarkReviewed?: () => void;
  /** Business owners complete a transaction; accountants review it. */
  completionLabel?: string;
  /** Journals and reconciliation only mark work done — no categorising. */
  showEditActions?: boolean;
  onCategorise?: () => void;
  /** Steps that edit more than the category pass their own buttons. */
  actions?: readonly { id: string; label: string; onClick: () => void }[];
};

/**
 * Toolbar tile above an Accountant mode step table — the filter tile from the
 * sole-trader Transactions page, with the batch action tile taking its place
 * (rather than sitting beside it) while a selection is in progress.
 */
export default function AccountantStepToolbar({
  bulkMode,
  onBulkModeChange,
  searchQuery,
  onSearchChange,
  onOpenFilters,
  periodFilters,
  reviewStateToggle,
  activeFilterCount,
  visibleIds,
  allIds,
  selectedIds,
  onSelectionChange,
  onMarkReviewed,
  completionLabel = "Mark as complete",
  showEditActions = true,
  onCategorise,
  actions,
}: AccountantStepToolbarProps) {
  return (
    <div className="accountant-step-toolbar">
      <Tile roundness="large" p={0}>
        {bulkMode ? (
          <div className="accountant-step-toolbar__bulkbar">
            <span className="accountant-step-toolbar__bulkbar-count">
              {selectedIds.size} of {allIds.length} transactions selected
            </span>

            <MultiActionButton text="Select items" buttonType="secondary" size="small" mb={0}>
              <Button onClick={() => onSelectionChange(visibleIds)}>
                All on this page ({visibleIds.length})
              </Button>
              <Button onClick={() => onSelectionChange(allIds)}>
                All items ({allIds.length})
              </Button>
              <Button onClick={() => onSelectionChange([])}>Clear selection</Button>
            </MultiActionButton>

            <span className="accountant-step-toolbar__bulkbar-divider" aria-hidden />

            {actions
              ? actions.map((action) => (
                  <ButtonNext
                    key={action.id}
                    variantType="secondary"
                    size="small"
                    mb={0}
                    disabled={selectedIds.size === 0}
                    onClick={action.onClick}
                  >
                    {action.label}
                  </ButtonNext>
                ))
              : (
                <>
                  {showEditActions ? (
                    <ButtonNext
                      variantType="secondary"
                      size="small"
                      mb={0}
                      disabled={selectedIds.size === 0}
                      onClick={() => onCategorise?.()}
                    >
                      Categorise
                    </ButtonNext>
                  ) : null}

                  {onMarkReviewed ? (
                    <ButtonNext
                      variantType="secondary"
                      size="small"
                      mb={0}
                      disabled={selectedIds.size === 0}
                      onClick={onMarkReviewed}
                    >
                      {completionLabel}
                    </ButtonNext>
                  ) : null}
                </>
              )}

            {/* Leaving bulk mode isn't a bulk action, so it sits apart at the far right. */}
            <span className="accountant-step-toolbar__bulkbar-exit">
              <IconButton
                aria-label="Close bulk actions"
                onClick={() => {
                  onBulkModeChange(false);
                  onSelectionChange([]);
                }}
              >
                <Icon type="close" />
              </IconButton>
            </span>
          </div>
        ) : (
          <div className="accountant-step-toolbar__filters">
            {reviewStateToggle ? (
              <div className="accountant-step-toolbar__review-state">{reviewStateToggle}</div>
            ) : null}

            {periodFilters ? (
              <div className="accountant-step-toolbar__period">{periodFilters}</div>
            ) : null}

            <span className="accountant-step-toolbar__search">
              <Textbox
                id="accountant-step-search"
                name="accountant-step-search"
                label="Search"
                inputIcon="search"
                size="small"
                mb={0}
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
              />
            </span>

            <span className="accountant-step-toolbar__button">
              <ButtonNext
                variantType="secondary"
                size="small"
                mb={0}
                onClick={onOpenFilters}
              >
                <span className="list-page-toolbar__filter-icon" aria-hidden="true">
                  <ShellIcon icon={IconFilter2} size={16} />
                </span>
                {activeFilterCount > 0 ? `Filters (${activeFilterCount})` : "Filters"}
              </ButtonNext>
            </span>
          </div>
        )}
      </Tile>
    </div>
  );
}
