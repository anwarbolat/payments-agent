import { isFlatBusinessOwnerNavigation } from "../../data/globalNavigation";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import WelcomeGettingStartedPage from "../welcome/WelcomeGettingStartedPage";
import "./setup-guide-page.css";

/** Setup guide — full getting started for legacy previews; blank shell for flat nav. */
export default function SetupGuidePage() {
  const { audience, persona } = useNavigationPreferences();

  if (isFlatBusinessOwnerNavigation(audience, persona)) {
    return <div className="product-shell-page setup-guide-page setup-guide-page--blank" />;
  }

  return <WelcomeGettingStartedPage />;
}
