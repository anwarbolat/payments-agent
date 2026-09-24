import { useMemo, useRef, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import {
  itemMatchesPath,
  type GlobalNavigationGroup,
  type GlobalNavigationItem,
} from "../../data/globalNavigation";
import { useBusinessFeedNavLabel } from "../../hooks/useBusinessFeedNavLabel";
import { useCompactNavLabelFormatter } from "../../hooks/useCompactNavLabel";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { useVerticalNavOverflow } from "../../hooks/useVerticalNavOverflow";
import GlobalNavigationV2BankAccountsNavItem from "./GlobalNavigationV2BankAccountsNavItem";
import GlobalNavigationV2NavMoreMenu from "./GlobalNavigationV2NavMoreMenu";
import GlobalNavigationV2NestedNavItem from "./GlobalNavigationV2NestedNavItem";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2PanelListProps = {
  groups: GlobalNavigationGroup[];
  ariaLabel: string;
  pathname: string;
  onNavNavigate?: () => void;
  onOpenHome?: () => void;
  footer?: ReactNode;
  activityUnreadBadgeCount?: number;
  /** Flat V2 — split items into rail + ⋯ More when the nav region runs out of height. */
  enableVerticalOverflow?: boolean;
};

type FlatNavEntry = {
  id: string;
  isActive: boolean;
  renderRail: () => ReactNode;
  renderOverflow: () => ReactNode;
};

function isNestedItemActive(item: GlobalNavigationItem, pathname: string) {
  const parentPath = item.path ?? item.children?.[0]?.path ?? "/";
  if (pathname === parentPath) return true;
  return item.children?.some((child) => itemMatchesPath(pathname, child)) ?? false;
}

export default function GlobalNavigationV2PanelList({
  groups,
  ariaLabel,
  pathname,
  onNavNavigate,
  onOpenHome,
  footer,
  activityUnreadBadgeCount = 0,
  enableVerticalOverflow = false,
}: GlobalNavigationV2PanelListProps) {
  const businessFeedLabel = useBusinessFeedNavLabel();
  const { navTabAppearance } = useNavigationPreferences();
  const formatCompactNavLabel = useCompactNavLabelFormatter();
  const iconsOnlyRail = navTabAppearance === "icons-only";
  const navScrollRef = useRef<HTMLDivElement>(null);

  const flatEntries = useMemo(() => {
    const entries: FlatNavEntry[] = [];

    groups.forEach((group) => {
      group.items
        .filter((item) => item.presentation !== "card")
        .forEach((item) => {
          const itemLabel = item.id === "business-feed" ? businessFeedLabel : item.label;

          if (item.opensSubmenu === "bank-accounts") {
            entries.push({
              id: item.id,
              isActive:
                pathname === item.path ||
                pathname.startsWith(`${item.path}/`) ||
                pathname.startsWith("/bank/"),
              renderRail: () => (
                <GlobalNavigationV2BankAccountsNavItem
                  key={item.id}
                  item={item}
                  onNavNavigate={onNavNavigate}
                />
              ),
              renderOverflow: () => (
                <GlobalNavigationV2BankAccountsNavItem
                  key={`${item.id}-overflow`}
                  item={item}
                  onNavNavigate={onNavNavigate}
                />
              ),
            });
            return;
          }

          if (item.children?.length) {
            const children = item.children;
            const nestedItem = { ...item, children };
            entries.push({
              id: item.id,
              isActive: isNestedItemActive(item, pathname),
              renderRail: () => (
                <GlobalNavigationV2NestedNavItem
                  key={item.id}
                  item={nestedItem}
                  onNavNavigate={onNavNavigate}
                />
              ),
              renderOverflow: () => (
                <div key={`${item.id}-overflow`} className="product-shell-sidebar__nav-more-section">
                  {children.map((child) => (
                    <NavLink
                      key={child.id}
                      to={child.path}
                      end={child.end}
                      role="menuitem"
                      className={`product-shell-sidebar__nav-more-item${
                        itemMatchesPath(pathname, child)
                          ? " product-shell-sidebar__nav-more-item--active"
                          : ""
                      }`}
                      onClick={() => onNavNavigate?.()}
                    >
                      <span className="product-shell-sidebar__nav-more-item-icon" aria-hidden>
                        <ShellIcon icon={child.icon} size={16} />
                      </span>
                      <span className="product-shell-sidebar__nav-more-item-label">
                        {child.label}
                      </span>
                    </NavLink>
                  ))}
                </div>
              ),
            });
            return;
          }

          entries.push({
            id: item.id,
            isActive: itemMatchesPath(pathname, item),
            renderRail: () => (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  end={item.end}
                  aria-label={itemLabel}
                  data-compact-label={formatCompactNavLabel(itemLabel, {
                    navItem: { id: item.id, path: item.path },
                  })}
                  className={() =>
                    `product-shell-sidebar__item global-navigation-v2__item${
                      itemMatchesPath(pathname, item)
                        ? " product-shell-sidebar__item--active"
                        : ""
                    }`
                  }
                  onClick={() => {
                    onNavNavigate?.();
                    if (item.id === "business-feed" || item.id === "home") {
                      onOpenHome?.();
                    }
                  }}
                >
                  <span className="product-shell-sidebar__item-icon" aria-hidden>
                    <ShellIcon icon={item.icon} size={17} />
                  </span>
                  <span className="product-shell-sidebar__item-label">{itemLabel}</span>
                  {item.id === "activity" && activityUnreadBadgeCount > 0 ? (
                    <span
                      className="product-shell-sidebar__badge"
                      aria-label={`${activityUnreadBadgeCount} unread`}
                    >
                      {activityUnreadBadgeCount}
                    </span>
                  ) : null}
                </NavLink>
              </li>
            ),
            renderOverflow: () => (
              <NavLink
                key={`${item.id}-overflow`}
                to={item.path}
                end={item.end}
                role="menuitem"
                className={`product-shell-sidebar__nav-more-item${
                  itemMatchesPath(pathname, item)
                    ? " product-shell-sidebar__nav-more-item--active"
                    : ""
                }`}
                onClick={() => {
                  onNavNavigate?.();
                  if (item.id === "business-feed" || item.id === "home") {
                    onOpenHome?.();
                  }
                }}
              >
                <span className="product-shell-sidebar__nav-more-item-icon" aria-hidden>
                  <ShellIcon icon={item.icon} size={16} />
                </span>
                <span className="product-shell-sidebar__nav-more-item-label">{itemLabel}</span>
              </NavLink>
            ),
          });
        });
    });

    return entries;
  }, [
    activityUnreadBadgeCount,
    businessFeedLabel,
    formatCompactNavLabel,
    groups,
    onNavNavigate,
    onOpenHome,
    pathname,
  ]);

  const { visibleCount, hasOverflow } = useVerticalNavOverflow(
    flatEntries.length,
    enableVerticalOverflow,
    navScrollRef,
  );

  const visibleEntries = enableVerticalOverflow
    ? flatEntries.slice(0, visibleCount)
    : flatEntries;
  const overflowEntries = enableVerticalOverflow ? flatEntries.slice(visibleCount) : [];
  const moreMenuActive = overflowEntries.some((entry) => entry.isActive);

  if (!enableVerticalOverflow) {
    return (
      <div className="global-navigation-v2__nav">
        {groups.map((group) => {
          const headingId = group.label ? `global-navigation-v2-${group.id}` : undefined;

          return (
            <div key={group.id} className="global-navigation-v2__group-wrap">
              {group.label ? (
                <p id={headingId} className="global-navigation-v2__parent-label">
                  {group.label}
                </p>
              ) : null}
              <ul
                className="product-shell-sidebar__group global-navigation-v2__group"
                {...(headingId
                  ? { "aria-labelledby": headingId }
                  : { "aria-label": ariaLabel })}
              >
                {flatEntries
                  .filter((entry) =>
                    group.items.some(
                      (item) => item.id === entry.id && item.presentation !== "card",
                    ),
                  )
                  .map((entry) => entry.renderRail())}
              </ul>
            </div>
          );
        })}
        {footer}
      </div>
    );
  }

  const navClassName = [
    "global-navigation-v2__nav",
    "global-navigation-v2__nav--vertical-overflow",
    iconsOnlyRail ? "global-navigation-v2__nav--icon-rail" : "global-navigation-v2__nav--labeled-rail",
  ].join(" ");

  return (
    <div ref={navScrollRef} className="global-navigation-v2__nav-scroll">
      <div className={navClassName}>
        <ul className="product-shell-sidebar__group global-navigation-v2__group" aria-label={ariaLabel}>
          {visibleEntries.map((entry) => entry.renderRail())}
          {hasOverflow ? (
            <GlobalNavigationV2NavMoreMenu active={moreMenuActive} onNavigate={onNavNavigate}>
              {overflowEntries.map((entry) => entry.renderOverflow())}
            </GlobalNavigationV2NavMoreMenu>
          ) : null}
        </ul>
        {footer}
      </div>
    </div>
  );
}
