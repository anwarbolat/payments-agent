import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IconBulb, IconHelpCircle, IconLayoutSidebarLeftCollapse } from "@tabler/icons-react";
import {
  getAppIdForPath,
  getAppLandingPath,
  getFlatBusinessOwnerNavGroups,
  getGlobalNavigationV2Apps,
  getGlobalNavigationV2Panels,
  isFlatBusinessOwnerNavigation,
  resolveActiveGlobalAppId,
  type GlobalNavigationApp,
} from "../../data/globalNavigation";
import { applyFlatNavTabPreferences } from "../../data/flatNavTabsConfig";
import { findAccountantClient } from "../../data/accountantClientsData";
import { PRODUCT_SHELL_ROUTES, PRODUCT_SHELL_SAGE_LOGO_SRC } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useCompactNavLabel } from "../../hooks/useCompactNavLabel";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import GlobalNavigationV2ChatsSection from "./GlobalNavigationV2ChatsSection";
import GlobalNavigationV2ClientActionsPanel from "./GlobalNavigationV2ClientActionsPanel";
import GlobalNavigationV2ClientsPanel from "./GlobalNavigationV2ClientsPanel";
import GlobalNavigationV2Identity from "./GlobalNavigationV2Identity";
import GlobalNavigationV2PanelList from "./GlobalNavigationV2PanelList";
import ProductShellSetupGuideLink from "./ProductShellSetupGuideLink";
import ShareIdeaDialog from "./ShareIdeaDialog";
import ShellIcon from "./ShellIcon";

const FLAT_NAV_MOBILE_QUERY = "(max-width: 900px)";

type GlobalNavigationV2SidebarProps = {
  id?: string;
  inert?: boolean;
  showCollapse?: boolean;
  onToggleFocus?: () => void;
};

/** Two-pane Sage rail from the ai-accounting-nav exploration. */
export default function GlobalNavigationV2Sidebar({
  id,
  inert = false,
  showCollapse = false,
  onToggleFocus,
}: GlobalNavigationV2SidebarProps) {
  const navRef = useRef<HTMLElement>(null);
  const flatHeaderRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const {
    dismissChatIfOpen,
    returnToHub,
    activityUnreadBadgeCount,
  } = useAskSageCopilot();
  const { pathname } = useLocation();
  const {
    audience,
    persona,
    selectedAppId,
    selectedClientId,
    setSelectedAppId,
    clearSelectedClient,
    flatNavTabOrder,
    flatNavTabVisibility,
  } = useNavigationPreferences();
  const useFlatNav = isFlatBusinessOwnerNavigation(audience, persona);
  const flatNavGroups = useMemo(() => {
    const groups = getFlatBusinessOwnerNavGroups(audience, persona);
    if (!groups) return undefined;
    return applyFlatNavTabPreferences(groups, flatNavTabOrder, flatNavTabVisibility);
  }, [audience, persona, flatNavTabOrder, flatNavTabVisibility]);
  const [shareIdeaOpen, setShareIdeaOpen] = useState(false);
  const shareIdeaCompactLabel = useCompactNavLabel("Share an idea", {
    commandId: "share-idea",
  });
  const collapseCompactLabel = useCompactNavLabel("Collapse", {
    commandId: "toggle-focus-mode",
  });

  useEffect(() => {
    if (!useFlatNav) return;
    const openShareIdea = () => setShareIdeaOpen(true);
    window.addEventListener("sage:share-idea", openShareIdea);
    return () => window.removeEventListener("sage:share-idea", openShareIdea);
  }, [useFlatNav]);
  const apps = getGlobalNavigationV2Apps(audience, persona);
  const previousPathnameRef = useRef(pathname);
  const activeAppId = resolveActiveGlobalAppId({
    pathname,
    selectedAppId,
    audience,
    persona,
  });
  const activeApp = apps.find((app) => app.id === activeAppId) ?? apps[0];
  const homeApp = apps.find((app) => app.id === "home") ?? apps[0];
  const clientInContext =
    audience === "accountant" && selectedClientId
      ? findAccountantClient(selectedClientId)
      : undefined;
  const showsClientBooksNav =
    Boolean(clientInContext) &&
    (activeApp?.id === "accounting" || activeApp?.id === "home");
  const panelGroups = activeApp
    ? getGlobalNavigationV2Panels(audience, activeApp.id, persona)
    : undefined;
  const hasHomeSetup =
    activeApp?.id === "home" && (panelGroups?.length ?? 0) > 0 && !showsClientBooksNav;
  const hasPanelItems = (panelGroups?.length ?? 0) > 0;

  useEffect(() => {
    if (previousPathnameRef.current === pathname) return;
    previousPathnameRef.current = pathname;

    if (audience === "accountant" && selectedClientId) return;

    const routeAppId = getAppIdForPath(pathname, audience, persona);
    if (!routeAppId || !apps.some((app) => app.id === routeAppId)) return;
    if (routeAppId === selectedAppId) return;
    setSelectedAppId(routeAppId);
  }, [apps, audience, persona, pathname, selectedAppId, selectedClientId, setSelectedAppId]);

  useEffect(() => {
    const node = navRef.current;
    if (!node) return;

    if (inert) {
      node.setAttribute("inert", "");
      node.setAttribute("aria-hidden", "true");
    } else {
      node.removeAttribute("inert");
      node.removeAttribute("aria-hidden");
    }
  }, [inert]);

  // PROTOTYPE: business name can extend past the narrow flat nav; nudge header search right.
  useLayoutEffect(() => {
    if (!useFlatNav) return;

    const header = flatHeaderRef.current;
    const sidebar = navRef.current;
    const shell = sidebar?.closest(".product-shell");
    if (
      !(header instanceof HTMLElement) ||
      !(sidebar instanceof HTMLElement) ||
      !(shell instanceof HTMLElement)
    ) {
      return;
    }

    const publishSearchInset = () => {
      if (window.matchMedia(FLAT_NAV_MOBILE_QUERY).matches) {
        shell.style.setProperty("--global-nav-flat-header-search-inset", "0px");
        return;
      }

      const business = header.querySelector(".global-navigation-v2__business");
      const column = shell.querySelector(".product-shell__column");
      if (!(business instanceof HTMLElement) || !(column instanceof HTMLElement)) return;

      const nameRight = business.getBoundingClientRect().right;
      const columnLeft = column.getBoundingClientRect().left;
      const inset = Math.max(0, Math.ceil(nameRight - columnLeft));
      shell.style.setProperty("--global-nav-flat-header-search-inset", `${inset}px`);
    };

    publishSearchInset();
    const observer = new ResizeObserver(publishSearchInset);
    observer.observe(header);
    observer.observe(sidebar);
    window.addEventListener("resize", publishSearchInset);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", publishSearchInset);
      shell.style.removeProperty("--global-nav-flat-header-search-inset");
    };
  }, [useFlatNav]);

  const handleBackFromClientBooks = () => {
    dismissChatIfOpen();
    clearSelectedClient();
    setSelectedAppId("client-management");
    navigate(PRODUCT_SHELL_ROUTES.clients);
  };

  const selectApp = (app: GlobalNavigationApp) => {
    dismissChatIfOpen();
    if (app.id === "client-management") {
      clearSelectedClient();
    } else if (app.id === "payroll" || app.id === "hr") {
      clearSelectedClient();
    }
    setSelectedAppId(app.id);

    const landingPath = app.landingPath ?? getAppLandingPath(app.id, audience, persona);
    if (!landingPath) return;

    navigate(landingPath);
    if (app.id === "home") returnToHub();
  };

  if (useFlatNav && flatNavGroups) {
    return (
      <>
      <nav
        ref={navRef}
        id={id}
        className="product-shell-sidebar global-navigation-v2 global-navigation-v2--flat"
        aria-label="Global product navigation"
      >
        <div className="global-navigation-v2__panel">
          <div ref={flatHeaderRef} className="global-navigation-v2__flat-header">
            <button
              type="button"
              className="global-navigation-v2__flat-brand"
              aria-label="Home"
              disabled={inert}
              onClick={() => {
                dismissChatIfOpen();
                returnToHub();
                navigate(PRODUCT_SHELL_ROUTES.home);
              }}
            >
              <img
                src={PRODUCT_SHELL_SAGE_LOGO_SRC}
                alt=""
                className="global-navigation-v2__sage"
              />
            </button>
            <div className="global-navigation-v2__identity">
              <GlobalNavigationV2Identity disabled={inert} />
            </div>
          </div>

          <div className="global-navigation-v2__setup">
            <ProductShellSetupGuideLink />
          </div>

          <GlobalNavigationV2PanelList
            groups={flatNavGroups}
            ariaLabel="Primary navigation"
            pathname={pathname}
            onNavNavigate={dismissChatIfOpen}
            onOpenHome={returnToHub}
            activityUnreadBadgeCount={activityUnreadBadgeCount}
            enableVerticalOverflow
          />

          <button
            type="button"
            className="global-navigation-v2__footer-action global-navigation-v2__help-action"
            disabled={inert}
            onClick={() => window.dispatchEvent(new Event("sage:open-help-support"))}
          >
            <span className="product-shell-sidebar__item-icon" aria-hidden>
              <ShellIcon icon={IconHelpCircle} size={17} />
            </span>
            <span className="product-shell-sidebar__item-label">Help and support</span>
          </button>

          <div className="global-navigation-v2__panel-footer">
            <button
              type="button"
              className="global-navigation-v2__footer-action"
              data-compact-label={shareIdeaCompactLabel}
              disabled={inert}
              onClick={() => setShareIdeaOpen(true)}
            >
              <span className="product-shell-sidebar__item-icon" aria-hidden>
                <ShellIcon icon={IconBulb} size={17} />
              </span>
              <span className="product-shell-sidebar__item-label">Share an idea</span>
            </button>
            {showCollapse && onToggleFocus ? (
              <button
                type="button"
                className="global-navigation-v2__footer-action"
                aria-label="Enter focus mode"
                data-compact-label={collapseCompactLabel}
                onClick={onToggleFocus}
                disabled={inert}
              >
                <span className="product-shell-sidebar__item-icon" aria-hidden>
                  <ShellIcon icon={IconLayoutSidebarLeftCollapse} size={17} />
                </span>
                <span className="product-shell-sidebar__item-label">Collapse</span>
              </button>
            ) : null}
          </div>
        </div>
      </nav>
      <ShareIdeaDialog open={shareIdeaOpen} onClose={() => setShareIdeaOpen(false)} />
      </>
    );
  }

  return (
    <nav
      ref={navRef}
      id={id}
      className="product-shell-sidebar global-navigation-v2"
      aria-label="Global product navigation"
    >
      <div className="global-navigation-v2__rail">
        <button
          type="button"
          className="global-navigation-v2__brand"
          aria-label="Home"
          disabled={inert}
          onClick={() => selectApp(homeApp)}
        >
          <img
            src={PRODUCT_SHELL_SAGE_LOGO_SRC}
            alt=""
            className="global-navigation-v2__sage"
          />
        </button>

        <ul className="global-navigation-v2__apps" aria-label="Sage apps">
          {apps.map((app) => {
            const isActive = app.id === activeApp?.id;

            return (
              <li key={app.id}>
                <button
                  type="button"
                  className={`global-navigation-v2__app${
                    isActive ? " global-navigation-v2__app--active" : ""
                  }`}
                  aria-label={app.label}
                  data-compact-label={app.label}
                  title={app.railLabel && app.railLabel !== app.label ? app.label : undefined}
                  aria-current={isActive ? "true" : undefined}
                  aria-pressed={isActive}
                  disabled={inert}
                  onClick={() => selectApp(app)}
                >
                  <span className="global-navigation-v2__app-icon" aria-hidden>
                    <ShellIcon icon={app.icon} size={20} />
                  </span>
                  <span className="global-navigation-v2__app-label">{app.railLabel ?? app.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {showCollapse && onToggleFocus ? (
          <div className="global-navigation-v2__rail-footer">
            <button
              type="button"
              className="global-navigation-v2__collapse"
              aria-label="Enter focus mode"
              data-compact-label={collapseCompactLabel}
              onClick={onToggleFocus}
              disabled={inert}
            >
              <span className="global-navigation-v2__app-icon" aria-hidden>
                <ShellIcon icon={IconLayoutSidebarLeftCollapse} size={20} />
              </span>
              <span className="global-navigation-v2__app-label">Collapse</span>
            </button>
          </div>
        ) : null}
      </div>

      <div className="global-navigation-v2__panel">
        <div className="global-navigation-v2__identity">
          <GlobalNavigationV2Identity disabled={inert} />
        </div>

        {hasHomeSetup ? (
          <div className="global-navigation-v2__setup">
            <ProductShellSetupGuideLink />
          </div>
        ) : null}

        {activeApp?.placeholderMessage ? (
          <div key={activeApp?.id} className="global-navigation-v2__empty">
            <p className="global-navigation-v2__empty-title">{activeApp?.label}</p>
            <p className="global-navigation-v2__empty-copy">
              {activeApp.placeholderMessage}
            </p>
          </div>
        ) : showsClientBooksNav && clientInContext ? (
          <GlobalNavigationV2ClientActionsPanel
            client={clientInContext}
            disabled={inert}
            onBack={handleBackFromClientBooks}
          />
        ) : activeApp?.id === "client-management" ? (
          <GlobalNavigationV2ClientsPanel disabled={inert} />
        ) : hasPanelItems && panelGroups ? (
          <GlobalNavigationV2PanelList
            key={activeApp.id}
            groups={panelGroups}
            ariaLabel={activeApp.label}
            pathname={pathname}
            onNavNavigate={dismissChatIfOpen}
            onOpenHome={returnToHub}
            activityUnreadBadgeCount={activityUnreadBadgeCount}
            footer={
              activeApp.id === "home" ? (
                <GlobalNavigationV2ChatsSection disabled={inert} />
              ) : null
            }
          />
        ) : null}
      </div>
    </nav>
  );
}
