import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IconLayoutSidebarLeftCollapse } from "@tabler/icons-react";
import {
  getAppIdForPath,
  getAppLandingPath,
  getGlobalNavigationV2Apps,
  getGlobalNavigationV2Panels,
  resolveActiveGlobalAppId,
  type GlobalNavigationApp,
} from "../../data/globalNavigation";
import { findAccountantClient } from "../../data/accountantClientsData";
import { PRODUCT_SHELL_ROUTES, PRODUCT_SHELL_SAGE_LOGO_SRC } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import GlobalNavigationV2ChatsSection from "./GlobalNavigationV2ChatsSection";
import GlobalNavigationV2ClientActionsPanel from "./GlobalNavigationV2ClientActionsPanel";
import GlobalNavigationV2ClientsPanel from "./GlobalNavigationV2ClientsPanel";
import GlobalNavigationV2Identity from "./GlobalNavigationV2Identity";
import GlobalNavigationV2PanelList from "./GlobalNavigationV2PanelList";
import ProductShellSetupGuideLink from "./ProductShellSetupGuideLink";
import ShellIcon from "./ShellIcon";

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
  const navigate = useNavigate();
  const { dismissChatIfOpen, returnToHub, activityUnreadBadgeCount } = useAskSageCopilot();
  const { pathname } = useLocation();
  const {
    audience,
    persona,
    selectedAppId,
    selectedClientId,
    setSelectedAppId,
    clearSelectedClient,
  } = useNavigationPreferences();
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

    const routeAppId = getAppIdForPath(pathname, audience, persona);
    if (!routeAppId || !apps.some((app) => app.id === routeAppId)) return;
    if (routeAppId === selectedAppId) return;
    if (routeAppId === "client-management" && selectedClientId) return;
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
