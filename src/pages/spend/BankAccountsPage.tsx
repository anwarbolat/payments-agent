import { getCombinedBankAccount } from "../../data/bankAccountsData";
import { getAccountantClientNavigation } from "../../data/accountantClientsData";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import BankAccountsScreen from "./BankAccountsScreen";

/**
 * Bank Accounts landing — one stream across every connected account.
 * Uses the same tabbed shell and transaction workflow as individual accounts
 * so Match / Create / Post / Undo stay consistent as the prototype evolves.
 */
export default function BankAccountsPage({
  title,
  view = "client",
}: {
  title?: string;
  /** Review opens the accountant's steps; Banking opens the client's table. */
  view?: "accountant" | "client";
}) {
  const combinedAccount = getCombinedBankAccount();
  const { persona, selectedClientId } = useNavigationPreferences();

  /**
   * The feed is called Banking in the New Product IA and Transactions in the
   * sole trader one, so the page takes the name its own navigation uses.
   */
  const feedTitle =
    persona === "sole-trader" || getAccountantClientNavigation(selectedClientId) === "sole-trader"
      ? "Transactions"
      : "Banking";

  return (
    <BankAccountsScreen
      title={title ?? (view === "client" ? feedTitle : combinedAccount.name)}
      account={combinedAccount}
      showTransactionControls
      view={view}
    />
  );
}
