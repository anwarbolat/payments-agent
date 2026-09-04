import EntityListPage from "../../components/list-page/EntityListPage";
import { PENSIONS_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function PensionsPage() {
  return <EntityListPage config={PENSIONS_PAGE_CONFIG} />;
}
