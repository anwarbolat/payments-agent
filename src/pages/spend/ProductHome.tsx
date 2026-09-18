import { Navigate } from "react-router-dom";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { isAccountantGlobalV2Home } from "../../data/globalNavigation";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { isAccountantSoleTraderClientBooks } from "../../utils/soleTraderExperience";
import ClientBooksHomePage from "../accountant/ClientBooksHomePage";
import BusinessFeedV2 from "./BusinessFeed.v2";

/** Home route — practice list, client books placeholder, or business-owner feed. */
export default function ProductHome() {
  const { mode, audience, selectedClientId } = useNavigationPreferences();

  if (isAccountantSoleTraderClientBooks({ audience, selectedClientId })) {
    return <ClientBooksHomePage />;
  }

  if (isAccountantGlobalV2Home({ mode, audience })) {
    return <Navigate to={PRODUCT_SHELL_ROUTES.clients} replace />;
  }

  return <BusinessFeedV2 />;
}
