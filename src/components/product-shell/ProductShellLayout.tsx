import { useCallback, useEffect, useId, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useWelcomeWizard } from "../../pages/welcome/WelcomeWizardContext";
import {
  isWelcomeFocusRoute,
  isWelcomeGettingStartedRoute,
} from "../../pages/welcome/welcomeRoutes";
import usePreferredColorScheme from "../../hooks/usePreferredColorScheme";
import { AskSageCopilotProvider } from "./AskSageCopilotContext";
import { KeyboardShortcutsProvider } from "../../context/KeyboardShortcutsContext";
import ProductKeyboardShortcutHandler from "./ProductKeyboardShortcutHandler";
import ProductHeader from "./ProductHeader";
import ProductSidebar from "./ProductSidebar";
import ProductShellCopilotWorkspace from "./ProductShellCopilotWorkspace";
import CopilotHelpVariantsRegistry from "./CopilotHelpVariantsRegistry";
import CopilotFloatingPill from "./CopilotFloatingPill";
import ProductShellHelpWorkspace from "./ProductShellHelpWorkspace";
import DailyBriefingHost from "../copilot-sidebar/DailyBriefingHost";
import {
  isAccountantGlobalV2Home,
  isAccountantPracticeOnSettingsRoute,
  isFlatBusinessOwnerNavigation,
  usesFlatSettingsShell,
} from "../../data/globalNavigation";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { useHelpInCopilotVariant } from "../../hooks/useHelpInCopilotVariant";
import "./product-shell.css";
import "./global-navigation.css";
import "./global-navigation-v2.css";
import "./welcome-post-personalisation-reveal.css";
import "./navigation-tab-appearance.css";
import { PageBreadcrumbsProvider } from "../../context/PageBreadcrumbsContext";
import ProductShellBreadcrumbs from "../page-breadcrumbs/ProductShellBreadcrumbs";
import "../page-breadcrumbs/page-breadcrumbs.css";

const AI_ACCOUNTING_MOBILE_NAV_QUERY = "(max-width: 900px)";
const GLOBAL_MOBILE_NAV_QUERY = "(max-width: 700px)";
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
  const helpInCopilotVariant = useHelpInCopilotVariant();
  const showsSageAssistantPanel = helpInCopilotVariant !== "v3" && helpInCopilotVariant !== "v4";
  const location = useLocation();
  const navigate = useNavigate();
  const { pathname } = location;
  const navId = useId();
  const colorScheme = usePreferredColorScheme();
  const {
    mode: navigationMode,
    audience,
    persona,
    selectedClientId,
    navTabAppearance,
  } = useNavigationPreferences();
  const isFlatBusinessOwnerNav =
    navigationMode === "global-v2" &&
    isFlatBusinessOwnerNavigation(audience, persona);
  const flatSettingsShell = usesFlatSettingsShell(audience, persona, selectedClientId);
  const isBusinessFeedRouteMatch = isBusinessFeedRoute(pathname);
  const isAccountantHomePreview = isAccountantGlobalV2Home({
    mode: navigationMode,
    audience,
  });
  const isBusinessFeed = isBusinessFeedRouteMatch && !isAccountantHomePreview;
  const isSettingsRoute = pathname.startsWith(PRODUCT_SHELL_ROUTES.settings);
  const isSettings = isSettingsRoute && !flatSettingsShell;
  const isWelcomeFocusRouteActive = isWelcomeFocusRoute(pathname);
  const isGlobalV1 = navigationMode === "global";
  const isGlobalV2 = navigationMode === "global-v2";
  const mobileNavQuery =
    isGlobalV1 && !isSettings ? GLOBAL_MOBILE_NAV_QUERY : AI_ACCOUNTING_MOBILE_NAV_QUERY;
  const [navState, setNavState] = useState(() => ({ pathname, open: false }));
  const [isMobileNav, setIsMobileNav] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(mobileNavQuery).matches : false,
  );
  const [focusOverride, setFocusOverride] = useState<{
    pathname: string;
    focus: boolean;
  } | null>(null);
  const navOpen = navState.pathname === pathname && navState.open;
  const welcomeWizardFocus =
    focusOverride?.pathname === pathname
      ? focusOverride.focus
      : isWelcomeFocusRouteActive;
  const focusMode = welcomeWizardFocus;
  const { postPersonalisationReveal } = useWelcomeWizard();
  const hideProductChrome = isWelcomeFocusRouteActive;
  const postPersonalisationRevealActive =
    postPersonalisationReveal && isWelcomeGettingStartedRoute(pathname);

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
    const media = window.matchMedia(mobileNavQuery);
    const onChange = () => {
      setIsMobileNav(media.matches);
      if (!media.matches) {
        setNavState((current) => ({ ...current, open: false }));
      }
    };

    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [mobileNavQuery]);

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

  useEffect(() => {
    const onToggleFocusShortcut = () => {
      if (isMobileNav) return;
      toggleFocus();
    };

    window.addEventListener("sage:toggle-focus-mode", onToggleFocusShortcut);
    return () => window.removeEventListener("sage:toggle-focus-mode", onToggleFocusShortcut);
  }, [isMobileNav, toggleFocus]);

  useEffect(() => {
    if (isWelcomeFocusRoute(pathname)) {
      setFocusOverride(null);
    }
  }, [pathname]);

  // PROTOTYPE: audience is stored separately from the URL — leaving practice on /settings after switching to Accountant.
  useEffect(() => {
    if (
      !isAccountantPracticeOnSettingsRoute(pathname, audience, persona, selectedClientId)
    ) {
      return;
    }
    navigate(PRODUCT_SHELL_ROUTES.clients, { replace: true });
  }, [audience, navigate, pathname, persona, selectedClientId]);

  const shellClassName = [
    "product-shell",
    navOpen ? "product-shell--nav-open" : "",
    focusMode ? "product-shell--focus" : "",
    isGlobalV1 ? "product-shell--global-navigation" : "",
    isGlobalV2 ? "product-shell--global-navigation-v2" : "",
    isFlatBusinessOwnerNav ? "product-shell--global-navigation-v2-flat" : "",
    isSettings ? "product-shell--settings" : "",
    postPersonalisationRevealActive ? "product-shell--post-personalisation-reveal" : "",
    navTabAppearance === "icons-only"
      ? "product-shell--nav-tab-icons-only"
      : navTabAppearance === "text-only"
        ? "product-shell--nav-tab-text-only"
        : "",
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

        {!hideProductChrome ? (
          <ProductSidebar
            id={navId}
            inert={isMobileNav && !navOpen}
            navigationMode={navigationMode}
            showNavCollapse={!isMobileNav && isGlobalV2 && !focusMode}
            onToggleFocus={toggleFocus}
          />
        ) : null}

        <div className="product-shell__column">
          {!hideProductChrome ? (
            <ProductHeader
              navId={navId}
              navOpen={navOpen}
              showNavToggle={isMobileNav}
              onToggleNav={toggleNav}
              focusMode={focusMode}
              showFocusToggle={
                !isMobileNav &&
                (navigationMode === "ai-accounting" || (isGlobalV2 && focusMode))
              }
              onToggleFocus={toggleFocus}
              navigationMode={navigationMode}
            />
          ) : null}
          <main
            className={`product-shell__main${isBusinessFeed ? " product-shell__main--ask-sage" : ""}`}
          >
            <div className="product-shell__panel">
              <div className="product-shell__route-layer">
                <div className="product-shell__route-content">
                  <PageBreadcrumbsProvider>
                    <div className="product-shell__route-stack">
                      <ProductShellBreadcrumbs />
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
                  </PageBreadcrumbsProvider>
                  {/* Daily briefing overlays route content beside Copilot (Split pattern). */}
                  <DailyBriefingHost />
                </div>
                {/* Floating: always-visible input, or click-icon pill (sibling of page content). */}
                <CopilotFloatingPill />
                <CopilotHelpVariantsRegistry />
                <ProductShellCopilotWorkspace />
                {showsSageAssistantPanel ? <ProductShellHelpWorkspace /> : null}
              </div>
            </div>
          </main>
        </div>

        {/* PROTOTYPE ONLY — persona switcher removed from view. Render
            <PrototypePersonaSwitcher /> here to bring it back. */}
      </div>
      </KeyboardShortcutsProvider>
    </AskSageCopilotProvider>
  );
}
