import { useId, useState } from "react";
import { IconChevronDown, IconCheck } from "@tabler/icons-react";
import {
  GLOBAL_NAVIGATION_APPS,
  GLOBAL_NAVIGATION_CURRENT_APP,
} from "../../data/globalNavigation";
import { PRODUCT_SHELL_SAGE_LOGO_SRC } from "../../data/productShellNav";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import ShellIcon from "./ShellIcon";

type GlobalAppSwitcherProps = {
  disabled?: boolean;
};

export default function GlobalAppSwitcher({ disabled = false }: GlobalAppSwitcherProps) {
  const menuId = useId();
  const [previewMessage, setPreviewMessage] = useState("");
  const { audience } = useNavigationPreferences();
  const {
    closeMenu,
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu();
  const apps = GLOBAL_NAVIGATION_APPS[audience];

  const menuClassName = [
    "product-shell-sidebar__org-menu",
    "global-app-switcher__menu",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="global-app-switcher">
      <button
        ref={triggerRef}
        type="button"
        className={`global-app-switcher__trigger${
          isMenuOpen ? " global-app-switcher__trigger--open" : ""
        }`}
        aria-label={`Switch app. Current app: ${GLOBAL_NAVIGATION_CURRENT_APP.label}`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        data-compact-label="Switch app"
        disabled={disabled}
        onClick={() => {
          setPreviewMessage("");
          toggleMenu();
        }}
      >
        <span className="global-app-switcher__icon" aria-hidden>
          <img
            src={PRODUCT_SHELL_SAGE_LOGO_SRC}
            alt=""
            className="global-app-switcher__logo"
            width={24}
            height={24}
          />
        </span>
        <span className="global-app-switcher__copy">
          <span className="global-app-switcher__name">
            {GLOBAL_NAVIGATION_CURRENT_APP.label}
          </span>
        </span>
        <span className="global-app-switcher__caret" aria-hidden>
          <ShellIcon icon={IconChevronDown} size={14} />
        </span>
      </button>

      {isMenuMounted ? (
        <div id={menuId} className={menuClassName} role="menu" aria-label="Available Sage apps">
          <p className="global-app-switcher__menu-label">
            {audience === "accountant" ? "Accountant apps" : "Business apps"}
          </p>
          <ul className="product-shell-sidebar__org-menu-list" role="none">
            {apps.map((app) => {
              const isCurrent = app.id === GLOBAL_NAVIGATION_CURRENT_APP.id;

              return (
                <li key={app.id} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    className={`product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action${
                      isCurrent ? " product-shell-sidebar__org-menu-item--current" : ""
                    }`}
                    onClick={() => {
                      if (isCurrent) {
                        closeMenu();
                        return;
                      }

                      setPreviewMessage(`${app.label} app content is outside this prototype.`);
                    }}
                  >
                    <span className="product-shell-sidebar__org-menu-icon" aria-hidden>
                      <ShellIcon icon={app.icon} size={16} />
                    </span>
                    <span className="product-shell-sidebar__org-menu-label">{app.label}</span>
                    {isCurrent ? (
                      <span className="global-app-switcher__current" aria-label="Current app">
                        <ShellIcon icon={IconCheck} size={14} />
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
          {previewMessage ? (
            <p className="global-app-switcher__message" role="status">
              {previewMessage}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
