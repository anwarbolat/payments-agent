import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useLocalStorage } from "uifork";
import { IconCircleCheck, IconHome, IconSparkles } from "@tabler/icons-react";
import {
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_ROUTES,
  PRODUCT_SHELL_SETUP,
  type ProductShellNavItem,
} from "../../data/productShellNav";
import type { NavigationMode } from "../../data/globalNavigation";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ProductOrgMenu from "./ProductOrgMenu";
import ProductBankAccountsNavItem from "./ProductBankAccountsNavItem";
import ProductNestedNavItem from "./ProductNestedNavItem";
import ProductSettingsSidebar from "./ProductSettingsSidebar";
import ShellIcon from "./ShellIcon";
import GlobalNavigationSidebar from "./GlobalNavigationSidebar";
import GlobalNavigationV2Sidebar from "./GlobalNavigationV2Sidebar";

type ProductSidebarProps = {
  id?: string;
  /** When true, sidebar is off-canvas and should be excluded from focus. */
  inert?: boolean;
  navigationMode?: NavigationMode;
  showNavCollapse?: boolean;
  onToggleFocus?: () => void;
};

/** Matches ForkedComponent id in BusinessFeed.tsx — uifork stores the active version under this key. */
const BUSINESS_FEED_UIFORK_STORAGE_KEY = "uifork-component-BusinessFeed";

const V3_HOME_NAV_ITEM: ProductShellNavItem = {
  id: "home-v3",
  label: "Home",
  path: PRODUCT_SHELL_ROUTES.v3Home,
  icon: IconHome,
};

function SidebarNavItem({
  item,
  onNavigate,
  badgeOverride,
}: {
  item: ProductShellNavItem;
  onNavigate?: () => void;
  /** When set, replaces the static badge from nav data (e.g. live To review count). */
  badgeOverride?: number;
}) {
  const icon = item.icon ? <ShellIcon icon={item.icon} size={16} /> : null;

  const iconClassName = "product-shell-sidebar__item-icon";
  const badge = badgeOverride ?? item.badge;

  const label = (
    <>
      <span className={iconClassName} aria-hidden>
        {icon}
      </span>
      <span className="product-shell-sidebar__item-label">{item.label}</span>
      {badge != null && badge > 0 ? (
        <span className="product-shell-sidebar__badge" aria-label={`${badge} notifications`}>
          {badge}
        </span>
      ) : null}
    </>
  );

  return (
    <li>
      <NavLink
        to={item.path ?? "#"}
        end={item.path === "/"}
        className={({ isActive }) =>
          `product-shell-sidebar__item${isActive ? " product-shell-sidebar__item--active" : ""}`
        }
        onClick={() => onNavigate?.()}
      >
        {label}
      </NavLink>
    </li>
  );
}

export default function ProductSidebar({
  id,
  inert = false,
  navigationMode = "ai-accounting",
  showNavCollapse = false,
  onToggleFocus,
}: ProductSidebarProps) {
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { returnToHub, businessFeedBadgeCount } = useAskSageCopilot();
  const [businessFeedUiforkVersion] = useLocalStorage(BUSINESS_FEED_UIFORK_STORAGE_KEY, "v1", true);
  const feedVersion = businessFeedUiforkVersion;
  const showBusinessFeedNavBadge = feedVersion === "v1";
  const useHomeNavigation = feedVersion === "v2" || feedVersion === "v3";
  const useAskCopilotNavigation = feedVersion === "v3";
  const isSettings = pathname.startsWith(PRODUCT_SHELL_ROUTES.accountSettings);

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

  if (isSettings) {
    return (
      <nav
        ref={navRef}
        id={id}
        className="product-shell-sidebar"
        aria-label="Account and settings navigation"
      >
        <ProductSettingsSidebar disabled={inert} />
      </nav>
    );
  }

  if (navigationMode === "global") {
    return <GlobalNavigationSidebar id={id} inert={inert} />;
  }

  if (navigationMode === "global-v2") {
    return (
      <GlobalNavigationV2Sidebar
        id={id}
        inert={inert}
        showCollapse={showNavCollapse}
        onToggleFocus={onToggleFocus}
      />
    );
  }

  return (
    <nav ref={navRef} id={id} className="product-shell-sidebar" aria-label="Product navigation">
      <div className="product-shell-sidebar__top">
        <ProductOrgMenu disabled={inert} />

        <NavLink
          to={PRODUCT_SHELL_ROUTES.setupGuide}
          end
          className={({ isActive }) =>
            `product-shell-sidebar__setup${isActive ? " product-shell-sidebar__setup--active" : ""}`
          }
        >
          <span className="product-shell-sidebar__setup-label">
            <ShellIcon icon={IconCircleCheck} size={14} />
            {PRODUCT_SHELL_SETUP.label}
          </span>
          <p className="product-shell-sidebar__setup-next">{PRODUCT_SHELL_SETUP.nextStep}</p>
          <span
            className="product-shell-sidebar__progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={PRODUCT_SHELL_SETUP.progress}
            aria-label="Setup progress"
          >
            <span
              className="product-shell-sidebar__progress-fill"
              style={{ width: `${PRODUCT_SHELL_SETUP.progress}%` }}
            />
          </span>
        </NavLink>
      </div>

      <div className="product-shell-sidebar__nav">
        {PRODUCT_SHELL_NAV_GROUPS.map((group) => {
          // V2/V3 feeds use one primary overview destination, so hide Insights and Pulse.
          const overviewItems = useHomeNavigation
            ? group.items.filter((item) => item.id !== "insights" && item.id !== "pulse")
            : group.items;
          const items =
            feedVersion === "v3" && group.id === "overview"
              ? [V3_HOME_NAV_ITEM, ...overviewItems]
              : overviewItems;

          if (items.length === 0) return null;

          const headingId = group.label ? `product-shell-nav-${group.id}` : undefined;

          return (
            <div key={group.id} className="product-shell-sidebar__area">
              {group.label ? (
                <p id={headingId} className="product-shell-sidebar__area-label">
                  {group.label}
                </p>
              ) : null}
              <ul
                className="product-shell-sidebar__group"
                {...(headingId
                  ? { "aria-labelledby": headingId }
                  : { "aria-label": "Shortcuts" })}
              >
                {items.map((item) => {
                  const visibleItem =
                    item.id === "business-feed" && useHomeNavigation
                      ? {
                          ...item,
                          label: useAskCopilotNavigation ? "Ask Copilot" : "Home",
                          icon: useAskCopilotNavigation ? IconSparkles : IconHome,
                        }
                      : item;

                  return item.children ? (
                    <ProductNestedNavItem
                      key={item.id}
                      item={{ ...visibleItem, children: item.children }}
                      disabled={inert}
                    />
                  ) : item.opensSubmenu ? (
                    <ProductBankAccountsNavItem key={item.id} item={visibleItem} disabled={inert} />
                  ) : (
                    <SidebarNavItem
                      key={item.id}
                      item={visibleItem}
                      badgeOverride={
                        item.id === "business-feed"
                          ? showBusinessFeedNavBadge
                            ? businessFeedBadgeCount
                            : 0
                          : undefined
                      }
                      onNavigate={item.id === "business-feed" ? returnToHub : undefined}
                    />
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
