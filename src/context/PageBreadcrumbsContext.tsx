import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { PageBreadcrumbItem } from "../utils/pageBreadcrumbs";

type PageBreadcrumbsContextValue = {
  override: PageBreadcrumbItem[] | null;
  setOverride: (items: PageBreadcrumbItem[] | null) => void;
};

const PageBreadcrumbsContext = createContext<PageBreadcrumbsContextValue | null>(null);

export function PageBreadcrumbsProvider({ children }: { children: ReactNode }) {
  const [override, setOverride] = useState<PageBreadcrumbItem[] | null>(null);

  const value = useMemo(() => ({ override, setOverride }), [override]);
  return (
    <PageBreadcrumbsContext.Provider value={value}>{children}</PageBreadcrumbsContext.Provider>
  );
}

/** Replace the route-derived trail when a page needs a custom breadcrumb path. */
export function usePageBreadcrumbsOverride(items: PageBreadcrumbItem[] | null) {
  const context = useContext(PageBreadcrumbsContext);
  const setOverride = context?.setOverride;

  useEffect(() => {
    if (!setOverride) return;
    setOverride(items);
    return () => setOverride(null);
  }, [items, setOverride]);
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePageBreadcrumbsContext() {
  return useContext(PageBreadcrumbsContext)?.override ?? null;
}
