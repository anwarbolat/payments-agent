import EntityListPage from "../../components/list-page/EntityListPage";
import { CUSTOMERS_PAGE_CONFIG } from "../../data/entityListPagesData";

export default function CustomersPage() {
  return <EntityListPage config={CUSTOMERS_PAGE_CONFIG} />;
}
