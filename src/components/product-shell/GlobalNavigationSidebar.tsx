import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { GLOBAL_NAVIGATION_GROUPS } from "../../data/globalNavigation";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useBusinessFeedNavLabel } from "../../hooks/useBusinessFeedNavLabel";
import { useCompactNavLabelFormatter } from "../../hooks/useCompactNavLabel";
import GlobalAppSwitcher from "./GlobalAppSwitcher";
import ShellIcon from "./ShellIcon";

type GlobalNavigationSidebarProps = {
  id?: string;
  inert?: boolean;
};

export default function GlobalNavigationSidebar({
  id,
  inert = false,
}: GlobalNavigationSidebarProps) {
  const navRef = useRef<HTMLElement>(null);
  const { dismissChatIfOpen } = useAskSageCopilot();
  const businessFeedLabel = useBusinessFeedNavLabel();
  const formatCompactNavLabel = useCompactNavLabelFormatter();

  useEffect(() => {
    const node = navRef.current;
    if (!node) return;

    if (inert) {
      node.setAttribute("inert", "");
      node.setAttribute("aria-hidden", "true");
    } else {
      node.removeAttribute("inert");
      node.removeAttribute("aria-hidden");
    }
  }, [inert]);

  return (
    <nav
      ref={navRef}
      id={id}
      className="product-shell-sidebar global-navigation-sidebar"
      aria-label="Global product navigation"
    >
      <div className="product-shell-sidebar__top global-navigation-sidebar__top">
        <GlobalAppSwitcher disabled={inert} />
      </div>

      <div className="product-shell-sidebar__nav global-navigation-sidebar__nav">
        {GLOBAL_NAVIGATION_GROUPS.map((group) => {
          const headingId = group.label ? `global-navigation-${group.id}` : undefined;

          return (
            <div key={group.id} className="global-navigation-sidebar__group-wrap">
              {group.label ? (
                <p id={headingId} className="global-navigation-sidebar__parent-label">
                  {group.label}
                </p>
              ) : null}
              <ul
                className="product-shell-sidebar__group global-navigation-sidebar__group"
                {...(headingId
                  ? { "aria-labelledby": headingId }
                  : { "aria-label": "Overview" })}
              >
                {group.items.map((item) => {
                  const itemLabel =
                    item.id === "business-feed" ? businessFeedLabel : item.label;

                  return (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      end={item.end}
                      aria-label={itemLabel}
                      data-compact-label={formatCompactNavLabel(itemLabel, {
                        navItem: { id: item.id, path: item.path },
                      })}
                      className={({ isActive }) =>
                        `product-shell-sidebar__item global-navigation-sidebar__item${
                          isActive ? " product-shell-sidebar__item--active" : ""
                        }`
                      }
                      onClick={() => dismissChatIfOpen()}
                    >
                      <span className="product-shell-sidebar__item-icon" aria-hidden>
                        <ShellIcon icon={item.icon} size={17} />
                      </span>
                      <span className="product-shell-sidebar__item-label">{itemLabel}</span>
                    </NavLink>
                  </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
