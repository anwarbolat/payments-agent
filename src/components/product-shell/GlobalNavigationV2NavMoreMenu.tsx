import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { IconDots } from "@tabler/icons-react";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2NavMoreMenuProps = {
  active?: boolean;
  children: ReactNode;
  onNavigate?: () => void;
};

/** Icon-rail overflow — ⋯ opens a flyout panel beside the rail. */
export default function GlobalNavigationV2NavMoreMenu({
  active = false,
  children,
  onNavigate,
}: GlobalNavigationV2NavMoreMenuProps) {
  const menuId = useId();
  const wrapRef = useRef<HTMLLIElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <li
      ref={wrapRef}
      className={`product-shell-sidebar__bank-wrap product-shell-sidebar__bank-wrap--flyout${
        open ? " product-shell-sidebar__bank-wrap--open" : ""
      }`}
    >
      <div className="product-shell-sidebar__nav-flyout-anchor">
        <button
          type="button"
          className={`product-shell-sidebar__item global-navigation-v2__item${
            active || open ? " product-shell-sidebar__item--active" : ""
          }`}
          aria-expanded={open}
          aria-controls={menuId}
          aria-haspopup="menu"
          aria-label="More navigation"
          data-compact-label="More"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="product-shell-sidebar__item-icon" aria-hidden>
            <ShellIcon icon={IconDots} size={17} />
          </span>
          <span className="product-shell-sidebar__item-label">More</span>
        </button>

        <div
          id={menuId}
          role="menu"
          className={`product-shell-sidebar__bank-menu product-shell-sidebar__bank-menu--flyout${
            open ? " product-shell-sidebar__bank-menu--open" : ""
          }`}
          aria-hidden={!open}
          onClick={() => {
            onNavigate?.();
            setOpen(false);
          }}
        >
          <p className="product-shell-sidebar__bank-menu-heading">More</p>
          <div className="product-shell-sidebar__nav-more-menu-body">{children}</div>
        </div>
      </div>
    </li>
  );
}
