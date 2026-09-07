import { useLocation } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { getAccountantClientToolLabel } from "../../data/accountantClientToolsData";
import { getPageTitle } from "../../utils/pageTitle";
import "../settings/settings-page.css";

/**
 * Placeholder destinations for Accountant client tools in Global Navigation V2.
 * PROTOTYPE: replace with real client-scoped tool flows.
 */
export default function AccountantToolPlaceholderPage() {
  const { pathname } = useLocation();
  const title = getAccountantClientToolLabel(pathname) ?? getPageTitle(pathname);

  return (
    <div className="product-shell-page settings-page settings-page--placeholder">
      <div className="settings-page__placeholder-content">
        <Typography variant="h1" as="h1" mb={1}>
          {title}
        </Typography>
        <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
          Placeholder for {title}. This tool opens in the context of the selected client in
          Accountant navigation.
        </Typography>
      </div>
    </div>
  );
}
