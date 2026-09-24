import { useId, type CSSProperties } from "react";
import { IconPlus } from "@tabler/icons-react";
import { GLOBAL_CREATE_MENU_ITEMS } from "../../data/globalCreateMenuData";
import { useGlobalCreateActions } from "../../hooks/useGlobalCreateActions";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import { formatShortcut } from "../../utils/keyboardShortcuts";
import ShellIcon from "./ShellIcon";

export default function ProductGlobalCreateMenu() {
  const menuId = useId();
  const { runCreateAction } = useGlobalCreateActions();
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
    "product-shell-global-create__panel",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="product-shell-global-create">
      <button
        ref={triggerRef}
        type="button"
        className={`product-shell-header__icon-btn product-shell-global-create__trigger${
          isMenuOpen ? " product-shell-global-create__trigger--open" : ""
        }`}
        aria-label="Create new"
        data-compact-label="Create"
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        onClick={toggleMenu}
      >
        <ShellIcon icon={IconPlus} size={18} />
      </button>

      {isMenuMounted ? (
        <div id={menuId} className={menuClassName} role="menu" aria-label="Create new">
          <ul className="product-shell-sidebar__org-menu-list" role="none">
            {GLOBAL_CREATE_MENU_ITEMS.map((item, index) => (
              <li
                key={item.id}
                role="none"
                style={{ "--org-menu-item-delay": `${40 + index * 35}ms` } as CSSProperties}
              >
                <button
                  type="button"
                  role="menuitem"
                  className="product-shell-sidebar__org-menu-item product-shell-sidebar__org-menu-item--action product-shell-global-create__menu-item"
                  onClick={() => {
                    closeMenu();
                    runCreateAction(item.id);
                  }}
                >
                  <span className="product-shell-global-create__item">
                    <span className="product-shell-global-create__label">{item.label}</span>
                    <span className="product-shell-global-create__shortcut">
                      {formatShortcut(item.shortcut)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
