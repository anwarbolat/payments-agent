import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useLocalStorage } from "uifork";
import { IconCircleCheck, IconHome } from "@tabler/icons-react";
import {
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_ROUTES,
  PRODUCT_SHELL_SETUP,
  type ProductShellNavItem,
} from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ProductOrgMenu from "./ProductOrgMenu";
import ProductBankAccountsNavItem from "./ProductBankAccountsNavItem";
import ProductSettingsSidebar from "./ProductSettingsSidebar";
import ShellIcon from "./ShellIcon";

type ProductSidebarProps = {
  id?: string;
  /** When true, sidebar is off-canvas and should be excluded from focus. */
  inert?: boolean;
};

/** Matches ForkedComponent id in BusinessFeed.tsx — uifork stores the active version under this key. */
const BUSINESS_FEED_UIFORK_STORAGE_KEY = "uifork-component-BusinessFeed";

/** PROTOTYPE: former v3 id after rename — treat as the current Home feed version. */
function resolveBusinessFeedUiforkVersion(stored: string): string {
  return stored === "v3" ? "v2" : stored;
}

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

export default function ProductSidebar({ id, inert = false }: ProductSidebarProps) {
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { returnToHub, businessFeedBadgeCount } = useAskSageCopilot();
  const [businessFeedUiforkVersion] = useLocalStorage(BUSINESS_FEED_UIFORK_STORAGE_KEY, "v1", true);
  const feedVersion = resolveBusinessFeedUiforkVersion(businessFeedUiforkVersion);
  const showBusinessFeedNavBadge = feedVersion === "v1";
  const useHomeNavigation = feedVersion === "v2";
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
          // v2 Home feed: drop Insights and Pulse — Home is the sole overview shortcut.
          const items = useHomeNavigation
            ? group.items.filter((item) => item.id !== "insights" && item.id !== "pulse")
            : group.items;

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
                      ? { ...item, label: "Home", icon: IconHome }
                      : item;

                  return item.opensSubmenu ? (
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
