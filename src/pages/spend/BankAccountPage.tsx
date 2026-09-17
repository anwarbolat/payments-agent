import { Navigate, useParams } from "react-router-dom";
import { getBankAccountById } from "../../data/bankAccountsData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import BankAccountsScreen from "./BankAccountsScreen";

/**
 * Transactions filtered to one connected account.
 * Opened from the account switcher on the Transactions screen.
 */
export default function BankAccountPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const account = getBankAccountById(accountId);

  if (!account) {
    return <Navigate to={PRODUCT_SHELL_ROUTES.banking} replace />;
  }

  // Same Transactions chrome as `/bank/transactions` — scoped to one connected account.
  return (
    <BankAccountsScreen
      key={account.id}
      title="Transactions"
      account={account}
      showTransactionControls
      view="client"
    />
  );
}
