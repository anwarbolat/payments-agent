import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

const MENU_ANIM_MS = 280;

export type MenuMotion = "closed" | "entering" | "open" | "closing";

type UseAnimatedMenuOptions = {
  /**
   * Optional portal/content root. Outside-click ignores this node so menus
   * rendered with createPortal(document.body) stay open when interacted with.
   */
  contentRef?: RefObject<HTMLElement | null>;
};

export function useAnimatedMenu(options: UseAnimatedMenuOptions = {}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = options.contentRef;
  const closeTimerRef = useRef<number | null>(null);
  const [menuMotion, setMenuMotion] = useState<MenuMotion>("closed");

  const isMenuMounted = menuMotion !== "closed";
  const isMenuOpen = menuMotion === "entering" || menuMotion === "open";

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current != null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMenu = useCallback(() => {
    clearCloseTimer();
    setMenuMotion((motion) => {
      if (motion === "closed" || motion === "closing") return motion;
      return "closing";
    });
    closeTimerRef.current = window.setTimeout(() => {
      setMenuMotion("closed");
      closeTimerRef.current = null;
    }, MENU_ANIM_MS);
  }, [clearCloseTimer]);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setMenuMotion("entering");
  }, [clearCloseTimer]);

  const toggleMenu = useCallback(() => {
    if (isMenuOpen) closeMenu();
    else openMenu();
  }, [closeMenu, isMenuOpen, openMenu]);

  useEffect(() => {
    if (menuMotion !== "entering") return;

    const frame = window.requestAnimationFrame(() => {
      setMenuMotion("open");
    });

    return () => window.cancelAnimationFrame(frame);
  }, [menuMotion]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wrapRef.current?.contains(target)) return;
      if (contentRef?.current?.contains(target)) return;
      closeMenu();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen, closeMenu, contentRef]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  return {
    closeMenu,
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  };
}
