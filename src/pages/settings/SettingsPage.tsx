import { useLocation } from "react-router-dom";
import { getPageTitle } from "../../utils/pageTitle";
import "./settings-page.css";

/**
 * Blank canvas for settings sections not yet prototyped.
 * Keeps the settings nav fully clickable while individual panels are built out.
 */
export default function SettingsPage() {
  const { pathname } = useLocation();
  const title = getPageTitle(pathname);

  return <div className="product-shell-page settings-page" aria-label={title} />;
}
