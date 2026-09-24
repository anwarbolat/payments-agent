import { useLocation } from "react-router-dom";
import { usesFlatSettingsShell } from "../../data/globalNavigation";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { getPageTitle } from "../../utils/pageTitle";
import SpendPlaceholderPage from "../spend/SpendPlaceholderPage";
import AccountingSettingsSpikePage from "./AccountingSettingsSpikePage";
import NavigationSettingsPage from "./NavigationSettingsPage";

const NAVIGATION_SETTINGS_PATH = "/settings/navigation";

/**
 * Settings destinations.
 * Flat nav (Accounting Transformation / sole-trader client) opens the Real spike page.
 * Other settings routes remain placeholders until prototyped.
 */
export default function SettingsPage() {
  const { pathname } = useLocation();
  const { audience, persona, selectedClientId } = useNavigationPreferences();

  if (
    pathname === NAVIGATION_SETTINGS_PATH ||
    pathname.startsWith(`${NAVIGATION_SETTINGS_PATH}/`)
  ) {
    return <NavigationSettingsPage />;
  }

  if (usesFlatSettingsShell(audience, persona, selectedClientId)) {
    return <AccountingSettingsSpikePage />;
  }

  const title = getPageTitle(pathname);

  return (
    <SpendPlaceholderPage
      title={title}
      description={`Placeholder content for the ${title} settings. Use this shell to prototype the panel layout.`}
    />
  );
}
