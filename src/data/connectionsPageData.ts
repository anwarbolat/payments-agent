// MOCK DATA — replace with real API responses

import {
  getAgentHubFeedConnectors,
  type AgentHubFeedConnector,
} from "./agentHubData";
import { BANK_ACCOUNTS, type BankAccountDetail } from "./bankAccountsData";

export type ConnectionsPageItem =
  | { kind: "service"; connector: AgentHubFeedConnector }
  | { kind: "bank"; account: BankAccountDetail };

/** Detail line for a connected bank account — matches Banking account subtitle fields. */
export function formatBankConnectionDetail(account: BankAccountDetail): string {
  return [
    account.accountNumber ? `Account ${account.accountNumber}` : null,
    account.sortCode ? `Sort code ${account.sortCode}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Connections settings list — same connectors as the Business feed header stack.
 */
export function getConnectionsPageItems(): ConnectionsPageItem[] {
  const items: ConnectionsPageItem[] = [];

  getAgentHubFeedConnectors().forEach((connector) => {
    if (connector.institutionDomain) {
      const account = BANK_ACCOUNTS.find((item) => item.id === connector.id);
      if (account) items.push({ kind: "bank", account });
      return;
    }

    items.push({ kind: "service", connector });
  });

  return items;
}
