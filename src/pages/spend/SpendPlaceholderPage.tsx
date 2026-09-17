import { IconArrowLeft } from "@tabler/icons-react";
import { Link, useLocation } from "react-router-dom";
import "../../components/list-page/entity-list-page.css";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { getAccountingNavPageSubtitle } from "../../data/accountingNavPagesData";
import { getPageTitle } from "../../utils/pageTitle";

type SpendPlaceholderPageProps = {
  backLink?: {
    label: string;
    to: string;
  };
  className?: string;
  /** Override route-derived heading (July target build scoping). */
  title?: string;
  description?: string;
};

/** Lightweight placeholder so every nav item has a working destination. */
export default function SpendPlaceholderPage({
  backLink,
  className,
  title: titleOverride,
  description,
}: SpendPlaceholderPageProps) {
  const { pathname } = useLocation();
  const title = titleOverride ?? getPageTitle(pathname);
  const subtitle = description ?? getAccountingNavPageSubtitle(pathname);

  return (
    <div
      className={[
        "product-shell-page product-shell-page--full-width entity-list-page product-shell-page--placeholder",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={title}
    >
      {backLink ? (
        <Link to={backLink.to} className="product-shell-page__back-link">
          <ShellIcon icon={IconArrowLeft} size={13} />
          {backLink.label}
        </Link>
      ) : null}
      <header className="entity-list-page__header">
        <div className="entity-list-page__heading">
          <h1 className="entity-list-page__title">{title}</h1>
          {subtitle ? (
            <p className="product-shell-page__subtitle">{subtitle}</p>
          ) : null}
        </div>
      </header>
    </div>
  );
}
