import { useCallback, useEffect, useRef, useState } from "react";

const MENU_ANIM_MS = 280;

export type MenuMotion = "closed" | "entering" | "open" | "closing";

export function useAnimatedMenu() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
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
      if (!wrapRef.current?.contains(event.target as Node)) closeMenu();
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
  }, [isMenuOpen, closeMenu]);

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
