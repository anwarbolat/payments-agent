import { useId } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  PRODUCT_SHELL_BANK_ACCOUNTS,
  PRODUCT_SHELL_ROUTES,
  type ProductShellNavItem,
} from "../../data/productShellNav";
import { useCompactNavLabel } from "../../hooks/useCompactNavLabel";
import ShellIcon from "./ShellIcon";

type ProductBankAccountsNavItemProps = {
  item: ProductShellNavItem;
  disabled?: boolean;
};

function accountIdFromPath(pathname: string) {
  const match = pathname.match(/^\/bank\/([^/]+)/);
  return match?.[1];
}

/**
 * Bank Accounts nav control — expands connected accounts directly
 * beneath the trigger. Clicking the parent opens the submenu and the
 * combined all-accounts stream; choosing an account opens its detail screen.
 */
export default function ProductBankAccountsNavItem({
  item,
  disabled = false,
}: ProductBankAccountsNavItemProps) {
  const menuId = useId();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const bankingPath = item.path ?? PRODUCT_SHELL_ROUTES.banking;
  const isBankingRoute = pathname === bankingPath || pathname.startsWith(`${bankingPath}/`);
  const activeAccountId = accountIdFromPath(pathname);
  const isOpen = isBankingRoute;
  const compactLabel = useCompactNavLabel(item.label, { path: bankingPath });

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
          isBankingRoute || isOpen ? " product-shell-sidebar__item--active" : ""
        }`}
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={item.label}
        data-compact-label={compactLabel}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          // Open the account list and show the combined all-accounts stream.
          navigate(bankingPath);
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
          aria-label="Connected bank accounts"
        >
          {PRODUCT_SHELL_BANK_ACCOUNTS.map((account) => {
            const isActive = activeAccountId === account.id;

            return (
              <li key={account.id}>
                <NavLink
                  to={account.path}
                  title={account.name}
                  className={`product-shell-sidebar__bank-menu-item${
                    isActive ? " product-shell-sidebar__bank-menu-item--active" : ""
                  }`}
                  tabIndex={isOpen ? undefined : -1}
                >
                  <span className="product-shell-sidebar__bank-menu-item-label">
                    {account.name}
                  </span>
                  <span
                    className="product-shell-sidebar__badge"
                    aria-label={`${account.transactionCount} transactions`}
                  >
                    {account.transactionCount}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}
