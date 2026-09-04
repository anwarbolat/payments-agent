import { getCombinedBankAccount } from "../../data/bankAccountsData";
import BankAccountsScreen from "./BankAccountsScreen";

/**
 * Bank Accounts landing — one stream across every connected account.
 * Uses the same tabbed shell and transaction workflow as individual accounts
 * so Match / Create / Post / Undo stay consistent as the prototype evolves.
 */
export default function BankAccountsPage({ title }: { title?: string }) {
  const combinedAccount = getCombinedBankAccount();

  return (
    <BankAccountsScreen
      title={title ?? combinedAccount.name}
      account={combinedAccount}
    />
  );
}
