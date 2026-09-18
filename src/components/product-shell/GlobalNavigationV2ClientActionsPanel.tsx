import { IconArrowLeft } from "@tabler/icons-react";
import { useLocation } from "react-router-dom";
import { getClientAccountActions } from "../../data/globalNavigation";
import { getAccountantClientPanelGroups } from "../../data/accountantClientToolsData";
import {
  ACCOUNTANT_CLIENTS_BACK_LABEL,
  getAccountantClientNavigation,
  type AccountantClient,
} from "../../data/accountantClientsData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import GlobalNavigationV2PanelList from "./GlobalNavigationV2PanelList";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2ClientActionsPanelProps = {
  client: AccountantClient;
  disabled?: boolean;
  onBack: () => void;
};

/** Account actions for a selected client — Accountant V2 Clients drill-down. */
export default function GlobalNavigationV2ClientActionsPanel({
  client,
  disabled = false,
  onBack,
}: GlobalNavigationV2ClientActionsPanelProps) {
  const { pathname } = useLocation();
  const { dismissChatIfOpen } = useAskSageCopilot();

  const handleBack = () => {
    dismissChatIfOpen();
    onBack();
  };

  return (
    <div className="global-navigation-v2__client-actions">
      <header className="global-navigation-v2__client-context">
        <button
          type="button"
          className="global-navigation-v2__client-context-back"
          onClick={handleBack}
          disabled={disabled}
        >
          <ShellIcon icon={IconArrowLeft} size={14} />
          {ACCOUNTANT_CLIENTS_BACK_LABEL}
        </button>
        <p className="global-navigation-v2__client-context-name">{client.name}</p>
      </header>

      <GlobalNavigationV2PanelList
        groups={getAccountantClientPanelGroups(
          getClientAccountActions(getAccountantClientNavigation(client.id)),
          getAccountantClientNavigation(client.id),
        )}
        ariaLabel={`Account actions for ${client.name}`}
        pathname={pathname}
        onNavNavigate={dismissChatIfOpen}
      />
    </div>
  );
}
