import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { isAccountantGlobalV2Home } from "../../data/globalNavigation";
import BusinessFeedV2 from "./BusinessFeed.v2";
import AccountantFeed from "../accountant/AccountantFeed";

/** Home route — accountant practice feed vs business-owner customisable canvas (feed v2). */
export default function ProductHome() {
  const { mode, audience } = useNavigationPreferences();

  if (isAccountantGlobalV2Home({ mode, audience })) {
    return <AccountantFeed />;
  }

  return <BusinessFeedV2 />;
}
