import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import {
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_ROUTES,
  PRODUCT_SHELL_SETUP,
  type ProductShellNavItem,
} from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import type { CopilotNavMotion } from "./copilotNavMotion";
import ProductOrgMenu from "./ProductOrgMenu";
import ProductBankAccountsNavItem from "./ProductBankAccountsNavItem";
import ProductSidebarCopilot from "./ProductSidebarCopilot";
import ShellIcon from "./ShellIcon";

type ProductSidebarProps = {
  id?: string;
  /** When true, sidebar is off-canvas and should be excluded from focus. */
  inert?: boolean;
  navMotion?: CopilotNavMotion;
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
  navMotion = "idle",
}: ProductSidebarProps) {
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { returnToHub, businessFeedBadgeCount } = useAskSageCopilot();
  const isBusinessFeed = pathname === PRODUCT_SHELL_ROUTES.businessFeed;

  const showProductNav = !isBusinessFeed || navMotion === "to-copilot";
  const showCopilotNav = isBusinessFeed || navMotion === "to-product";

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

  const sidebarClassName = [
    "product-shell-sidebar",
    isBusinessFeed ? "product-shell-sidebar--copilot" : "",
    navMotion === "to-copilot" ? "product-shell-sidebar--to-copilot" : "",
    navMotion === "to-product" ? "product-shell-sidebar--to-product" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav
      ref={navRef}
      id={id}
      className={sidebarClassName}
      aria-label={isBusinessFeed ? "Ask Sage Copilot navigation" : "Product navigation"}
    >
      <div className="product-shell-sidebar__stage">
        {showProductNav ? (
          <div className="product-shell-sidebar__view product-shell-sidebar__view--product">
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
                  <ShellIcon icon={CheckCircle2} size={14} />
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
                      {group.items.map((item) =>
                        item.opensSubmenu ? (
                          <ProductBankAccountsNavItem
                            key={item.id}
                            item={item}
                            disabled={inert}
                          />
                        ) : (
                          <SidebarNavItem
                            key={item.id}
                            item={item}
                            badgeOverride={
                              item.id === "business-feed" ? businessFeedBadgeCount : undefined
                            }
                            onNavigate={
                              item.id === "business-feed" ? returnToHub : undefined
                            }
                          />
                        ),
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {showCopilotNav ? (
          <div className="product-shell-sidebar__view product-shell-sidebar__view--copilot">
            <ProductSidebarCopilot disabled={inert} />
          </div>
        ) : null}
      </div>
    </nav>
  );
}
