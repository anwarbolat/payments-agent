import { useLocation } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { getPageTitle } from "../../utils/pageTitle";
import "./settings-page.css";

/**
 * Placeholder destination for every account & settings section.
 * Keeps the settings nav fully clickable while individual panels are prototyped.
 */
export default function SettingsPage() {
  const { pathname } = useLocation();
  const title = getPageTitle(pathname);

  return (
    <div className="product-shell-page settings-page settings-page--placeholder">
      <div className="settings-page__placeholder-content">
        <Typography variant="h1" as="h1" mb={1}>
          {title}
        </Typography>
        <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
          Placeholder content for the {title} settings. Use this shell to prototype the panel layout.
        </Typography>
      </div>
    </div>
  );
}
