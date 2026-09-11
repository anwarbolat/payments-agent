import { useMemo, useState } from "react";
import { IconPlus, IconSearch, IconStar, IconStarFilled } from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";
import {
  ACCOUNTANT_CLIENTS,
  ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY,
  ACCOUNTANT_CLIENTS_ADD_LABEL,
  findAccountantClient,
  type AccountantClient,
} from "../../data/accountantClientsData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import GlobalNavigationV2ClientActionsPanel from "./GlobalNavigationV2ClientActionsPanel";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2ClientsPanelProps = {
  disabled?: boolean;
};

function ClientRow({
  client,
  isActive,
  isStarred,
  disabled,
  onSelect,
  onToggleStar,
}: {
  client: AccountantClient;
  isActive: boolean;
  isStarred: boolean;
  disabled?: boolean;
  onSelect: (clientId: string) => void;
  onToggleStar: (clientId: string) => void;
}) {
  const starLabel = isStarred ? `Unstar ${client.name}` : `Star ${client.name}`;

  return (
    <li
      className={`global-navigation-v2__client-row${
        isActive ? " global-navigation-v2__client-row--active" : ""
      }`}
    >
      <button
        type="button"
        className="global-navigation-v2__client-item"
        aria-current={isActive ? "true" : undefined}
        disabled={disabled}
        onClick={() => onSelect(client.id)}
      >
        <span className="global-navigation-v2__client-name">{client.name}</span>
      </button>
      <button
        type="button"
        className={`global-navigation-v2__client-star${
          isStarred ? " global-navigation-v2__client-star--starred" : ""
        }`}
        aria-label={starLabel}
        aria-pressed={isStarred}
        disabled={disabled}
        onClick={(event) => {
          event.stopPropagation();
          onToggleStar(client.id);
        }}
      >
        <ShellIcon icon={isStarred ? IconStarFilled : IconStar} size={16} />
      </button>
    </li>
  );
}

/** Clients panel for Global Navigation V2 — Accountant preview only. */
export default function GlobalNavigationV2ClientsPanel({
  disabled = false,
}: GlobalNavigationV2ClientsPanelProps) {
  const navigate = useNavigate();
  const { dismissChatIfOpen } = useAskSageCopilot();
  const { selectedClientId, setSelectedClientId, clearSelectedClient, setSelectedAppId } =
    useNavigationPreferences();
  const [starredClientIds, setStarredClientIds] = useState<ReadonlySet<string>>(() => new Set());
  const selectedClient = selectedClientId ? findAccountantClient(selectedClientId) : undefined;

  const starredClients = useMemo(
    () => ACCOUNTANT_CLIENTS.filter((client) => starredClientIds.has(client.id)),
    [starredClientIds],
  );

  const allClients = useMemo(
    () => ACCOUNTANT_CLIENTS.filter((client) => !starredClientIds.has(client.id)),
    [starredClientIds],
  );

  const toggleStar = (clientId: string) => {
    setStarredClientIds((previous) => {
      const next = new Set(previous);
      if (next.has(clientId)) {
        next.delete(clientId);
      } else {
        next.add(clientId);
      }
      return next;
    });
  };

  const selectClient = (clientId: string) => {
    dismissChatIfOpen();
    setSelectedAppId("client-management");
    setSelectedClientId(clientId);
    // A client opens on their transactions — Banking or Transactions, same route.
    navigate(PRODUCT_SHELL_ROUTES.bankTransactions);
  };

  const handleBackToClients = () => {
    clearSelectedClient();
  };

  if (selectedClient) {
    return (
      <GlobalNavigationV2ClientActionsPanel
        client={selectedClient}
        disabled={disabled}
        onBack={handleBackToClients}
      />
    );
  }

  return (
    <div className="global-navigation-v2__nav global-navigation-v2__clients">
      <section
        className="global-navigation-v2__clients-section"
        aria-labelledby="global-navigation-v2-starred-clients-heading"
      >
        <p id="global-navigation-v2-starred-clients-heading" className="global-navigation-v2__parent-label">
          Starred clients
        </p>
        {starredClients.length === 0 ? (
          <p className="global-navigation-v2__clients-empty">{ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY}</p>
        ) : (
          <ul className="global-navigation-v2__clients-list">
            {starredClients.map((client) => (
              <ClientRow
                key={client.id}
                client={client}
                isActive={false}
                isStarred
                disabled={disabled}
                onSelect={selectClient}
                onToggleStar={toggleStar}
              />
            ))}
          </ul>
        )}
      </section>

      <section
        className="global-navigation-v2__clients-section"
        aria-labelledby="global-navigation-v2-all-clients-heading"
      >
        <div className="global-navigation-v2__clients-heading-row">
          <p id="global-navigation-v2-all-clients-heading" className="global-navigation-v2__parent-label">
            All clients
          </p>
          <div className="global-navigation-v2__clients-heading-actions">
            <button
              type="button"
              className="global-navigation-v2__clients-heading-action"
              aria-label={ACCOUNTANT_CLIENTS_ADD_LABEL}
              disabled={disabled}
            >
              <ShellIcon icon={IconPlus} size={16} />
            </button>
            <button
              type="button"
              className="global-navigation-v2__clients-heading-action"
              aria-label="Search clients"
              disabled={disabled}
            >
              <ShellIcon icon={IconSearch} size={16} />
            </button>
          </div>
        </div>
        <ul className="global-navigation-v2__clients-list">
          {allClients.map((client) => (
            <ClientRow
              key={client.id}
              client={client}
              isActive={false}
              isStarred={false}
              disabled={disabled}
              onSelect={selectClient}
              onToggleStar={toggleStar}
            />
          ))}
        </ul>
      </section>
    </div>
  );
}
