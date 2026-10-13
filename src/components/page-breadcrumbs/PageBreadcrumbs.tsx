import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Breadcrumbs, Crumb } from "carbon-react/lib/components/breadcrumbs";
import type { PageBreadcrumbItem } from "../../utils/pageBreadcrumbs";
import "./page-breadcrumbs.css";

type PageBreadcrumbsProps = {
  items: readonly PageBreadcrumbItem[];
};

/** Parent links only — the page title below is the current destination. */
export default function PageBreadcrumbs({ items }: PageBreadcrumbsProps) {
  const navigate = useNavigate();

  if (items.length === 0) return null;

  const follow = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>, to: string) => {
    event.preventDefault();
    navigate(to);
  };

  return (
    <nav className="page-breadcrumbs" aria-label="Breadcrumb">
      <Breadcrumbs>
        {items.map((item) => (
          <Crumb key={`${item.label}-${item.to}`} href={item.to} onClick={(event) => follow(event, item.to)}>
            {item.label}
          </Crumb>
        ))}
      </Breadcrumbs>
    </nav>
  );
}
