import { useId, useMemo } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import type { ProductShellNavItem } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useCompactNavLabel } from "../../hooks/useCompactNavLabel";
import ShellIcon from "./ShellIcon";

type ProductNestedNavItemProps = {
  item: ProductShellNavItem & { children: ProductShellNavItem[] };
  disabled?: boolean;
};

function matchesPath(pathname: string, path?: string) {
  return Boolean(path && (pathname === path || pathname.startsWith(`${path}/`)));
}

export default function ProductNestedNavItem({
  item,
  disabled = false,
}: ProductNestedNavItemProps) {
  const menuId = useId();
  const navigate = useNavigate();
  const { dismissChatIfOpen } = useAskSageCopilot();
  const { pathname } = useLocation();
  const parentPath = item.path ?? item.children[0]?.path ?? "/";
  const activeChildId = useMemo(() => {
    const exactMatch = item.children.find((child) => child.path === pathname);
    if (exactMatch) return exactMatch.id;

    return item.children
      .filter((child) => matchesPath(pathname, child.path))
      .sort((first, second) => (second.path?.length ?? 0) - (first.path?.length ?? 0))[0]?.id;
  }, [item.children, pathname]);
  const isSectionRoute = pathname === parentPath || activeChildId !== undefined;
  const isOpen = isSectionRoute;
  const compactLabel = useCompactNavLabel(item.label, { path: parentPath });

  const icon = item.icon ? <ShellIcon icon={item.icon} size={16} /> : null;

  return (
    <li
      className={`product-shell-sidebar__bank-wrap${
        isOpen ? " product-shell-sidebar__bank-wrap--open" : ""
      }`}
    >
      <button
        type="button"
        className={`product-shell-sidebar__item${
          isSectionRoute || isOpen ? " product-shell-sidebar__item--active" : ""
        }`}
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={item.label}
        data-compact-label={compactLabel}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          dismissChatIfOpen();
          // Match Bank Accounts: open the child list and show the section overview.
          navigate(parentPath);
        }}
      >
        <span className="product-shell-sidebar__item-icon" aria-hidden>
          {icon}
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
        <ul
          className="product-shell-sidebar__bank-menu-list"
          aria-label={`${item.label} sections`}
        >
          {item.children.map((child) => (
            <li key={child.id}>
              <NavLink
                to={child.path ?? "#"}
                className={`product-shell-sidebar__bank-menu-item${
                  activeChildId === child.id
                    ? " product-shell-sidebar__bank-menu-item--active"
                    : ""
                }`}
                tabIndex={isOpen ? undefined : -1}
                onClick={() => dismissChatIfOpen()}
              >
                <span className="product-shell-sidebar__bank-menu-item-label">
                  {child.label}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
