import { useNavigate } from "react-router-dom";
import EntityListPage from "../../components/list-page/EntityListPage";
import { CUSTOMERS_PAGE_CONFIG } from "../../data/entityListPagesData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";

export default function CustomersPage() {
  const navigate = useNavigate();

  return (
    <EntityListPage
      config={CUSTOMERS_PAGE_CONFIG}
      onPrimaryAction={() => navigate(PRODUCT_SHELL_ROUTES.customersNew)}
    />
  );
}
