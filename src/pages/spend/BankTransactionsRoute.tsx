import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { useDeferredCopilotOpenFromLocation } from "../../hooks/useDeferredCopilotOpenFromLocation";
import { usesSoleTraderTransactionsExperience } from "../../utils/soleTraderExperience";
import BankAccountsPage from "./BankAccountsPage";
import SoleTraderTransactionsPage from "./SoleTraderTransactionsPage";

/** Routes `/bank/transactions` to sole-trader UI or the ai-accounting banking screen. */
export default function BankTransactionsRoute() {
  // Some CTAs open this page first, then optionally slide Copilot in via location state.
  useDeferredCopilotOpenFromLocation();

  const { persona, selectedClientId } = useNavigationPreferences();

  if (usesSoleTraderTransactionsExperience({ persona, selectedClientId })) {
    return <SoleTraderTransactionsPage />;
  }

  return <BankAccountsPage view="client" title="Transactions" />;
}
