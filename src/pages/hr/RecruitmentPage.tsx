import EntityListPage from "../../components/list-page/EntityListPage";
import { RECRUITMENT_PAGE_CONFIG } from "../../data/payrollHrPagesData";

export default function RecruitmentPage() {
  return <EntityListPage config={RECRUITMENT_PAGE_CONFIG} />;
}
