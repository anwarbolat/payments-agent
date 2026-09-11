import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import EntityListPage from "../../components/list-page/EntityListPage";
import { isAccountantClientListView } from "../../data/accountantPracticeClientsData";
import { getClientsPageConfig } from "../../data/clientsPageData";
import type { EntityListRow } from "../../data/entityListPagesData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";

/**
 * Practice client list — same title, tab bar, and table frame as Invoices.
 * Table columns follow the Periodic Data Review client list content, not its tile layout.
 */
export default function ClientsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { dismissChatIfOpen } = useAskSageCopilot();
  const { setSelectedAppId, setSelectedClientId } = useNavigationPreferences();
  const viewParam = searchParams.get("view");
  const folderId = searchParams.get("folder") ?? undefined;
  const view = isAccountantClientListView(viewParam) ? viewParam : undefined;
  const config = useMemo(() => getClientsPageConfig(view, folderId), [view, folderId]);

  const openClient = (row: EntityListRow) => {
    if (!row.clickable) return;
    dismissChatIfOpen();
    setSelectedAppId("client-management");
    setSelectedClientId(row.id);
    navigate(PRODUCT_SHELL_ROUTES.bankTransactions);
  };

  return <EntityListPage config={config} onRowClick={openClient} />;
}
