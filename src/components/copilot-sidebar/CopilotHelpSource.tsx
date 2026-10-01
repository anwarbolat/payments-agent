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
  top: number;
};

const VIEWPORT_PAD = 8;
const MENU_MIN_WIDTH = 280;
const MENU_GAP = 8;

/**
 * Citation chip for Help & Support articles. Menu portals to document.body
 * and opens above the trigger so the chat scroll area cannot clip it.
 */
export function CopilotHelpSource({ title, url, domain }: CopilotHelpSourceProps) {
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const {
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu({ contentRef: menuRef });
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  useLayoutEffect(() => {
    if (!isMenuMounted || !triggerRef.current) return;

    const placeMenu = () => {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const menuWidth = Math.max(menu?.offsetWidth ?? MENU_MIN_WIDTH, MENU_MIN_WIDTH);
      const menuHeight = menu?.offsetHeight ?? 72;

      // Right-align to the trigger; clamp so the panel stays in the viewport
      const preferredLeft = rect.right - menuWidth;
      const maxLeft = window.innerWidth - menuWidth - VIEWPORT_PAD;
      const left = Math.max(VIEWPORT_PAD, Math.min(preferredLeft, maxLeft));

      // Prefer opening above the trigger
      const topAbove = rect.top - menuHeight - MENU_GAP;
      const topBelow = rect.bottom + MENU_GAP;
      const fitsAbove = topAbove >= VIEWPORT_PAD;
      const top = fitsAbove
        ? topAbove
        : Math.min(topBelow, window.innerHeight - menuHeight - VIEWPORT_PAD);

      setMenuPosition({ left, top });
    };

    placeMenu();
    const frame = window.requestAnimationFrame(placeMenu);
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [isMenuMounted, menuMotion, triggerRef]);

  const menuClassName = [
    "sage-copilot-help-source__menu",
    menuMotion === "entering" || menuMotion === "open"
      ? "sage-copilot-help-source__menu--open"
      : "",
    menuMotion === "closing" ? "sage-copilot-help-source__menu--closing" : "",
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
              style={{
                left: menuPosition?.left ?? VIEWPORT_PAD,
                top: menuPosition?.top ?? VIEWPORT_PAD,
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
