import { useLocation } from "react-router-dom";
import { usePageBreadcrumbsContext } from "../../context/PageBreadcrumbsContext";
import { resolvePageBreadcrumbs } from "../../utils/pageBreadcrumbs";
import PageBreadcrumbs from "./PageBreadcrumbs";

/** Renders above routed page content when the current URL has a parent trail. */
export default function ProductShellBreadcrumbs() {
  const { pathname } = useLocation();
  const override = usePageBreadcrumbsContext();
  const items = override ?? resolvePageBreadcrumbs(pathname);

  if (!items?.length) return null;

  return (
    <div className="product-shell-page-breadcrumbs">
      <PageBreadcrumbs items={items} />
    </div>
  );
}
