import { Navigate, useParams } from "react-router-dom";
import { BANKING_PAGES, getBankAccountById } from "../../data/bankAccountsData";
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

  // Same screen as the all-accounts landing — only the account payload differs.
  return (
    <BankAccountsScreen
      key={account.id}
      title={BANKING_PAGES.transactionsTitle}
      account={account}
    />
  );
}
