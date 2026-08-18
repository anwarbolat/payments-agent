import EntityListPage from "../../components/list-page/EntityListPage";
import { EMPLOYEES_PAGE_CONFIG } from "../../data/entityListPagesData";

export default function EmployeesPage() {
  return <EntityListPage config={EMPLOYEES_PAGE_CONFIG} />;
}
