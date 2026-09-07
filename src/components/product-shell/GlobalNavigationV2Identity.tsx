import { useId, useLayoutEffect, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { IconChevronDown, IconPlus, IconSettings } from "@tabler/icons-react";
import { getWorkspaceDisplayName, PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2IdentityProps = {
  disabled?: boolean;
};

/**
 * Business name control for Global Navigation V2.
 * Lives in the secondary panel, beside the Sage mark in the icon rail.
 */
export default function GlobalNavigationV2Identity({
  disabled = false,
}: GlobalNavigationV2IdentityProps) {
  const navigate = useNavigate();
  const { audience } = useNavigationPreferences();
  const workspaceName = getWorkspaceDisplayName(audience);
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

  // PROTOTYPE: measure the name+chevron so search can sit after it,
  // without stretching this control to the nav width.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const identity = wrap?.closest(".global-navigation-v2__identity");
    const shell = wrap?.closest(".product-shell");
    if (!(identity instanceof HTMLElement) || !(shell instanceof HTMLElement)) return;

    const publishWidth = () => {
      shell.style.setProperty("--global-nav-identity-used", `${identity.offsetWidth}px`);
    };

    publishWidth();
    const observer = new ResizeObserver(publishWidth);
    observer.observe(identity);
    return () => {
      observer.disconnect();
      shell.style.removeProperty("--global-nav-identity-used");
    };
  }, [wrapRef]);

  const menuClassName = [
    "product-shell-sidebar__org-menu",
    "global-navigation-v2__business-menu",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="global-navigation-v2__business-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`global-navigation-v2__business${
          isMenuOpen ? " global-navigation-v2__business--open" : ""
        }`}
        aria-label={`Business menu. Current: ${workspaceName}`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        disabled={disabled}
        onClick={toggleMenu}
      >
        <span className="global-navigation-v2__business-name">{workspaceName}</span>
        <span className="global-navigation-v2__business-caret" aria-hidden>
          <ShellIcon icon={IconChevronDown} size={14} />
        </span>
      </button>

      {isMenuMounted ? (
        <div id={menuId} className={menuClassName} role="menu" aria-label="Business options">
          <ul className="product-shell-sidebar__org-menu-list" role="none">
            <li role="none" style={{ "--org-menu-item-delay": "40ms" } as CSSProperties}>
              <button
                type="button"
                role="menuitem"
                className="product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action"
                onClick={() => {
                  closeMenu();
                  navigate(PRODUCT_SHELL_ROUTES.accountSettings);
                }}
              >
                <span className="product-shell-sidebar__org-menu-icon" aria-hidden>
                  <ShellIcon icon={IconSettings} size={16} />
                </span>
                <span className="product-shell-sidebar__org-menu-label">Account and settings</span>
              </button>
            </li>
            <li role="none" style={{ "--org-menu-item-delay": "75ms" } as CSSProperties}>
              <button
                type="button"
                role="menuitem"
                className="product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action"
                onClick={closeMenu}
              >
                <span className="product-shell-sidebar__org-menu-icon" aria-hidden>
                  <ShellIcon icon={IconPlus} size={16} />
                </span>
                <span className="product-shell-sidebar__org-menu-label">Add new business</span>
              </button>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
