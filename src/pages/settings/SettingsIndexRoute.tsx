import { Navigate } from "react-router-dom";
import { usesFlatSettingsShell } from "../../data/globalNavigation";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import SettingsPage from "./SettingsPage";

/** Flat client nav opens a single settings page; other previews keep the settings IA. */
export default function SettingsIndexRoute() {
  const { audience, persona, selectedClientId } = useNavigationPreferences();

  if (usesFlatSettingsShell(audience, persona, selectedClientId)) {
    return <SettingsPage />;
  }

  return <Navigate to="/settings/preferences" replace />;
}
