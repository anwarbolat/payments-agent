import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import {
  PRODUCT_SHELL_NAV_GROUPS,
  PRODUCT_SHELL_ROUTES,
  PRODUCT_SHELL_SETUP,
  type ProductShellNavItem,
} from "../../data/productShellNav";
import type { CopilotNavMotion } from "./copilotNavMotion";
import ProductOrgMenu from "./ProductOrgMenu";
import ProductSidebarCopilot from "./ProductSidebarCopilot";
import ShellCopilotIcon from "./ShellCopilotIcon";
import ShellIcon from "./ShellIcon";
import { useAskSageCopilot } from "./AskSageCopilotContext";

type ProductSidebarProps = {
  id?: string;
  /** When true, sidebar is off-canvas and should be excluded from focus. */
  inert?: boolean;
  navMotion?: CopilotNavMotion;
};

function SidebarNavItem({
  item,
  disabled = false,
  onNavigate,
}: {
  item: ProductShellNavItem;
  disabled?: boolean;
  onNavigate?: () => void;
}) {
  const icon =
    item.iconKind === "copilot-white" ? (
      <ShellCopilotIcon className="product-shell-sidebar__copilot-mark-icon" />
    ) : item.icon ? (
      <ShellIcon icon={item.icon} size={16} />
    ) : null;

  const iconClassName = [
    "product-shell-sidebar__item-icon",
    item.iconKind === "copilot-white" ? "product-shell-sidebar__item-icon--copilot-mark" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const label = (
    <>
      <span className={iconClassName} aria-hidden>
        {icon}
      </span>
      <span className="product-shell-sidebar__item-label">{item.label}</span>
      {item.badge != null ? (
        <span className="product-shell-sidebar__badge" aria-label={`${item.badge} notifications`}>
          {item.badge}
        </span>
      ) : null}
    </>
  );

  if (item.action === "create") {
    return (
      <li>
        {/* PROTOTYPE: Create opens no menu yet — wire to a create picker when exploring that flow. */}
        <button type="button" className="product-shell-sidebar__item" disabled={disabled}>
          {label}
        </button>
      </li>
    );
  }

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
  const { returnToHub } = useAskSageCopilot();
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

              <button type="button" className="product-shell-sidebar__setup">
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
              </button>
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
                      {group.items.map((item) => (
                        <SidebarNavItem
                          key={item.id}
                          item={item}
                          disabled={inert}
                          onNavigate={
                            item.id === "business-feed" ? returnToHub : undefined
                          }
                        />
                      ))}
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
