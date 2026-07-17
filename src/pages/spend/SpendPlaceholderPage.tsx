import { useLocation } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { getPageTitle } from "../../utils/pageTitle";

/** Lightweight placeholder so every nav item has a working destination. */
export default function SpendPlaceholderPage() {
  const { pathname } = useLocation();
  const title = getPageTitle(pathname);

  return (
    <div className="product-shell-page">
      <Typography variant="h1" as="h1" mb={1}>
        {title}
      </Typography>
      <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
        Placeholder content for the {title} section. Use this shell to prototype page layouts.
      </Typography>
    </div>
  );
}
