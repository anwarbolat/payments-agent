import { useId, useMemo } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { itemMatchesPath, type GlobalNavigationItem } from "../../data/globalNavigation";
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
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const parentPath = item.path ?? item.children[0]?.path ?? "/";

  const activeChildId = useMemo(() => {
    const exactMatch = item.children.find((child) => child.path === pathname);
    if (exactMatch) return exactMatch.id;

    return item.children
      .filter((child) => itemMatchesPath(pathname, child))
      .sort((first, second) => second.path.length - first.path.length)[0]?.id;
  }, [item.children, pathname]);

  const isSectionRoute = pathname === parentPath || activeChildId !== undefined;
  const isOpen = isSectionRoute;

  return (
    <li
      className={`product-shell-sidebar__bank-wrap${
        isOpen ? " product-shell-sidebar__bank-wrap--open" : ""
      }`}
    >
      <button
        type="button"
        className={`product-shell-sidebar__item global-navigation-v2__item${
          isSectionRoute ? " product-shell-sidebar__item--active" : ""
        }`}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => {
          onNavNavigate?.();
          navigate(parentPath);
        }}
      >
        <span className="product-shell-sidebar__item-icon" aria-hidden>
          <ShellIcon icon={item.icon} size={17} />
        </span>
        <span className="product-shell-sidebar__item-label">{item.label}</span>
      </button>

      <div
        id={menuId}
        className={`product-shell-sidebar__bank-menu${
          isOpen ? " product-shell-sidebar__bank-menu--open" : ""
        }`}
        aria-hidden={!isOpen}
      >
        <ul className="product-shell-sidebar__bank-menu-list" aria-label={`${item.label} sections`}>
          {item.children.map((child) => (
            <li key={child.id}>
              <NavLink
                to={child.path}
                end={child.end}
                className={`product-shell-sidebar__bank-menu-item${
                  activeChildId === child.id
                    ? " product-shell-sidebar__bank-menu-item--active"
                    : ""
                }`}
                tabIndex={isOpen ? undefined : -1}
                onClick={() => onNavNavigate?.()}
              >
                <span className="product-shell-sidebar__bank-menu-item-label">{child.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
