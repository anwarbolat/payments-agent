import { useCallback, useEffect, useId, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import usePreferredColorScheme from "../../hooks/usePreferredColorScheme";
import { AskSageCopilotProvider } from "./AskSageCopilotContext";
import { KeyboardShortcutsProvider } from "../../context/KeyboardShortcutsContext";
import ProductKeyboardShortcutHandler from "./ProductKeyboardShortcutHandler";
import ProductHeader from "./ProductHeader";
import ProductSidebar from "./ProductSidebar";
import ProductShellCopilotWorkspace from "./ProductShellCopilotWorkspace";
import "./product-shell.css";

const MOBILE_NAV_QUERY = "(max-width: 900px)";
const WELCOME_ROUTE = "/welcome";

function isBusinessFeedRoute(pathname: string) {
  return (
    pathname === PRODUCT_SHELL_ROUTES.businessFeed ||
    pathname === PRODUCT_SHELL_ROUTES.businessFeedLegacy
  );
}

/**
 * Full-app shell with compact left navigation density,
 * built with Sage tokens, Tabler icons, and Carbon Portrait.
 *
 * Desktop: persistent left nav. ≤900px: off-canvas drawer.
 * Theme follows the user’s system light / dark preference.
 */
export default function ProductShellLayout() {
  const { pathname } = useLocation();
  const navId = useId();
  const colorScheme = usePreferredColorScheme();
  const isBusinessFeed = isBusinessFeedRoute(pathname);
  const isWelcomeRoute = pathname === WELCOME_ROUTE;
  const [navState, setNavState] = useState(() => ({ pathname, open: false }));
  const [isMobileNav, setIsMobileNav] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MOBILE_NAV_QUERY).matches : false,
  );
  const [focusOverride, setFocusOverride] = useState<{
    pathname: string;
    focus: boolean;
  } | null>(null);
  const navOpen = navState.pathname === pathname && navState.open;
  // Welcome defaults to focus mode. A manual toggle applies only to the current route.
  const focusMode =
    !isMobileNav &&
    (focusOverride?.pathname === pathname ? focusOverride.focus : isWelcomeRoute);

  const closeNav = useCallback(
    () => setNavState({ pathname, open: false }),
    [pathname],
  );
  const toggleNav = useCallback(
    () =>
      setNavState((current) => ({
        pathname,
        open: current.pathname === pathname ? !current.open : true,
      })),
    [pathname],
  );
  const toggleFocus = useCallback(
    () => setFocusOverride({ pathname, focus: !focusMode }),
    [focusMode, pathname],
  );
  const exitFocus = useCallback(
    () => setFocusOverride({ pathname, focus: false }),
    [pathname],
  );

  useEffect(() => {
    const media = window.matchMedia(MOBILE_NAV_QUERY);
    const onChange = () => {
      setIsMobileNav(media.matches);
      if (!media.matches) {
        setNavState((current) => ({ ...current, open: false }));
      }
    };

    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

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

  // Allow Escape to leave focus mode, mirroring the mobile drawer behaviour.
  useEffect(() => {
    if (!focusMode) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") exitFocus();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exitFocus, focusMode]);

  const shellClassName = [
    "product-shell",
    navOpen ? "product-shell--nav-open" : "",
    focusMode ? "product-shell--focus" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <AskSageCopilotProvider active>
      <KeyboardShortcutsProvider>
      <ProductKeyboardShortcutHandler />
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
          {!isWelcomeRoute ? (
            <ProductHeader
              navId={navId}
              navOpen={navOpen}
              showNavToggle={isMobileNav}
              onToggleNav={toggleNav}
              focusMode={focusMode}
              showFocusToggle={!isMobileNav}
              onToggleFocus={toggleFocus}
            />
          ) : null}
          <main
            className={`product-shell__main${isBusinessFeed ? " product-shell__main--ask-sage" : ""}`}
          >
            <div className="product-shell__panel">
              <div className="product-shell__route-layer">
                <div className="product-shell__route-content">
                  <Outlet
                    context={{
                      isMobileNav,
                      navOpen,
                      navId,
                      onToggleNav: toggleNav,
                      focusMode,
                      onToggleFocus: toggleFocus,
                    }}
                  />
                </div>
                <ProductShellCopilotWorkspace />
              </div>
            </div>
          </main>
        </div>
      </div>
      </KeyboardShortcutsProvider>
    </AskSageCopilotProvider>
  );
}
