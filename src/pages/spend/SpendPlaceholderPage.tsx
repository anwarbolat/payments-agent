import { IconArrowLeft } from "@tabler/icons-react";
import { Link, useLocation } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { getAccountingNavPageSubtitle } from "../../data/accountingNavPagesData";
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
  const subtitle = getAccountingNavPageSubtitle(pathname);

  return (
    <div
      className={["product-shell-page", className].filter(Boolean).join(" ")}
      aria-label={title}
    >
      {backLink ? (
        <Link to={backLink.to} className="product-shell-page__back-link">
          <ShellIcon icon={IconArrowLeft} size={13} />
          {backLink.label}
        </Link>
      ) : null}
      <header className="product-shell-page__placeholder-header">
        <h1 className="product-shell-page__placeholder-title">{title}</h1>
        {subtitle ? (
          <p className="product-shell-page__subtitle">{subtitle}</p>
        ) : null}
      </header>
    </div>
  );
}
