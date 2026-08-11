import { Navigate, useParams } from "react-router-dom";
import { getBankAccountById } from "../../data/bankAccountsData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import BankAccountsScreen from "./BankAccountsScreen";

/**
 * Bank account detail — blank tabbed shell for a connected account.
 * Opened from the Bank Accounts submenu in the product sidebar.
 */
export default function BankAccountPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const account = getBankAccountById(accountId);

  if (!account) {
    return <Navigate to={PRODUCT_SHELL_ROUTES.banking} replace />;
  }

  // Same screen as the all-accounts landing — only the account payload differs.
  return <BankAccountsScreen key={account.id} title={account.name} account={account} />;
}
