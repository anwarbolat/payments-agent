import { getAccountantClientNavigation } from "../data/accountantClientsData";
import type { NavigationAudience, PrototypePersona } from "../data/globalNavigation";

/** Whether the current session should use the sole-trader Transactions page (not BankAccountsScreen). */
export function usesSoleTraderTransactionsExperience({
  persona,
  selectedClientId,
}: {
  persona: PrototypePersona;
  selectedClientId: string | null;
}) {
  if (persona === "sole-trader" || persona === "new-product") return true;
  return getAccountantClientNavigation(selectedClientId) === "sole-trader";
}

/** Accountant V2 — a sole-trader client is open in the Clients panel (flat client nav). */
export function isAccountantSoleTraderClientBooks({
  audience,
  selectedClientId,
}: {
  audience: NavigationAudience;
  selectedClientId: string | null;
}): boolean {
  return (
    audience === "accountant" &&
    Boolean(selectedClientId) &&
    getAccountantClientNavigation(selectedClientId) === "sole-trader"
  );
}
