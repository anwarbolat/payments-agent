import { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { IconArrowLeft, IconSearch } from "@tabler/icons-react";
import {
  PRODUCT_SHELL_ROUTES,
  PRODUCT_SHELL_SETTINGS,
  PRODUCT_SHELL_SETTINGS_GROUPS,
} from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "./ShellIcon";

type ProductSettingsSidebarProps = {
  /** When true, sidebar is off-canvas and should be excluded from interaction. */
  disabled?: boolean;
};

/**
 * Account & settings navigation — replaces the product nav while under /settings.
 * Mirrors the main sidebar styling with a "Back to app" link and a settings search.
 */
export default function ProductSettingsSidebar({ disabled = false }: ProductSettingsSidebarProps) {
  const [query, setQuery] = useState("");
  const { dismissChatIfOpen } = useAskSageCopilot();

  const groups = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return PRODUCT_SHELL_SETTINGS_GROUPS;

    return PRODUCT_SHELL_SETTINGS_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => item.label.toLowerCase().includes(trimmed)),
    })).filter((group) => group.items.length > 0);
  }, [query]);

  return (
    <>
      <div className="product-shell-sidebar__top">
        <NavLink
          to={PRODUCT_SHELL_ROUTES.home}
          className="product-shell-sidebar__back"
          aria-label={PRODUCT_SHELL_SETTINGS.backLabel}
          onClick={() => dismissChatIfOpen()}
        >
          <span className="product-shell-sidebar__item-icon" aria-hidden>
            <ShellIcon icon={IconArrowLeft} size={16} />
          </span>
          <span className="product-shell-sidebar__item-label">
            {PRODUCT_SHELL_SETTINGS.backLabel}
          </span>
        </NavLink>

        <label className="product-shell-sidebar__chat-search">
          <ShellIcon
            icon={IconSearch}
            size={16}
            className="product-shell-sidebar__chat-search-icon"
          />
          <input
            className="product-shell-sidebar__chat-search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={PRODUCT_SHELL_SETTINGS.searchPlaceholder}
            aria-label={PRODUCT_SHELL_SETTINGS.searchAriaLabel}
            disabled={disabled}
          />
        </label>
      </div>

      <div className="product-shell-sidebar__nav">
        {groups.length === 0 ? (
          <p className="product-shell-sidebar__area-label">{PRODUCT_SHELL_SETTINGS.noResults}</p>
        ) : (
          groups.map((group) => {
            const headingId = `product-shell-settings-${group.id}`;

            return (
              <div key={group.id} className="product-shell-sidebar__area">
                <p id={headingId} className="product-shell-sidebar__area-label">
                  {group.label}
                </p>
                <ul className="product-shell-sidebar__group" aria-labelledby={headingId}>
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <NavLink
                        to={item.path ?? "#"}
                        className={({ isActive }) =>
                          `product-shell-sidebar__item${isActive ? " product-shell-sidebar__item--active" : ""}`
                        }
                        onClick={() => dismissChatIfOpen()}
                      >
                        <span className="product-shell-sidebar__item-icon" aria-hidden>
                          {item.icon ? <ShellIcon icon={item.icon} size={16} /> : null}
                        </span>
                        <span className="product-shell-sidebar__item-label">{item.label}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
