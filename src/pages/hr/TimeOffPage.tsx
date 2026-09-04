import EntityListPage from "../../components/list-page/EntityListPage";
import { TIME_OFF_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function TimeOffPage() {
  return <EntityListPage config={TIME_OFF_PAGE_CONFIG} />;
}
