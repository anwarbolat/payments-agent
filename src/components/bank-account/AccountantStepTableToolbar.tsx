import { IconFilter2 } from "@tabler/icons-react";
import ExpandableToolbarSearch from "../toolbar/ExpandableToolbarSearch";
import ShellIcon from "../product-shell/ShellIcon";
import AccountantStepColumnSettings from "./AccountantStepColumnSettings";
import type {
  BankTransactionColumnId,
  BankTransactionColumnOption,
} from "./bankTransactionColumns";

type AccountantStepTableToolbarProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
  columnOptions: readonly BankTransactionColumnOption[];
  hiddenColumns: ReadonlySet<BankTransactionColumnId>;
  onHiddenColumnsChange: (hiddenColumns: ReadonlySet<BankTransactionColumnId>) => void;
};

/** Search, filters and column settings for Accountant mode step tables. */
export default function AccountantStepTableToolbar({
  searchQuery,
  onSearchChange,
  onOpenFilters,
  activeFilterCount,
  columnOptions,
  hiddenColumns,
  onHiddenColumnsChange,
}: AccountantStepTableToolbarProps) {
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
          activeFilterCount > 0 ? "bank-transactions-toolbar__filter--active" : "",
        ].filter(Boolean).join(" ")}
      >
        <button
          type="button"
          className="bank-transactions-toolbar__filter-button"
          aria-label={activeFilterCount > 0
            ? `Filter transactions, ${activeFilterCount} filter groups applied`
            : "Filter transactions"}
          onClick={onOpenFilters}
        >
          <ShellIcon icon={IconFilter2} size={16} />
        </button>
      </div>

      <AccountantStepColumnSettings
        options={columnOptions}
        hiddenColumns={hiddenColumns}
        onHiddenColumnsChange={onHiddenColumnsChange}
      />
    </div>
  );
}
