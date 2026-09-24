import { useEffect, useId, useMemo, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { itemMatchesPath, type GlobalNavigationItem } from "../../data/globalNavigation";
import { useCompactNavLabel } from "../../hooks/useCompactNavLabel";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import ShellIcon from "./ShellIcon";

export type GlobalNavigationItemWithChildren = GlobalNavigationItem & {
  children: GlobalNavigationItem[];
};

type GlobalNavigationV2NestedNavItemProps = {
  item: GlobalNavigationItemWithChildren;
  onNavNavigate?: () => void;
};

/** Expandable V2 panel row — same interaction as Bank Accounts in the legacy sidebar. */
export default function GlobalNavigationV2NestedNavItem({
  item,
  onNavNavigate,
}: GlobalNavigationV2NestedNavItemProps) {
  const menuId = useId();
  const wrapRef = useRef<HTMLLIElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { navTabAppearance } = useNavigationPreferences();
  const iconsOnlyMenu = navTabAppearance === "icons-only";
  const [flyoutOpen, setFlyoutOpen] = useState(false);
  const parentPath = item.path ?? item.children[0]?.path ?? "/";
  const compactLabel = useCompactNavLabel(item.label, {
    navItem: { id: item.id, path: parentPath },
  });

  const activeChildId = useMemo(() => {
    const exactMatch = item.children.find((child) => child.path === pathname);
    if (exactMatch) return exactMatch.id;

    return item.children
      .filter((child) => itemMatchesPath(pathname, child))
      .sort((first, second) => second.path.length - first.path.length)[0]?.id;
  }, [item.children, pathname]);

  const isSectionRoute = pathname === parentPath || activeChildId !== undefined;
  const isOpen = iconsOnlyMenu ? flyoutOpen : isSectionRoute;

  useEffect(() => {
    if (!iconsOnlyMenu) return;
    setFlyoutOpen(false);
  }, [iconsOnlyMenu, pathname]);

  useEffect(() => {
    if (!iconsOnlyMenu || !flyoutOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current?.contains(event.target as Node)) return;
      setFlyoutOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFlyoutOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [flyoutOpen, iconsOnlyMenu]);

  const triggerButton = (
    <button
      type="button"
      className={`product-shell-sidebar__item global-navigation-v2__item${
        isSectionRoute ? " product-shell-sidebar__item--active" : ""
      }`}
      aria-expanded={isOpen}
      aria-controls={menuId}
      aria-haspopup="menu"
      aria-label={item.label}
      data-compact-label={compactLabel}
      onClick={() => {
        onNavNavigate?.();
        if (iconsOnlyMenu) {
          setFlyoutOpen((open) => !open);
          return;
        }
        navigate(parentPath);
      }}
    >
      <span className="product-shell-sidebar__item-icon" aria-hidden>
        <ShellIcon icon={item.icon} size={17} />
      </span>
      <span className="product-shell-sidebar__item-label">{item.label}</span>
    </button>
  );

  const flyoutMenu = (
    <div
      id={menuId}
      role="menu"
      className={`product-shell-sidebar__bank-menu${
        iconsOnlyMenu ? " product-shell-sidebar__bank-menu--flyout" : ""
      }${isOpen ? " product-shell-sidebar__bank-menu--open" : ""}`}
      aria-hidden={!isOpen}
    >
      {iconsOnlyMenu ? (
        <p className="product-shell-sidebar__bank-menu-heading">{item.label}</p>
      ) : null}
      <ul className="product-shell-sidebar__bank-menu-list" aria-label={`${item.label} sections`}>
        {item.children.map((child) => (
          <li key={child.id}>
            <NavLink
              to={child.path}
              end={child.end}
              role="menuitem"
              className={`product-shell-sidebar__bank-menu-item${
                activeChildId === child.id
                  ? " product-shell-sidebar__bank-menu-item--active"
                  : ""
              }`}
              tabIndex={isOpen ? undefined : -1}
              onClick={() => {
                onNavNavigate?.();
                if (iconsOnlyMenu) setFlyoutOpen(false);
              }}
            >
              <span className="product-shell-sidebar__bank-menu-item-label">{child.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <li
      ref={wrapRef}
      className={`product-shell-sidebar__bank-wrap${
        isOpen ? " product-shell-sidebar__bank-wrap--open" : ""
      }${iconsOnlyMenu ? " product-shell-sidebar__bank-wrap--flyout" : ""}`}
    >
      {iconsOnlyMenu ? (
        <div className="product-shell-sidebar__nav-flyout-anchor">
          {triggerButton}
          {flyoutMenu}
        </div>
      ) : (
        <>
          {triggerButton}
          {flyoutMenu}
        </>
      )}
    </li>
  );
}
