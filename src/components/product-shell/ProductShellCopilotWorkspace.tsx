import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
} from "react";
import { useLocation } from "react-router-dom";
import RouteFallback from "../RouteFallback";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { isWelcomeFocusRoute } from "../../pages/welcome/welcomeRoutes";
import CopilotDockResizeHandle, {
  COPILOT_DOCK_WIDTH_DEFAULT_PX,
} from "./CopilotDockResizeHandle";
import "../../pages/spend/ask-sage-copilot.css";

const AskSageChatView = lazy(() => import("../../pages/spend/AskSageChatView"));

/** Remember width for this browser session while the shell stays mounted. */
let rememberedDockWidthPx = COPILOT_DOCK_WIDTH_DEFAULT_PX;

type DockMotion = "enter" | "exit" | null;
/** Maximise and restore each use their own ease-out keyframes. */
type RailMotion = "expand" | "restore" | null;

const MAXIMIZE_EASE_MS = 420;
/** Slightly snappier than expand — still eases out into the dock. */
const RESTORE_EASE_MS = 320;
/** Matches product-shell docked gutter (`--spacing050`). */
const DOCK_PAGE_GAP_PX = 4;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Hosts Copilot as a resizable right dock beside any product route.
 * Welcome wizard routes keep their own embedded Copilot.
 * Business feed composer submit uses fullscreen in-page chat instead.
 */
export default function ProductShellCopilotWorkspace() {
  const { pathname } = useLocation();
  const {
    chat,
    view,
    taskName,
    closeChat,
    copilotPresentation,
    copilotDockMaximized,
    setCopilotDockMaximized,
    copilotPageRevealNonce,
  } = useAskSageCopilot();
  const [dockWidthPx, setDockWidthPx] = useState(COPILOT_DOCK_WIDTH_DEFAULT_PX);
  // Settled rail width after open / maximise / restore (not used while keyframes run).
  const [railWidthPx, setRailWidthPx] = useState(COPILOT_DOCK_WIDTH_DEFAULT_PX);
  // Keep maximised chrome until the reverse restore animation finishes.
  const [railExpanded, setRailExpanded] = useState(false);
  const [railMotion, setRailMotion] = useState<RailMotion>(null);
  const [motion, setMotion] = useState<DockMotion>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isPageReveal, setIsPageReveal] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const prevMaximizedRef = useRef(copilotDockMaximized);
  const lastHandledRevealNonceRef = useRef(0);
  const wasNarrowViewportRef = useRef(false);
  // Keep the last title while the exit slide plays (chat may already have closed).
  const lastTaskTitleRef = useRef<string | null>(null);

  const shouldShow =
    !isWelcomeFocusRoute(pathname) &&
    view === "chat" &&
    copilotPresentation === "docked";

  // The dock and route cannot share horizontal space below 960px. Keep the
  // Copilot maximised while narrow, then restore the side-by-side rail when
  // the viewport grows again.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 959px)");
    const syncPresentationToViewport = () => {
      const isNarrow = mediaQuery.matches;
      if (isNarrow) {
        wasNarrowViewportRef.current = true;
        setCopilotDockMaximized(true);
        return;
      }
      if (wasNarrowViewportRef.current) {
        wasNarrowViewportRef.current = false;
        setCopilotDockMaximized(false);
      }
    };

    syncPresentationToViewport();
    mediaQuery.addEventListener("change", syncPresentationToViewport);
    return () => mediaQuery.removeEventListener("change", syncPresentationToViewport);
  }, [setCopilotDockMaximized, shouldShow]);

  const clearRouteFreeze = useCallback(() => {
    const layerEl = dockRef.current?.parentElement;
    layerEl?.style.removeProperty("--product-shell-route-freeze-width");
  }, []);

  /** Freeze the page at the width it will have beside the restored dock (+ 4px gap). */
  const freezeRouteContentForDockedPage = useCallback(() => {
    const layerEl = dockRef.current?.parentElement;
    if (!layerEl) return 0;
    const layerWidth = Math.round(layerEl.getBoundingClientRect().width);
    const pageWidth = Math.max(0, layerWidth - dockWidthPx - DOCK_PAGE_GAP_PX);
    if (pageWidth <= 0) return 0;
    layerEl.style.setProperty("--product-shell-route-freeze-width", `${pageWidth}px`);
    return pageWidth;
  }, [dockWidthPx]);

  const freezeRouteContent = useCallback(() => {
    const layerEl = dockRef.current?.parentElement;
    if (!layerEl) return;
    const contentEl = layerEl.querySelector(
      ":scope > .product-shell__route-content",
    ) as HTMLElement | null;
    if (!contentEl) return;
    // Capture the page width before the rail grows so it clips instead of reflowing.
    let freezeWidth = Math.round(contentEl.getBoundingClientRect().width);
    // Landing already maximised (e.g. fullscreen → dock) collapses the page to ~0.
    // Freeze at the eventual docked page width so restore can clip-reveal smoothly.
    if (freezeWidth < dockWidthPx) {
      freezeWidth = freezeRouteContentForDockedPage();
      return;
    }
    if (freezeWidth <= 0) return;
    layerEl.style.setProperty("--product-shell-route-freeze-width", `${freezeWidth}px`);
  }, [dockWidthPx, freezeRouteContentForDockedPage]);

  const handleDockWidthChange = useCallback(
    (widthPx: number) => {
      const nextWidth = Math.round(widthPx);
      rememberedDockWidthPx = nextWidth;
      setDockWidthPx(nextWidth);
      if (!copilotDockMaximized && railMotion == null) {
        setRailWidthPx(nextWidth);
      }
    },
    [copilotDockMaximized, railMotion],
  );

  // Re-open at the last resized width, or the 320px default.
  useEffect(() => {
    if (!shouldShow) return;
    const next = rememberedDockWidthPx || COPILOT_DOCK_WIDTH_DEFAULT_PX;
    setDockWidthPx(next);
    if (!copilotDockMaximized && railMotion == null) {
      setRailWidthPx(next);
    }
  }, [shouldShow, copilotDockMaximized, railMotion]);

  // Enter pins dock width at 320px — drop it for maximise / restore morphs.
  useEffect(() => {
    if (motion !== "enter") return;
    if (copilotDockMaximized || railMotion != null) {
      setMotion(null);
    }
  }, [copilotDockMaximized, motion, railMotion]);

  // Track open/close separately from maximise toggles (those share this effect’s deps).
  const prevShouldShowRef = useRef(false);

  // Mount before paint so fullscreen → dock does not flash an empty frame.
  useLayoutEffect(() => {
    if (shouldShow) {
      const justOpened = !prevShouldShowRef.current;
      prevShouldShowRef.current = true;
      setIsMounted(true);
      // Only slide the rail in when Copilot actually opens — not when maximise /
      // restore re-runs this effect (that used to re-add dock-enter mid-restore,
      // which CSS then killed the restore animation and left a stuck shadow).
      if (justOpened) {
        setMotion((current) => (current === "exit" || current == null ? "enter" : current));
      }
      return;
    }

    prevShouldShowRef.current = false;

    setIsMounted((mounted) => {
      if (!mounted) return mounted;

      // Covering the page (maximised / small screen) — dismiss instantly.
      // Side-docked Copilot still slides out.
      const coveringPage =
        copilotDockMaximized ||
        railExpanded ||
        window.matchMedia("(max-width: 959px)").matches;

      const currentWidth = dockRef.current
        ? Math.round(dockRef.current.getBoundingClientRect().width)
        : rememberedDockWidthPx || COPILOT_DOCK_WIDTH_DEFAULT_PX;
      setRailExpanded(false);
      setRailMotion(null);
      setIsPageReveal(false);
      clearRouteFreeze();
      setRailWidthPx(
        coveringPage
          ? rememberedDockWidthPx || COPILOT_DOCK_WIDTH_DEFAULT_PX
          : currentWidth > 0
            ? currentWidth
            : COPILOT_DOCK_WIDTH_DEFAULT_PX,
      );

      if (coveringPage || prefersReducedMotion()) {
        setMotion(null);
        return false;
      }

      setMotion("exit");
      return mounted;
    });
  }, [shouldShow, clearRouteFreeze, copilotDockMaximized, railExpanded]);

  // Fullscreen → dock page reveal: freeze at docked page width, then restore.
  useLayoutEffect(() => {
    if (!copilotPageRevealNonce || copilotPageRevealNonce === lastHandledRevealNonceRef.current) {
      return;
    }
    if (!shouldShow || !isMounted) return;

    lastHandledRevealNonceRef.current = copilotPageRevealNonce;
    setIsPageReveal(true);
    setMotion(null);
    setRailExpanded(true);
    setRailMotion(null);

    const layerEl = dockRef.current?.parentElement;
    const fullWidth = layerEl
      ? Math.round(layerEl.getBoundingClientRect().width)
      : dockWidthPx;
    setRailWidthPx(fullWidth);
    freezeRouteContentForDockedPage();
    prevMaximizedRef.current = true;

    if (prefersReducedMotion()) {
      setCopilotDockMaximized(false);
      setIsPageReveal(false);
      setRailExpanded(false);
      setRailWidthPx(dockWidthPx);
      clearRouteFreeze();
      return;
    }

    // Next frame — start the shared restore shrink with the page ready to clip-reveal.
    const frameId = window.requestAnimationFrame(() => {
      setCopilotDockMaximized(false);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [
    clearRouteFreeze,
    copilotPageRevealNonce,
    dockWidthPx,
    freezeRouteContentForDockedPage,
    isMounted,
    setCopilotDockMaximized,
    shouldShow,
  ]);

  // Maximise / restore — same keyframes; restore plays them in reverse.
  useLayoutEffect(() => {
    const wasMaximized = prevMaximizedRef.current;
    prevMaximizedRef.current = copilotDockMaximized;

    const dockEl = dockRef.current;
    const layerEl = dockEl?.parentElement;
    if (!dockEl || !layerEl || !isMounted || motion === "exit") return;

    const fullWidth = Math.round(layerEl.getBoundingClientRect().width);
    const dockedWidth = dockWidthPx;

    // First paint / no toggle — sync settled width without animating.
    if (wasMaximized === copilotDockMaximized) {
      // Don't fight an in-flight maximise / restore keyframe animation.
      if (railMotion != null) return;
      if (copilotDockMaximized) {
        setRailExpanded(true);
        setRailWidthPx(fullWidth);
        freezeRouteContent();
      } else {
        setRailExpanded(false);
        setRailWidthPx(dockedWidth);
        clearRouteFreeze();
        setIsPageReveal(false);
      }
      return;
    }

    if (prefersReducedMotion()) {
      setRailMotion(null);
      setRailExpanded(copilotDockMaximized);
      setRailWidthPx(copilotDockMaximized ? fullWidth : dockedWidth);
      if (copilotDockMaximized) {
        freezeRouteContent();
      } else {
        clearRouteFreeze();
        setIsPageReveal(false);
      }
      return;
    }

    if (copilotDockMaximized) {
      setRailExpanded(true);
      freezeRouteContent();
      setRailWidthPx(dockedWidth);
      setRailMotion("expand");
    } else {
      // Keep expanded chrome until the reverse animation ends.
      setRailExpanded(true);
      // Page-reveal already froze at the docked page width; don't overwrite with ~0.
      if (!isPageReveal) {
        freezeRouteContent();
      } else {
        freezeRouteContentForDockedPage();
      }
      setRailWidthPx(fullWidth);
      setRailMotion("restore");
    }
  }, [
    copilotDockMaximized,
    dockWidthPx,
    isMounted,
    isPageReveal,
    motion,
    railMotion,
    freezeRouteContent,
    freezeRouteContentForDockedPage,
    clearRouteFreeze,
  ]);

  // Keep maximised rail flush if the window / shell resizes.
  useEffect(() => {
    if (!copilotDockMaximized || !isMounted || railMotion != null) return;

    const layerEl = dockRef.current?.parentElement;
    if (!layerEl) return;

    const syncFullWidth = () => {
      setRailWidthPx(Math.round(layerEl.getBoundingClientRect().width));
    };

    const observer = new ResizeObserver(syncFullWidth);
    observer.observe(layerEl);
    return () => observer.disconnect();
  }, [copilotDockMaximized, isMounted, railMotion]);

  // Safety: if the exit animation never fires, still unmount.
  useEffect(() => {
    if (motion !== "exit") return;
    const timeoutId = window.setTimeout(() => {
      setIsMounted(false);
      setMotion(null);
      setRailExpanded(false);
      setRailMotion(null);
      setIsPageReveal(false);
      clearRouteFreeze();
    }, 400);
    return () => window.clearTimeout(timeoutId);
  }, [motion, clearRouteFreeze]);

  const railMotionRef = useRef<RailMotion>(null);
  railMotionRef.current = railMotion;

  const finishRailMotion = useCallback(
    (ended: Exclude<RailMotion, null>) => {
      const layerEl = dockRef.current?.parentElement;
      const fullWidth = layerEl
        ? Math.round(layerEl.getBoundingClientRect().width)
        : dockWidthPx;

      setRailMotion(null);
      if (ended === "expand") {
        setRailExpanded(true);
        setRailWidthPx(fullWidth);
        return;
      }
      // Restore finished — settle back to the dock width with the 4px page gap.
      setRailExpanded(false);
      setIsPageReveal(false);
      setRailWidthPx(dockWidthPx);
      clearRouteFreeze();
    },
    [clearRouteFreeze, dockWidthPx],
  );

  const handleAnimationEnd = useCallback(
    (event: AnimationEvent<HTMLDivElement>) => {
      // Ignore animations bubbling from nested chat UI.
      if (event.target !== event.currentTarget) return;

      const name = event.animationName;
      if (
        name.includes("product-shell-copilot-rail-maximize") ||
        name.includes("product-shell-copilot-rail-restore")
      ) {
        const ended = railMotionRef.current;
        if (ended === "expand" || ended === "restore") {
          finishRailMotion(ended);
        }
        return;
      }

      if (motion === "enter") {
        // Drop the enter class so fill-mode no longer locks dock width at 320px.
        setMotion(null);
        return;
      }
      if (motion !== "exit") return;
      setIsMounted(false);
      setMotion(null);
      setRailExpanded(false);
      setRailMotion(null);
      clearRouteFreeze();
    },
    [motion, finishRailMotion, clearRouteFreeze],
  );

  if (!isMounted) {
    return null;
  }

  const taskTitle = taskName ?? chat.chatScenario?.title ?? lastTaskTitleRef.current;
  if (taskTitle) {
    lastTaskTitleRef.current = taskTitle;
  }

  const isRailBusy = railMotion != null;
  const isExpandableDock =
    !chat.canvasOpen &&
    !chat.isFullScreen &&
    !copilotDockMaximized &&
    !railExpanded &&
    !isRailBusy;
  const isExiting = motion === "exit";
  const motionClass =
    motion === "enter"
      ? " ask-sage--dock-enter"
      : isExiting
        ? " ask-sage--dock-exit"
        : "";
  const railMotionClass =
    railMotion === "expand"
      ? " ask-sage--dock-rail-expand"
      : railMotion === "restore"
        ? " ask-sage--dock-rail-restore"
        : "";

  return (
    <div
      ref={dockRef}
      className={`ask-sage ask-sage--feed-v2 ask-sage--feed-v3 ask-sage--feed-v4 ask-sage--external ask-sage--docked${
        chat.canvasOpen ? " ask-sage--canvas-open" : ""
      }${chat.isFullScreen ? " ask-sage--fullscreen" : ""}${
        copilotDockMaximized || railExpanded || isRailBusy ? " ask-sage--dock-maximized" : ""
      }${isPageReveal ? " ask-sage--dock-page-reveal" : ""}${
        isRailBusy ? " ask-sage--dock-rail-animating" : ""
      }${railMotionClass}${motionClass}`}
      style={
        {
          "--product-shell-copilot-dock-width": `${dockWidthPx}px`,
          "--product-shell-copilot-rail-width": `${railWidthPx}px`,
          "--product-shell-copilot-rail-duration": `${MAXIMIZE_EASE_MS}ms`,
          "--product-shell-copilot-rail-restore-duration": `${RESTORE_EASE_MS}ms`,
        } as CSSProperties
      }
      onAnimationEnd={handleAnimationEnd}
    >
      {/* Drop heavy chat UI as soon as exit starts so the shell can collapse cheaply. */}
      {isExpandableDock && !isExiting ? (
        <CopilotDockResizeHandle
          widthPx={dockWidthPx}
          onWidthChange={handleDockWidthChange}
        />
      ) : null}
      {!isExiting ? (
        <section className="ask-sage__workspace" aria-label="Sage Copilot chat">
          <Suspense fallback={<RouteFallback />}>
            <AskSageChatView chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
          </Suspense>
        </section>
      ) : null}
    </div>
  );
}
