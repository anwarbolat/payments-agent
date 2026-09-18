import { useId } from "react";
import { IconArrowsLeftRight, IconLogout, IconSettings } from "@tabler/icons-react";
import Portrait from "carbon-react/lib/components/portrait";
import {
  getProductShellUser,
  getProductShellUserAvatarSrc,
  PRODUCT_SHELL_ROUTES,
} from "../../data/productShellNav";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { useLocation, useNavigate } from "react-router-dom";
import { endDemoSession, GET_STARTED_ROUTE } from "../../utils/demoAuthSession";
import ShellIcon from "./ShellIcon";

export default function ProductProfileMenu() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { audience, mode, setAudience } = useNavigationPreferences();
  const shellUser = getProductShellUser({ audience, mode, pathname });
  const avatarSrc = getProductShellUserAvatarSrc(audience, { mode, pathname });
  const isAccountantView = audience === "accountant";
  const switchAudienceLabel = isAccountantView
    ? "Switch to Business owner"
    : "Switch to Accountant";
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
    "product-shell-header__profile-menu",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="product-shell-header__profile-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`product-shell-header__avatar-btn${isMenuOpen ? " product-shell-header__avatar-btn--open" : ""}`}
        aria-label={`${shellUser.name} profile`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        onClick={toggleMenu}
      >
        <Portrait
          src={avatarSrc}
          initials={shellUser.initials}
          alt={shellUser.name}
          size="S"
          shape="circle"
          variant="black"
        />
      </button>

      {isMenuMounted ? (
        <div id={menuId} className={menuClassName} role="menu" aria-label="Profile options">
          <ul className="product-shell-sidebar__org-menu-list" role="none">
            <li role="none">
              <button
                type="button"
                role="menuitem"
                className="product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action"
                onClick={() => {
                  closeMenu();
                  const nextAudience = isAccountantView ? "business-owner" : "accountant";
                  setAudience(nextAudience);
                  navigate(
                    nextAudience === "accountant"
                      ? PRODUCT_SHELL_ROUTES.clients
                      : PRODUCT_SHELL_ROUTES.businessFeed,
                  );
                }}
              >
                <span className="product-shell-sidebar__org-menu-icon" aria-hidden>
                  <ShellIcon icon={IconArrowsLeftRight} size={16} />
                </span>
                <span className="product-shell-sidebar__org-menu-label">{switchAudienceLabel}</span>
              </button>
            </li>
            <li role="none">
              <button
                type="button"
                role="menuitem"
                className="product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action"
                onClick={() => {
                  closeMenu();
                  navigate("/settings/preferences");
                }}
              >
                <span className="product-shell-sidebar__org-menu-icon" aria-hidden>
                  <ShellIcon icon={IconSettings} size={16} />
                </span>
                <span className="product-shell-sidebar__org-menu-label">User preferences</span>
              </button>
            </li>
            <li role="none">
              <button
                type="button"
                role="menuitem"
                className="product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action"
                onClick={() => {
                  endDemoSession();
                  navigate(GET_STARTED_ROUTE, { replace: true });
                }}
              >
                <span className="product-shell-sidebar__org-menu-icon" aria-hidden>
                  <ShellIcon icon={IconLogout} size={16} />
                </span>
                <span className="product-shell-sidebar__org-menu-label">Sign out</span>
              </button>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
