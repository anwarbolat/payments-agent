import { useCallback, useEffect, useId, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import usePreferredColorScheme from "../../hooks/usePreferredColorScheme";
import { AskSageCopilotProvider } from "./AskSageCopilotContext";
import ProductHeader from "./ProductHeader";
import ProductSidebar from "./ProductSidebar";
import "./product-shell.css";

const MOBILE_NAV_QUERY = "(max-width: 900px)";

function isBusinessFeedRoute(pathname: string) {
  return (
    pathname === PRODUCT_SHELL_ROUTES.businessFeed ||
    pathname === PRODUCT_SHELL_ROUTES.businessFeedLegacy
  );
}

/**
 * Full-app shell with compact left navigation density,
 * built with Sage tokens, Lucide icons, and Carbon Portrait.
 *
 * Desktop: persistent left nav. ≤900px: off-canvas drawer.
 * Theme follows the user’s system light / dark preference.
 */
export default function ProductShellLayout() {
  const { pathname } = useLocation();
  const navId = useId();
  const colorScheme = usePreferredColorScheme();
  const isBusinessFeed = isBusinessFeedRoute(pathname);
  const [navOpen, setNavOpen] = useState(false);
  const [isMobileNav, setIsMobileNav] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MOBILE_NAV_QUERY).matches : false,
  );

  const closeNav = useCallback(() => setNavOpen(false), []);
  const toggleNav = useCallback(() => setNavOpen((open) => !open), []);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_NAV_QUERY);
    const onChange = () => {
      setIsMobileNav(media.matches);
      if (!media.matches) setNavOpen(false);
    };

    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  // Close the drawer after navigating on small screens.
  useEffect(() => {
    closeNav();
  }, [pathname, closeNav]);

  useEffect(() => {
    if (!navOpen || !isMobileNav) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeNav();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [navOpen, isMobileNav, closeNav]);

  const shellClassName = ["product-shell", navOpen ? "product-shell--nav-open" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <AskSageCopilotProvider active={isBusinessFeed}>
      <div className={shellClassName} data-theme={colorScheme}>
        {isMobileNav && navOpen ? (
          <button
            type="button"
            className="product-shell__backdrop"
            aria-label="Close navigation"
            onClick={closeNav}
          />
        ) : null}

        <ProductSidebar id={navId} inert={isMobileNav && !navOpen} />

        <div className="product-shell__column">
          <ProductHeader
            navId={navId}
            navOpen={navOpen}
            showNavToggle={isMobileNav}
            onToggleNav={toggleNav}
          />
          <main
            className={`product-shell__main${isBusinessFeed ? " product-shell__main--ask-sage" : ""}`}
          >
            <Outlet
              context={{
                isMobileNav,
                navOpen,
                navId,
                onToggleNav: toggleNav,
              }}
            />
          </main>
        </div>
      </div>
    </AskSageCopilotProvider>
  );
}
