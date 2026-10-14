import Sidebar from "carbon-react/lib/components/sidebar";
import "./list-page-filter-sidebar.css";

type ListPageFilterSidebarProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name for the panel (e.g. "Invoice filters"). */
  ariaLabel?: string;
};

/**
 * Right-hand filter panel — same Carbon Sidebar pattern as banking transactions.
 * PROTOTYPE: empty body until filter fields are designed for each list.
 */
export default function ListPageFilterSidebar({
  open,
  onClose,
  ariaLabel = "Filters",
}: ListPageFilterSidebarProps) {
  return (
    <Sidebar
      open={open}
      onCancel={onClose}
      position="right"
      size="medium-small"
      header={<h2 className="list-page-filter-sidebar__title">Filters</h2>}
      aria-label={ariaLabel}
    >
      <div className="list-page-filter-sidebar" />
    </Sidebar>
  );
}
