import { useId } from "react";
import { IconBell } from "@tabler/icons-react";
import Typography from "carbon-react/lib/components/typography";
import {
  formatNotificationsUnreadBadge,
  formatNotificationsUnreadLabel,
  NOTIFICATIONS_EMPTY_STATE,
  NOTIFICATIONS_UNREAD_COUNT,
} from "../../data/notificationsData";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import ShellIcon from "./ShellIcon";
import "./product-notifications.css";

/** Header notifications — popover shell matching Global create (custom panel; no menu items yet). */
export default function ProductNotificationsMenu() {
  const menuId = useId();
  const {
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu();

  const unreadCount = NOTIFICATIONS_UNREAD_COUNT;
  const unreadBadge = formatNotificationsUnreadBadge(unreadCount);
  const showUnreadBadge = unreadBadge.length > 0;

  const menuClassName = [
    "product-shell-sidebar__org-menu",
    "product-shell-notifications__panel",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="product-shell-notifications">
      <button
        ref={triggerRef}
        type="button"
        className={`product-shell-header__icon-btn product-shell-notifications__trigger${
          isMenuOpen ? " product-shell-notifications__trigger--open" : ""
        }`}
        aria-label={formatNotificationsUnreadLabel(unreadCount)}
        data-compact-label="Notifications"
        aria-haspopup="dialog"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        onClick={toggleMenu}
      >
        <ShellIcon icon={IconBell} size={18} />
        {showUnreadBadge ? (
          <span className="product-shell-notifications__count" aria-hidden>
            {unreadBadge}
          </span>
        ) : null}
      </button>

      {isMenuMounted ? (
        <div
          id={menuId}
          className={menuClassName}
          role="dialog"
          aria-label="Notifications"
        >
          <div
            className="product-shell-notifications__empty"
            role="status"
            aria-live="polite"
          >
            <Typography
              variant="strong"
              as="p"
              mb={0}
              className="product-shell-notifications__empty-title"
            >
              {NOTIFICATIONS_EMPTY_STATE.title}
            </Typography>
            <Typography variant="p" as="p" m={0} className="product-shell-notifications__empty-body">
              {NOTIFICATIONS_EMPTY_STATE.body}
            </Typography>
          </div>
        </div>
      ) : null}
    </div>
  );
}
