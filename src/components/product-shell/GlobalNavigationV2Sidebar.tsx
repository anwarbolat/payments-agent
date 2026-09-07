import { useEffect, useRef, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { IconLayoutSidebarLeftCollapse } from "@tabler/icons-react";
import {
  GLOBAL_NAVIGATION_V2_APPS,
  getAppIdForPath,
  getAppLandingPath,
  getGlobalNavigationV2Panels,
  itemMatchesPath,
  resolveActiveGlobalAppId,
  type GlobalNavigationApp,
  type GlobalNavigationGroup,
} from "../../data/globalNavigation";
import { PRODUCT_SHELL_SAGE_LOGO_SRC } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import GlobalNavigationV2ChatsSection from "./GlobalNavigationV2ChatsSection";
import GlobalNavigationV2ClientsPanel from "./GlobalNavigationV2ClientsPanel";
import GlobalNavigationV2Identity from "./GlobalNavigationV2Identity";
import ProductShellSetupGuideLink from "./ProductShellSetupGuideLink";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2SidebarProps = {
  id?: string;
  inert?: boolean;
  showCollapse?: boolean;
  onToggleFocus?: () => void;
};

function GlobalNavigationV2PanelList({
  groups,
  ariaLabel,
  pathname,
  onNavNavigate,
  onOpenHome,
  footer,
  activityUnreadBadgeCount,
}: {
  groups: GlobalNavigationGroup[];
  ariaLabel: string;
  pathname: string;
  onNavNavigate?: () => void;
  onOpenHome?: () => void;
  footer?: ReactNode;
  activityUnreadBadgeCount: number;
}) {
  return (
    <div className="global-navigation-v2__nav">
      {groups.map((group) => {
        const headingId = group.label ? `global-navigation-v2-${group.id}` : undefined;

        return (
          <div key={group.id} className="global-navigation-v2__group-wrap">
            {group.label ? (
              <p id={headingId} className="global-navigation-v2__parent-label">
                {group.label}
              </p>
            ) : null}
            <ul
              className="product-shell-sidebar__group global-navigation-v2__group"
              {...(headingId
                ? { "aria-labelledby": headingId }
                : { "aria-label": ariaLabel })}
            >
              {group.items
                .filter((item) => item.presentation !== "card")
                .map((item) => (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      end={item.end}
                      aria-label={item.label}
                      className={() =>
                        `product-shell-sidebar__item global-navigation-v2__item${
                          itemMatchesPath(pathname, item)
                            ? " product-shell-sidebar__item--active"
                            : ""
                        }`
                      }
                      onClick={() => {
                        onNavNavigate?.();
                        if (item.id === "business-feed") {
                          onOpenHome?.();
                        }
                      }}
                    >
                      <span className="product-shell-sidebar__item-icon" aria-hidden>
                        <ShellIcon icon={item.icon} size={17} />
                      </span>
                      <span className="product-shell-sidebar__item-label">{item.label}</span>
                      {item.id === "activity" && activityUnreadBadgeCount > 0 ? (
                        <span
                          className="product-shell-sidebar__badge"
                          aria-label={`${activityUnreadBadgeCount} unread`}
                        >
                          {activityUnreadBadgeCount}
                        </span>
                      ) : null}
                    </NavLink>
                  </li>
                ))}
            </ul>
          </div>
        );
      })}
      {footer}
    </div>
  );
}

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
  const { audience, selectedAppId, setSelectedAppId } = useNavigationPreferences();
  const apps = GLOBAL_NAVIGATION_V2_APPS[audience];
  const previousPathnameRef = useRef(pathname);
  const activeAppId = resolveActiveGlobalAppId({
    pathname,
    selectedAppId,
    audience,
  });
  const activeApp = apps.find((app) => app.id === activeAppId) ?? apps[0];
  const homeApp = apps.find((app) => app.id === "home") ?? apps[0];
  const panelGroups = activeApp ? getGlobalNavigationV2Panels(audience, activeApp.id) : undefined;
  const hasHomeSetup = activeApp?.id === "home" && (panelGroups?.length ?? 0) > 0;
  const hasPanelItems = (panelGroups?.length ?? 0) > 0;

  useEffect(() => {
    if (previousPathnameRef.current === pathname) return;
    previousPathnameRef.current = pathname;

    const routeAppId = getAppIdForPath(pathname, audience);
    if (!routeAppId || !apps.some((app) => app.id === routeAppId)) return;
    if (routeAppId === selectedAppId) return;
    setSelectedAppId(routeAppId);
  }, [apps, pathname, selectedAppId, setSelectedAppId]);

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

  const selectApp = (app: GlobalNavigationApp) => {
    dismissChatIfOpen();
    setSelectedAppId(app.id);

    const landingPath = app.landingPath ?? getAppLandingPath(app.id, audience);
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
