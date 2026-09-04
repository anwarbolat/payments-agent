import EntityListPage from "../../components/list-page/EntityListPage";
import { PAY_RUNS_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function PayRunsPage() {
  return <EntityListPage config={PAY_RUNS_PAGE_CONFIG} />;
}
