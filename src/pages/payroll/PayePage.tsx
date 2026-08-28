import EntityListPage from "../../components/list-page/EntityListPage";
import { PAYE_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function PayePage() {
  return <EntityListPage config={PAYE_PAGE_CONFIG} />;
}
