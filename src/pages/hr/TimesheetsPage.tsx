import EntityListPage from "../../components/list-page/EntityListPage";
import { TIMESHEETS_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function TimesheetsPage() {
  return <EntityListPage config={TIMESHEETS_PAGE_CONFIG} />;
}
