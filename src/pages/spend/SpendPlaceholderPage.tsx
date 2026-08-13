import { IconArrowLeft } from "@tabler/icons-react";
import Typography from "carbon-react/lib/components/typography";
import { Link, useLocation } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { getPageTitle } from "../../utils/pageTitle";

type SpendPlaceholderPageProps = {
  backLink?: {
    label: string;
    to: string;
  };
  className?: string;
};

/** Lightweight placeholder so every nav item has a working destination. */
export default function SpendPlaceholderPage({ backLink, className }: SpendPlaceholderPageProps) {
  const { pathname } = useLocation();
  const title = getPageTitle(pathname);

  return (
    <div className={["product-shell-page", className].filter(Boolean).join(" ")}>
      {backLink ? (
        <Link to={backLink.to} className="product-shell-page__back-link">
          <ShellIcon icon={IconArrowLeft} size={13} />
          {backLink.label}
        </Link>
      ) : null}
      <Typography variant="h1" as="h1" mb={1}>
        {title}
      </Typography>
      <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
        Placeholder content for the {title} section. Use this shell to prototype page layouts.
      </Typography>
    </div>
  );
}
