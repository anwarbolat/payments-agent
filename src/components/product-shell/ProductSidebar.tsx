import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_ROUTES,
  type ProductShellNavItem,
} from "../../data/productShellNav";
import { type NavigationMode, usesFlatSettingsShell } from "../../data/globalNavigation";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { useBusinessFeedNavLabel } from "../../hooks/useBusinessFeedNavLabel";
import { useCompactNavLabel } from "../../hooks/useCompactNavLabel";
import ProductOrgMenu from "./ProductOrgMenu";
import ProductBankAccountsNavItem from "./ProductBankAccountsNavItem";
import ProductNestedNavItem from "./ProductNestedNavItem";
import ProductSettingsSidebar from "./ProductSettingsSidebar";
import ShellIcon from "./ShellIcon";
import GlobalNavigationSidebar from "./GlobalNavigationSidebar";
import GlobalNavigationV2Sidebar from "./GlobalNavigationV2Sidebar";
import ProductShellSetupGuideLink from "./ProductShellSetupGuideLink";

type ProductSidebarProps = {
  id?: string;
  /** When true, sidebar is off-canvas and should be excluded from focus. */
  inert?: boolean;
  navigationMode?: NavigationMode;
  showNavCollapse?: boolean;
  onToggleFocus?: () => void;
};

function SidebarNavItem({
  item,
  onNavigate,
  onNavNavigate,
  badgeOverride,
}: {
  item: ProductShellNavItem;
  onNavigate?: () => void;
  onNavNavigate?: () => void;
  /** When set, replaces the static badge from nav data (e.g. live To review count). */
  badgeOverride?: number;
}) {
  const compactLabel = useCompactNavLabel(item.label, {
    navItem: { id: item.id, path: item.path ?? "" },
  });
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
        data-compact-label={compactLabel}
        className={({ isActive }) =>
          `product-shell-sidebar__item${isActive ? " product-shell-sidebar__item--active" : ""}`
        }
        onClick={() => {
          onNavNavigate?.();
          onNavigate?.();
        }}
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
  const { audience, persona, selectedClientId } = useNavigationPreferences();
  const { returnToHub, dismissChatIfOpen } = useAskSageCopilot();
  const businessFeedLabel = useBusinessFeedNavLabel();
  const isSettings = pathname.startsWith(PRODUCT_SHELL_ROUTES.accountSettings);
  const keepFlatNavOnSettings = usesFlatSettingsShell(audience, persona, selectedClientId);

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

  if (isSettings && !keepFlatNavOnSettings) {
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

        <ProductShellSetupGuideLink />
      </div>

      <div className="product-shell-sidebar__nav">
        {PRODUCT_SHELL_NAV_GROUPS.map((group) => {
          const items = group.items;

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
                  const navItem =
                    item.id === "business-feed" ? { ...item, label: businessFeedLabel } : item;

                  return item.children ? (
                    <ProductNestedNavItem
                      key={item.id}
                      item={{ ...item, children: item.children }}
                      disabled={inert}
                    />
                  ) : item.opensSubmenu ? (
                    <ProductBankAccountsNavItem key={item.id} item={navItem} disabled={inert} />
                  ) : (
                    <SidebarNavItem
                      key={item.id}
                      item={navItem}
                      onNavNavigate={dismissChatIfOpen}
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
