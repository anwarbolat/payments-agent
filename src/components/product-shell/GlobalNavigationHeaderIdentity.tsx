import { useId } from "react";
import { useNavigate } from "react-router-dom";
import { IconChevronDown, IconSettings, IconBuilding } from "@tabler/icons-react";
import { PRODUCT_SHELL_ORG, PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import ShellIcon from "./ShellIcon";

export default function GlobalNavigationHeaderIdentity() {
  const navigate = useNavigate();
  const menuId = useId();
  const {
    closeMenu,
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu();

  const menuClassName = [
    "product-shell-sidebar__org-menu",
    "global-navigation-header__business-menu",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="global-navigation-header__identity">
      <div ref={wrapRef} className="global-navigation-header__business-wrap">
        <button
          ref={triggerRef}
          type="button"
          className={`global-navigation-header__business${
            isMenuOpen ? " global-navigation-header__business--open" : ""
          }`}
          aria-label={`Business menu. Current: ${PRODUCT_SHELL_ORG.name}`}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-controls={isMenuMounted ? menuId : undefined}
          onClick={toggleMenu}
        >
          <span className="global-navigation-header__business-name">
            {PRODUCT_SHELL_ORG.name}
          </span>
          <span className="global-navigation-header__business-caret" aria-hidden>
            <ShellIcon icon={IconChevronDown} size={14} />
          </span>
        </button>

        {isMenuMounted ? (
          <div id={menuId} className={menuClassName} role="menu" aria-label="Business settings">
            <ul className="product-shell-sidebar__org-menu-list" role="none">
              <li role="none">
                <button
                  type="button"
                  role="menuitem"
                  className="product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action"
                  onClick={() => {
                    closeMenu();
                    navigate(PRODUCT_SHELL_ROUTES.settings);
                  }}
                >
                  <span className="product-shell-sidebar__org-menu-icon" aria-hidden>
                    <ShellIcon icon={IconSettings} size={16} />
                  </span>
                  <span className="product-shell-sidebar__org-menu-label">
                    Account and settings
                  </span>
                </button>
              </li>
              <li role="none">
                <button
                  type="button"
                  role="menuitem"
                  className="product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action"
                  onClick={() => {
                    closeMenu();
                    navigate("/settings/business-details");
                  }}
                >
                  <span className="product-shell-sidebar__org-menu-icon" aria-hidden>
                    <ShellIcon icon={IconBuilding} size={16} />
                  </span>
                  <span className="product-shell-sidebar__org-menu-label">Business settings</span>
                </button>
              </li>
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
