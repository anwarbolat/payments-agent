import { BANKING_PAGES, getCombinedBankAccount } from "../../data/bankAccountsData";
import { useConnectedBankAccounts } from "../../hooks/useConnectedBankAccounts";
import BankAccountsScreen from "./BankAccountsScreen";

/**
 * Transactions landing — one stream across every connected account.
 * Uses the same tabbed shell and transaction workflow as individual accounts
 * so Match / Create / Post / Undo stay consistent as the prototype evolves.
 */
export default function BankAccountsPage() {
  const { accounts } = useConnectedBankAccounts();
  const combinedAccount = getCombinedBankAccount(accounts);

  return (
    <BankAccountsScreen
      title={BANKING_PAGES.transactionsTitle}
      account={combinedAccount}
    />
  );
}
