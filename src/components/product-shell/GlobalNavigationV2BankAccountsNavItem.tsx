import { useId } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { type GlobalNavigationItem } from "../../data/globalNavigation";
import { useCompactNavLabel } from "../../hooks/useCompactNavLabel";
import { PRODUCT_SHELL_BANK_ACCOUNTS } from "../../data/productShellNav";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2BankAccountsNavItemProps = {
  item: GlobalNavigationItem;
  onNavNavigate?: () => void;
};

function accountIdFromPath(pathname: string) {
  const match = pathname.match(/^\/bank\/([^/]+)/);
  return match?.[1];
}

function isBankTransactionsArea(pathname: string, transactionsPath: string) {
  if (pathname === transactionsPath || pathname.startsWith(`${transactionsPath}/`)) {
    return true;
  }

  return PRODUCT_SHELL_BANK_ACCOUNTS.some(
    (account) => pathname === account.path || pathname.startsWith(`${account.path}/`),
  );
}

/**
 * Transactions with connected-account switcher — same pattern as the ai-accounting
 * Bank Accounts submenu (incoming transactions across Barclays, Starling, Amex).
 */
export default function GlobalNavigationV2BankAccountsNavItem({
  item,
  onNavNavigate,
}: GlobalNavigationV2BankAccountsNavItemProps) {
  const menuId = useId();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const transactionsPath = item.path;
  const isOpen = isBankTransactionsArea(pathname, transactionsPath);
  const activeAccountId = accountIdFromPath(pathname);
  const compactLabel = useCompactNavLabel(item.label, {
    navItem: { id: item.id, path: transactionsPath },
  });

  return (
    <li
      className={`product-shell-sidebar__bank-wrap${
        isOpen ? " product-shell-sidebar__bank-wrap--open" : ""
      }`}
    >
      <button
        type="button"
        className={`product-shell-sidebar__item global-navigation-v2__item${
          isOpen ? " product-shell-sidebar__item--active" : ""
        }`}
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={item.label}
        data-compact-label={compactLabel}
        onClick={() => {
          onNavNavigate?.();
          navigate(transactionsPath);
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
                  onClick={() => onNavNavigate?.()}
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
