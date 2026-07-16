import { useLocation } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { PRODUCT_SHELL_BUSINESS_FEED, PRODUCT_SHELL_NAV_GROUPS } from "../../data/productShellNav";

function titleForPath(pathname: string) {
  if (pathname.endsWith("/business-feed") || pathname.endsWith("/ask-sage")) {
    return PRODUCT_SHELL_BUSINESS_FEED.label;
  }

  for (const group of PRODUCT_SHELL_NAV_GROUPS) {
    const match = group.items.find((item) => item.path === pathname);
    if (match) return match.label;
  }

  return "Spend";
}

/** Lightweight placeholder so every nav item has a working destination. */
export default function SpendPlaceholderPage() {
  const { pathname } = useLocation();
  const title = titleForPath(pathname);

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
