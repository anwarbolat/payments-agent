import { useId, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Typography from "carbon-react/lib/components/typography";
import { IconChevronDown } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";

type CopilotHelpSourceItem = {
  title: string;
  url: string;
  domain: string;
};

type CopilotHelpSourceProps = CopilotHelpSourceItem & {
  sources?: CopilotHelpSourceItem[];
  onOpenArticle?: (url: string) => void;
};

/**
 * Citation chip for Help & Support articles. Menu portals to document.body
 * and opens above the trigger so the chat scroll area cannot clip it.
 */
export function CopilotHelpSource({ title, url, domain, sources, onOpenArticle }: CopilotHelpSourceProps) {
  const sourceItems = sources ?? [{ title, url, domain }];
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const {
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    closeMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu({ contentRef: menuRef });

  useLayoutEffect(() => {
    if (!isMenuMounted || !triggerRef.current) return;

    const placeMenu = () => {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger || !menu) return;

      const gap = parseFloat(getComputedStyle(menu).paddingTop);

      const rect = trigger.getBoundingClientRect();
      const menuWidth = menu.offsetWidth;
      const menuHeight = menu.offsetHeight;

      // Right-align to the trigger; clamp so the panel stays in the viewport
      const preferredLeft = rect.right - menuWidth;
      const maxLeft = window.innerWidth - menuWidth - gap;
      const left = Math.max(gap, Math.min(preferredLeft, maxLeft));

      // Prefer opening above the trigger
      const topAbove = rect.top - menuHeight - gap;
      const topBelow = rect.bottom + gap;
      const fitsAbove = topAbove >= gap;
      const top = fitsAbove
        ? topAbove
        : Math.min(topBelow, window.innerHeight - menuHeight - gap);

      // Runtime coordinates keep the portaled menu anchored during scrolling.
      menu.style.setProperty("--help-source-left", `${left}px`);
      menu.style.setProperty("--help-source-top", `${top}px`);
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
    <div
      ref={wrapRef}
      className="sage-copilot-help-source"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          event.stopPropagation();
          closeMenu();
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`sage-copilot-help-source__trigger${isMenuOpen ? " sage-copilot-help-source__trigger--open" : ""}`}
        aria-label={`View ${sourceItems.length} source${sourceItems.length === 1 ? "" : "s"}`}
        aria-haspopup="dialog"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        onClick={toggleMenu}
        onKeyDown={(event) => {
          if (isMenuOpen && event.key === "Tab" && !event.shiftKey) {
            event.preventDefault();
            menuRef.current?.querySelector("a")?.focus();
          }
        }}
      >
        <Typography variant="small" as="span" m={0}>
          {sourceItems.length} {sourceItems.length === 1 ? "source" : "sources"}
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
              aria-label="Sage Help Centre sources"
            >
              {sourceItems.map((source) => (
                <a
                  key={source.url}
                  className="sage-copilot-help-source__link"
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(event) => {
                    if (onOpenArticle && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                      event.preventDefault();
                      onOpenArticle(source.url);
                    }
                    closeMenu();
                  }}
                >
                  <img src="/sage-icon.png" alt="" className="sage-copilot-help-source__preview-favicon" />
                  <span className="sage-copilot-help-source__copy">
                    <span className="sage-copilot-help-source__title">{source.title}</span>
                    <span className="sage-copilot-help-source__domain">{source.domain}</span>
                  </span>
                </a>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
