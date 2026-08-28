import EntityListPage from "../../components/list-page/EntityListPage";
import { PAYSLIPS_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function PayslipsPage() {
  return <EntityListPage config={PAYSLIPS_PAGE_CONFIG} />;
}
