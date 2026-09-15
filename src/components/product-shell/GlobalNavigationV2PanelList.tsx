import { type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { itemMatchesPath, type GlobalNavigationGroup } from "../../data/globalNavigation";
import { useBusinessFeedNavLabel, useBusinessFeedUiforkVersion } from "../../hooks/useBusinessFeedNavLabel";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2PanelListProps = {
  groups: GlobalNavigationGroup[];
  ariaLabel: string;
  pathname: string;
  onNavNavigate?: () => void;
  onOpenHome?: () => void;
  footer?: ReactNode;
  activityUnreadBadgeCount?: number;
};

export default function GlobalNavigationV2PanelList({
  groups,
  ariaLabel,
  pathname,
  onNavNavigate,
  onOpenHome,
  footer,
  activityUnreadBadgeCount = 0,
}: GlobalNavigationV2PanelListProps) {
  const businessFeedLabel = useBusinessFeedNavLabel();
  const businessFeedVersion = useBusinessFeedUiforkVersion();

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
              {group.items
                .filter((item) => item.presentation !== "card")
                .filter(
                  (item) =>
                    item.id !== "business-feed-full" || businessFeedVersion === "v2",
                )
                .map((item) => {
                  const itemLabel =
                    item.id === "business-feed" ? businessFeedLabel : item.label;

                  return (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      end={item.end}
                      aria-label={itemLabel}
                      className={() =>
                        `product-shell-sidebar__item global-navigation-v2__item${
                          itemMatchesPath(pathname, item)
                            ? " product-shell-sidebar__item--active"
                            : ""
                        }`
                      }
                      onClick={() => {
                        onNavNavigate?.();
                        if (item.id === "business-feed") {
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
                  );
                })}
            </ul>
          </div>
        );
      })}
      {footer}
    </div>
  );
}
