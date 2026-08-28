import EntityListPage from "../../components/list-page/EntityListPage";
import { PERFORMANCE_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function PerformancePage() {
  return <EntityListPage config={PERFORMANCE_PAGE_CONFIG} />;
}
