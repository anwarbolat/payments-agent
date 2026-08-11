import { IconFilter2, IconSettings } from "@tabler/icons-react";
import Search from "carbon-react/lib/components/search";
import ShellIcon from "../product-shell/ShellIcon";

type ListPageToolbarProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchAriaLabel?: string;
  /** PROTOTYPE: filter panel not wired on this page yet */
  filterAriaLabel?: string;
  /** PROTOTYPE: column settings not wired on this page yet */
  settingsAriaLabel?: string;
};

/**
 * Search + icon actions row — matches bank transaction toolbar layout.
 * Filter and settings render as inert icon buttons when not wired to panels.
 */
export default function ListPageToolbar({
  searchQuery,
  onSearchChange,
  searchAriaLabel = "Search list",
  filterAriaLabel = "Filter list",
  settingsAriaLabel = "List settings",
}: ListPageToolbarProps) {
  return (
    <div className="list-page-toolbar" role="toolbar" aria-label="List controls">
      <Search
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        aria-label={searchAriaLabel}
        mb={0}
        maxWidth="14rem"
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
    </div>
  );
}
