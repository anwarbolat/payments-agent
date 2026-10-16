import { useNavigate } from "react-router-dom";
import EntityListPage from "../../components/list-page/EntityListPage";
import { CUSTOMERS_PAGE_CONFIG } from "../../data/entityListPagesData";
import type { CustomerListTabId } from "../../data/customerListSummary";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import CustomerListPortfolioSummary from "./customers/CustomerListPortfolioSummary";

const PORTFOLIO_TAB_IDS = new Set(
  CUSTOMERS_PAGE_CONFIG.tabs.map((tab) => tab.id).filter((id) => id !== "all"),
);

function portfolioFilterFromTab(activeTabId: string): CustomerListTabId | null {
  if (activeTabId === "all" || !PORTFOLIO_TAB_IDS.has(activeTabId)) {
    return null;
  }
  return activeTabId as CustomerListTabId;
}

export default function CustomersPage() {
  const navigate = useNavigate();

  return (
    <EntityListPage
      config={CUSTOMERS_PAGE_CONFIG}
      useFilterSidebar
      toolbarControlSize="medium"
      tableVariant="minimal"
      onRowClick={(row) => navigate(`${PRODUCT_SHELL_ROUTES.customers}/${row.id}`)}
      onPrimaryAction={() => navigate(PRODUCT_SHELL_ROUTES.customersNew)}
      renderStatusControl={({ activeTabId, onTabChange }) => (
        <CustomerListPortfolioSummary
          activeFilter={portfolioFilterFromTab(activeTabId)}
          onFilterChange={(filter) => onTabChange(filter ?? "all")}
        />
      )}
    />
  );
}
