import EntityListPage from "../../components/list-page/EntityListPage";
import { HR_DOCUMENTS_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function HrDocumentsPage() {
  return <EntityListPage config={HR_DOCUMENTS_PAGE_CONFIG} />;
}
