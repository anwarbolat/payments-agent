import { useLocation } from "react-router-dom";
import { getAccountantClientToolLabel } from "../../data/accountantClientToolsData";
import { getPageTitle } from "../../utils/pageTitle";
import SpendPlaceholderPage from "../spend/SpendPlaceholderPage";

/**
 * Placeholder destinations for Accountant client tools in Global Navigation V2.
 * PROTOTYPE: replace with real client-scoped tool flows.
 */
export default function AccountantToolPlaceholderPage() {
  const { pathname } = useLocation();
  const title = getAccountantClientToolLabel(pathname) ?? getPageTitle(pathname);

  return (
    <SpendPlaceholderPage
      title={title}
      description={`Placeholder for ${title}. This tool opens in the context of the selected client in Accountant navigation.`}
    />
  );
}
