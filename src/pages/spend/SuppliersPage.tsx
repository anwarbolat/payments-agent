import EntityListPage from "../../components/list-page/EntityListPage";
import { SUPPLIERS_PAGE_CONFIG } from "../../data/entityListPagesData";

export default function SuppliersPage() {
  return <EntityListPage config={SUPPLIERS_PAGE_CONFIG} />;
}
