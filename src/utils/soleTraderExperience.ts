import { getAccountantClientNavigation } from "../data/accountantClientsData";
import type { PrototypePersona } from "../data/globalNavigation";

/** Whether the current session should use the sole-trader Transactions page (not BankAccountsScreen). */
export function usesSoleTraderTransactionsExperience({
  persona,
  selectedClientId,
}: {
  persona: PrototypePersona;
  selectedClientId: string | null;
}) {
  if (persona === "sole-trader") return true;
  return getAccountantClientNavigation(selectedClientId) === "sole-trader";
}
