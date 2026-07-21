import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { IconChevronDown, IconPlus, IconSettings, IconUsers } from "@tabler/icons-react";
import {
  PRODUCT_SHELL_ORG,
  PRODUCT_SHELL_ROUTES,
  PRODUCT_SHELL_SAGE_LOGO_SRC,
} from "../../data/productShellNav";
import ShellIcon from "./ShellIcon";

const MENU_ANIM_MS = 280;

type ProductOrgMenuProps = {
  disabled?: boolean;
};

type MenuMotion = "closed" | "entering" | "open" | "closing";

export default function ProductOrgMenu({ disabled = false }: ProductOrgMenuProps) {
  const navigate = useNavigate();
  const menuId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [menuMotion, setMenuMotion] = useState<MenuMotion>("closed");

  const isMenuMounted = menuMotion !== "closed";
  const isMenuOpen = menuMotion === "entering" || menuMotion === "open";

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current != null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMenu = useCallback(() => {
    clearCloseTimer();
    setMenuMotion((motion) => {
      if (motion === "closed" || motion === "closing") return motion;
      return "closing";
    });
    closeTimerRef.current = window.setTimeout(() => {
      setMenuMotion("closed");
      closeTimerRef.current = null;
    }, MENU_ANIM_MS);
  }, [clearCloseTimer]);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setMenuMotion("entering");
  }, [clearCloseTimer]);

  const toggleMenu = () => {
    if (isMenuOpen) closeMenu();
    else openMenu();
  };

  useEffect(() => {
    if (menuMotion !== "entering") return;

    const frame = window.requestAnimationFrame(() => {
      setMenuMotion("open");
    });

    return () => window.cancelAnimationFrame(frame);
  }, [menuMotion]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) closeMenu();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen, closeMenu]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  const menuClassName = [
    "product-shell-sidebar__org-menu",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="product-shell-sidebar__org-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`product-shell-sidebar__org${isMenuOpen ? " product-shell-sidebar__org--open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        aria-label={`Business menu. Current: ${PRODUCT_SHELL_ORG.name}`}
        disabled={disabled}
        onClick={toggleMenu}
      >
        <span className="product-shell-sidebar__org-mark" aria-hidden>
          <img
            src={PRODUCT_SHELL_SAGE_LOGO_SRC}
            alt=""
            className="product-shell-sidebar__org-icon"
            width={24}
            height={24}
          />
        </span>
        <span className="product-shell-sidebar__org-name">{PRODUCT_SHELL_ORG.name}</span>
        <span className="product-shell-sidebar__org-caret" aria-hidden>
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
                  <ShellIcon icon={IconUsers} size={16} />
                </span>
                <span className="product-shell-sidebar__org-menu-label">Manage users</span>
              </button>
            </li>
            <li role="none" style={{ "--org-menu-item-delay": "110ms" } as CSSProperties}>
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
