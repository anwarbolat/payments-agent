import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { isAccountantGlobalV2Home } from "../../data/globalNavigation";
import BusinessFeed from "./BusinessFeed";
import AccountantFeed from "../accountant/AccountantFeed";

/**
 * Home route — accountant practice feed vs business-owner feed (uifork v1/v2).
 */
export default function ProductHome() {
  const { mode, audience } = useNavigationPreferences();

  if (isAccountantGlobalV2Home({ mode, audience })) {
    return <AccountantFeed />;
  }

  return <BusinessFeed />;
}
