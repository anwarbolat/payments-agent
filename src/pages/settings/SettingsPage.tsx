import { useLocation } from "react-router-dom";
import { usesFlatSettingsShell } from "../../data/globalNavigation";
import { FLAT_SETTINGS_PAGE } from "../../data/settingsFlatPageData";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { getPageTitle } from "../../utils/pageTitle";
import SpendPlaceholderPage from "../spend/SpendPlaceholderPage";

/**
 * Placeholder destination for every account & settings section.
 * Keeps the settings nav fully clickable while individual panels are prototyped.
 */
export default function SettingsPage() {
  const { pathname } = useLocation();
  const { audience, persona, selectedClientId } = useNavigationPreferences();

  if (usesFlatSettingsShell(audience, persona, selectedClientId)) {
    return (
      <SpendPlaceholderPage
        title={FLAT_SETTINGS_PAGE.title}
        description={FLAT_SETTINGS_PAGE.subtitle}
      />
    );
  }

  const title = getPageTitle(pathname);

  return (
    <SpendPlaceholderPage
      title={title}
      description={`Placeholder content for the ${title} settings. Use this shell to prototype the panel layout.`}
    />
  );
}
