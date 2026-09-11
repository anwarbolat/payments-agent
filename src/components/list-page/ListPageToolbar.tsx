import { IconFilter2, IconSettings } from "@tabler/icons-react";
import type { ReactNode } from "react";
import ExpandableToolbarSearch from "../toolbar/ExpandableToolbarSearch";
import ShellIcon from "../product-shell/ShellIcon";

type ListPageToolbarProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchAriaLabel?: string;
  /** PROTOTYPE: filter panel not wired on this page yet */
  filterAriaLabel?: string;
  settingsAriaLabel?: string;
  /** When set, replaces the inert settings button (e.g. column hide/show). */
  settings?: ReactNode;
};

/**
 * Search + icon actions row — matches bank transaction toolbar layout.
 * Filter renders as an inert icon button until a panel is wired.
 */
export default function ListPageToolbar({
  searchQuery,
  onSearchChange,
  searchAriaLabel = "Search list",
  filterAriaLabel = "Filter list",
  settingsAriaLabel = "List settings",
  settings,
}: ListPageToolbarProps) {
  return (
    <div className="list-page-toolbar" role="toolbar" aria-label="List controls">
      <ExpandableToolbarSearch
        value={searchQuery}
        onChange={onSearchChange}
        ariaLabel={searchAriaLabel}
      />

      <div className="list-page-toolbar__icon-action">
        <button
          type="button"
          className="list-page-toolbar__icon-button"
          aria-label={filterAriaLabel}
          // PROTOTYPE: filter panel not implemented on this page
          onClick={() => undefined}
        >
          <ShellIcon icon={IconFilter2} size={16} />
        </button>
      </div>

      {settings ?? (
        <div className="list-page-toolbar__icon-action">
          <button
            type="button"
            className="list-page-toolbar__icon-button"
            aria-label={settingsAriaLabel}
            // PROTOTYPE: table settings not implemented on this page
            onClick={() => undefined}
          >
            <ShellIcon icon={IconSettings} size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
