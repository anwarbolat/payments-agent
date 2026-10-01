import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Typography from "carbon-react/lib/components/typography";
import { IconChevronDown } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import sageFavicon from "../../assets/sage-favicon.png";

type CopilotHelpSourceProps = {
  title: string;
  url: string;
  domain: string;
};

type MenuPosition = {
  left: number;
  bottom: number;
};

const VIEWPORT_PAD = 8;
const MENU_MIN_WIDTH = 280;
const MENU_GAP = 8;

/** Citation chip + menu for Help & Support articles referenced in a Copilot reply. */
export function CopilotHelpSource({ title, url, domain }: CopilotHelpSourceProps) {
  const menuId = useId();
  const { isMenuMounted, isMenuOpen, menuMotion, toggleMenu, triggerRef, wrapRef } =
    useAnimatedMenu();
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  useLayoutEffect(() => {
    if (!isMenuOpen || !triggerRef.current) return;

    const placeMenu = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const menuWidth = Math.max(
        menuRef.current?.offsetWidth ?? MENU_MIN_WIDTH,
        MENU_MIN_WIDTH,
      );
      const menuHeight = menuRef.current?.offsetHeight ?? 68;
      const maxLeft = window.innerWidth - menuWidth - VIEWPORT_PAD;
      // Prefer right-aligning to the trigger so the panel grows into the chat column
      const preferredLeft = rect.right - menuWidth;
      const left = Math.max(VIEWPORT_PAD, Math.min(preferredLeft, maxLeft));

      const spaceAbove = rect.top - VIEWPORT_PAD;
      const openAbove = spaceAbove >= menuHeight + MENU_GAP;
      const bottom = openAbove
        ? window.innerHeight - rect.top + MENU_GAP
        : Math.max(
            VIEWPORT_PAD,
            window.innerHeight - rect.bottom - menuHeight - MENU_GAP,
          );

      setMenuPosition({ left, bottom });
    };

    placeMenu();
    // Re-measure after paint so real menu size clamps correctly
    const frame = window.requestAnimationFrame(placeMenu);
    window.addEventListener("resize", placeMenu);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", placeMenu);
    };
  }, [isMenuOpen, triggerRef]);

  const menuClassName = [
    "product-shell-sidebar__org-menu",
    "sage-copilot-help-source__menu",
    menuMotion === "entering" ? "product-shell-sidebar__org-menu--entering" : "",
    menuMotion === "open" ? "product-shell-sidebar__org-menu--open" : "",
    menuMotion === "closing" ? "product-shell-sidebar__org-menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={wrapRef} className="sage-copilot-help-source">
      <button
        ref={triggerRef}
        type="button"
        className={`sage-copilot-help-source__trigger${isMenuOpen ? " sage-copilot-help-source__trigger--open" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        onClick={toggleMenu}
      >
        <Typography variant="small" as="span" m={0}>
          1 source
        </Typography>
        <ShellIcon icon={IconChevronDown} size={14} />
      </button>
      {isMenuMounted
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              className={menuClassName}
              role="dialog"
              aria-label="Copilot source"
              onMouseDown={(event) => event.stopPropagation()}
              style={{
                left: menuPosition?.left ?? VIEWPORT_PAD,
                bottom: menuPosition?.bottom ?? VIEWPORT_PAD,
              }}
            >
              <a
                className="sage-copilot-help-source__link"
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={sageFavicon}
                  alt=""
                  className="sage-copilot-help-source__preview-favicon"
                />
                <span className="sage-copilot-help-source__copy">
                  <span className="sage-copilot-help-source__title">{title}</span>
                  <span className="sage-copilot-help-source__domain">{domain}</span>
                </span>
              </a>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
