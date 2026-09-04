import EntityListPage from "../../components/list-page/EntityListPage";
import { PAYROLL_REPORTS_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function PayrollReportsPage() {
  return <EntityListPage config={PAYROLL_REPORTS_PAGE_CONFIG} />;
}
