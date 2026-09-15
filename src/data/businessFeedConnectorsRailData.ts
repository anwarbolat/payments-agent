// MOCK DATA — replace with real API responses

import type { AgentHubFeedConnector } from "./agentHubData";
import { getAgentHubFeedConnectors } from "./agentHubData";
import { BANK_ACCOUNTS } from "./bankAccountsData";

export type BusinessFeedBankRailAccount = {
  id: string;
  name: string;
  institutionDomain: string;
};

export type BusinessFeedConnectorRailItem =
  | { kind: "service"; connector: AgentHubFeedConnector }
  | { kind: "banks"; label: string; accounts: BusinessFeedBankRailAccount[] };

/** Connected bank accounts — same set as Banking (`BANK_ACCOUNTS`). */
export function getBusinessFeedBankAccountsRail(): BusinessFeedBankRailAccount[] {
  return BANK_ACCOUNTS.map((account) => ({
    id: account.id,
    name: account.name,
    institutionDomain: account.institutionDomain,
  }));
}

/**
 * Gmail, stacked bank accounts, and HMRC — one rail row per connector type.
 */
export function getBusinessFeedConnectorsRail(): BusinessFeedConnectorRailItem[] {
  const all = getAgentHubFeedConnectors();
  const gmail = all.find((connector) => connector.id === "gmail");
  const hmrc = all.find((connector) => connector.id === "hmrc");
  const banks = getBusinessFeedBankAccountsRail();

  const items: BusinessFeedConnectorRailItem[] = [];

  if (gmail) {
    items.push({ kind: "service", connector: gmail });
  }

  if (banks.length > 0) {
    items.push({
      kind: "banks",
      label: `${banks.length} bank accounts`,
      accounts: banks,
    });
  }

  if (hmrc) {
    items.push({ kind: "service", connector: hmrc });
  }

  return items;
}

export function formatBusinessFeedConnectorsRailSummary(_connectedCount: number): string {
  return "Apps and accounts powering your business";
}
