import { useEffect, useId, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  PRODUCT_SHELL_BANK_ACCOUNTS,
  PRODUCT_SHELL_ROUTES,
  type ProductShellNavItem,
} from "../../data/productShellNav";
import ShellIcon from "./ShellIcon";

type ProductBankAccountsNavItemProps = {
  item: ProductShellNavItem;
  disabled?: boolean;
};

function accountIdFromPath(pathname: string) {
  const match = pathname.match(/^\/spend\/banking\/([^/]+)/);
  return match?.[1];
}

/**
 * Bank Accounts nav control — expands connected accounts directly
 * beneath the trigger. Clicking the parent opens the submenu and the
 * Bank Accounts landing page; choosing an account opens its detail screen.
 */
export default function ProductBankAccountsNavItem({
  item,
  disabled = false,
}: ProductBankAccountsNavItemProps) {
  const menuId = useId();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const bankingPath = item.path ?? PRODUCT_SHELL_ROUTES.banking;
  const isBankingRoute = pathname.startsWith("/spend/banking");
  const activeAccountId = accountIdFromPath(pathname);
  const [isOpen, setIsOpen] = useState(isBankingRoute);

  // Keep submenu open on banking routes; collapse when navigating elsewhere.
  useEffect(() => {
    setIsOpen(isBankingRoute);
  }, [pathname, isBankingRoute]);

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
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          // Open the account list and show the Bank Accounts landing page.
          setIsOpen(true);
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
