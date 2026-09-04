import EntityListPage from "../../components/list-page/EntityListPage";
import { EXPENSES_PAGE_CONFIG } from "../../data/entityListPagesData";

export default function ExpensesPage() {
  return <EntityListPage config={EXPENSES_PAGE_CONFIG} />;
}
