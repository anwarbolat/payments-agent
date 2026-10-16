import { IconFilter2, IconSettings } from "@tabler/icons-react";
import type { ReactNode } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../product-shell/ShellIcon";
import ListPageToolbarIconActions from "./ListPageToolbarIconActions";
import ToolbarSearchField from "../toolbar/ToolbarSearchField";

type ListPageToolbarProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  /** Search field and filter button — Customers/Invoices use medium (~40px). */
  controlSize?: "small" | "medium";
  searchAriaLabel?: string;
  filterLabel?: string;
  /** Optional callback lets a page wire its own filter behavior. */
  filterAriaLabel?: string;
  settingsAriaLabel?: string;
  filterPressed?: boolean;
  onFilterClick?: () => void;
  exportTooltipLabel?: string;
  exportAriaLabel?: string;
  onExportClick?: () => void;
  /** When set, replaces the inert settings button (e.g. column hide/show). */
  settings?: ReactNode;
};

/**
 * Search + filter + settings row — search and filter on the left, settings on the right.
 */
export default function ListPageToolbar({
  searchQuery,
  onSearchChange,
  controlSize = "small",
  searchAriaLabel = "Search list",
  filterLabel = "Filter",
  filterAriaLabel = "Filter list",
  settingsAriaLabel = "List settings",
  filterPressed,
  onFilterClick,
  exportTooltipLabel,
  exportAriaLabel,
  onExportClick,
  settings,
}: ListPageToolbarProps) {
  const showExport =
    exportTooltipLabel && exportAriaLabel && onExportClick;
  return (
    <div className="list-page-toolbar" role="toolbar" aria-label="List controls">
      <div className="list-page-toolbar__search">
        <ToolbarSearchField
          value={searchQuery}
          onChange={onSearchChange}
          ariaLabel={searchAriaLabel}
          size={controlSize}
        />
      </div>

      <div className="list-page-toolbar__filter">
        <ButtonNext
          variantType="secondary"
          size={controlSize}
          mb={0}
          aria-label={filterAriaLabel}
          aria-pressed={filterPressed}
          onClick={onFilterClick ?? (() => undefined)}
        >
          <span className="list-page-toolbar__filter-icon" aria-hidden="true">
            <ShellIcon icon={IconFilter2} size={16} />
          </span>
          {filterLabel}
        </ButtonNext>
      </div>

      {showExport ? (
        <ListPageToolbarIconActions
          exportTooltipLabel={exportTooltipLabel}
          exportAriaLabel={exportAriaLabel}
          onExportClick={onExportClick}
          settings={
            settings ?? (
              <div className="list-page-toolbar__icon-action">
                <button
                  type="button"
                  className="list-page-toolbar__icon-button"
                  aria-label={settingsAriaLabel}
                  onClick={() => undefined}
                >
                  <ShellIcon icon={IconSettings} size={16} />
                </button>
              </div>
            )
          }
        />
      ) : (
        <>
          <div className="list-page-toolbar__spacer" aria-hidden="true" />
          {settings ?? (
            <div className="list-page-toolbar__icon-action">
              <button
                type="button"
                className="list-page-toolbar__icon-button"
                aria-label={settingsAriaLabel}
                onClick={() => undefined}
              >
                <ShellIcon icon={IconSettings} size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
