import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { IconSparkles } from "@tabler/icons-react";
import { useLocation } from "react-router-dom";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useCopilotFloatingAlwaysShowInput } from "../../hooks/useCopilotFloatingAlwaysShowInput";
import { useCopilotShowMode } from "../../hooks/useCopilotShowMode";
import { isWelcomeFocusRoute } from "../../pages/welcome/welcomeRoutes";
import { CopilotChatComposer } from "../copilot-sidebar/CopilotChatComposer";
import ShellIcon from "./ShellIcon";

const FLOATING_COMPOSER_TEXTAREA_ID = "copilot-floating-pill-input";

/** How far past the rim the glow centre sits (px) */
const GLOW_OUTSIDE_NUDGE_PX = 10;
/** Catch-up per frame toward the target rim angle (higher = snappier spin) */
const GLOW_ANGLE_LERP = 0.42;
/** Matches `--copilot-float-resting-size` / `--spacing500` — circle the morph scales from/to */
const FLOAT_RESTING_SIZE_PX = 40;
const FLOAT_MORPH_MS = 320;
const FLOAT_MORPH_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

type FloatSurface = "resting" | "compose";

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Wait two frames so layout after a surface swap is measurable. */
function afterNextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function scaleFromRestingCircle(width: number, height: number): string {
  const sx = Math.min(1, FLOAT_RESTING_SIZE_PX / Math.max(width, 1));
  const sy = Math.min(1, FLOAT_RESTING_SIZE_PX / Math.max(height, 1));
  return `scale(${sx}, ${sy})`;
}

function isHomeRoute(pathname: string): boolean {
  return (
    pathname === PRODUCT_SHELL_ROUTES.businessFeed ||
    pathname === PRODUCT_SHELL_ROUTES.businessFeedLegacy ||
    pathname === PRODUCT_SHELL_ROUTES.businessFeedFull ||
    pathname === PRODUCT_SHELL_ROUTES.v3Home ||
    pathname === PRODUCT_SHELL_ROUTES.home
  );
}

/** Settings area uses its own shell — no floating Copilot entry. */
function isSettingsRoute(pathname: string): boolean {
  const settingsRoot = PRODUCT_SHELL_ROUTES.settings;
  return pathname === settingsRoot || pathname.startsWith(`${settingsRoot}/`);
}

/** Shortest signed delta between two angles (radians), in (−π, π]. */
function shortestAngleDelta(from: number, to: number): number {
  let delta = to - from;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/** Point on an ellipse matching the pill, just outside the border. */
function glowPointOnRim(
  angle: number,
  width: number,
  height: number,
  nudge = GLOW_OUTSIDE_NUDGE_PX,
): { x: number; y: number } {
  const rx = width / 2 + nudge;
  const ry = height / 2 + nudge;
  return {
    x: width / 2 + Math.cos(angle) * rx,
    y: height / 2 + Math.sin(angle) * ry,
  };
}

function applyGlowCssVars(shell: HTMLElement, angle: number, width: number, height: number) {
  const { x, y } = glowPointOnRim(angle, width, height);
  shell.style.setProperty("--copilot-float-mouse-x", `${x}px`);
  shell.style.setProperty("--copilot-float-mouse-y", `${y}px`);
}

/**
 * Floating Copilot entry — resting pill (or always-visible input) on the page,
 * then opens the docked sidebar on send.
 */
export default function CopilotFloatingPill() {
  const { pathname } = useLocation();
  const [showMode] = useCopilotShowMode("sidebar");
  const [alwaysShowInput] = useCopilotFloatingAlwaysShowInput(false);
  const {
    view,
    taskName,
    chat,
    sendPrompt,
    setCopilotPresentation,
    openNewChat,
    reopenChat,
  } = useAskSageCopilot();
  const [composeOpen, setComposeOpen] = useState(false);
  /** What’s painted — lags composeOpen while always-show scale morph plays. */
  const [surface, setSurface] = useState<FloatSurface>("resting");
  const [isMorphing, setIsMorphing] = useState(false);
  const [draft, setDraft] = useState("");
  const [focusRequest, setFocusRequest] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<FloatSurface>("resting");
  const composeOpenRef = useRef(false);
  const alwaysShowInputRef = useRef(alwaysShowInput);
  const morphingRef = useRef(false);
  const morphAnimationRef = useRef<Animation | null>(null);
  const kickMorphRef = useRef<(() => void) | null>(null);
  const prevPillCountRef = useRef(0);
  const scrollTopByTargetRef = useRef(new WeakMap<Element, number>());
  /** Live glow angle on the rim; lerps toward the pointer so top↔bottom spins, not jumps. */
  const glowAngleRef = useRef<number | null>(null);
  const glowTargetAngleRef = useRef(0);
  const glowSizeRef = useRef({ width: 0, height: 0 });
  const glowRafRef = useRef(0);

  composeOpenRef.current = composeOpen;
  alwaysShowInputRef.current = alwaysShowInput;

  const setSurfaceSafe = (next: FloatSurface) => {
    surfaceRef.current = next;
    setSurface(next);
  };

  /** Drop focus before collapsing so :focus-within shadow doesn’t flash mid-scale. */
  const blurFloatFocus = () => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && rootRef.current?.contains(active)) {
      active.blur();
    }
  };

  const stopGlowAnimation = () => {
    if (glowRafRef.current) {
      cancelAnimationFrame(glowRafRef.current);
      glowRafRef.current = 0;
    }
  };

  const tickGlowAngle = () => {
    const shell = shellRef.current;
    if (!shell || glowAngleRef.current === null) {
      glowRafRef.current = 0;
      return;
    }

    const current = glowAngleRef.current;
    const target = glowTargetAngleRef.current;
    const delta = shortestAngleDelta(current, target);

    if (Math.abs(delta) < 0.012) {
      glowAngleRef.current = target;
      applyGlowCssVars(shell, target, glowSizeRef.current.width, glowSizeRef.current.height);
      glowRafRef.current = 0;
      return;
    }

    // Advance along the shortest arc — reads as a quick spin around the rim
    glowAngleRef.current = current + delta * GLOW_ANGLE_LERP;
    applyGlowCssVars(
      shell,
      glowAngleRef.current,
      glowSizeRef.current.width,
      glowSizeRef.current.height,
    );
    glowRafRef.current = requestAnimationFrame(tickGlowAngle);
  };

  /**
   * Mouse-follow glow — place the aura on the pill rim at the pointer’s angle
   * from centre, then lerp around the perimeter (AI Mode–style) so top↔bottom
   * travels along the edge instead of teleporting.
   */
  const handleRestingPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const shell = shellRef.current;
    if (!shell || surfaceRef.current !== "resting") return;
    const rect = shell.getBoundingClientRect();
    const { width, height } = rect;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const targetAngle = Math.atan2(y - height / 2, x - width / 2);

    glowSizeRef.current = { width, height };
    glowTargetAngleRef.current = targetAngle;

    if (
      glowAngleRef.current === null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      stopGlowAnimation();
      glowAngleRef.current = targetAngle;
      applyGlowCssVars(shell, targetAngle, width, height);
      return;
    }

    if (!glowRafRef.current) {
      glowRafRef.current = requestAnimationFrame(tickGlowAngle);
    }
  };

  const handleRestingPointerLeave = () => {
    stopGlowAnimation();
    glowAngleRef.current = null;
    const shell = shellRef.current;
    if (!shell) return;
    shell.style.removeProperty("--copilot-float-mouse-x");
    shell.style.removeProperty("--copilot-float-mouse-y");
  };

  useEffect(() => () => {
    stopGlowAnimation();
    morphAnimationRef.current?.cancel();
  }, []);

  /**
   * Always-show morph runner — stays alive while the preference is on so scroll
   * toggles don’t cancel mid-scale. composeOpen only *kicks* the loop.
   */
  useEffect(() => {
    if (!alwaysShowInput) {
      morphAnimationRef.current?.cancel();
      morphingRef.current = false;
      kickMorphRef.current = null;
      setIsMorphing(false);
      setSurfaceSafe(composeOpenRef.current ? "compose" : "resting");
      return;
    }

    let stopped = false;

    const playScale = async (
      el: HTMLElement,
      from: Keyframe,
      to: Keyframe,
      fill: FillMode = "none",
    ) => {
      morphAnimationRef.current?.cancel();
      if (typeof el.animate !== "function") return;
      const anim = el.animate([from, to], {
        duration: FLOAT_MORPH_MS,
        easing: FLOAT_MORPH_EASE,
        fill,
      });
      morphAnimationRef.current = anim;
      try {
        await anim.finished;
      } catch {
        /* superseded or teardown */
      }
      if (fill === "forwards") {
        anim.cancel();
      }
    };

    const syncSurfaceToIntent = async () => {
      // A run is already draining the intent queue — it will see the latest ref.
      if (stopped || morphingRef.current) return;

      while (!stopped && alwaysShowInputRef.current) {
        const wantCompose = composeOpenRef.current;
        const showingCompose = surfaceRef.current === "compose";
        if (wantCompose === showingCompose) break;

        if (prefersReducedMotion()) {
          if (!wantCompose) blurFloatFocus();
          setSurfaceSafe(wantCompose ? "compose" : "resting");
          if (wantCompose) setFocusRequest((n) => n + 1);
          break;
        }

        morphingRef.current = true;
        setIsMorphing(true);

        if (wantCompose) {
          setSurfaceSafe("compose");
          await afterNextPaint();
          if (stopped) break;
          const el = shellRef.current;
          if (el) {
            const { width, height } = el.getBoundingClientRect();
            await playScale(
              el,
              { transform: scaleFromRestingCircle(width, height), opacity: 0.96 },
              { transform: "scale(1, 1)", opacity: 1 },
            );
          }
          if (!stopped && composeOpenRef.current && surfaceRef.current === "compose") {
            setFocusRequest((n) => n + 1);
          }
        } else {
          blurFloatFocus();
          await afterNextPaint();
          if (stopped) break;
          const el = shellRef.current;
          if (el) {
            const { width, height } = el.getBoundingClientRect();
            await playScale(
              el,
              { transform: "scale(1, 1)", opacity: 1 },
              { transform: scaleFromRestingCircle(width, height), opacity: 0.96 },
              "forwards",
            );
          }
          if (stopped) break;
          if (composeOpenRef.current) {
            // Intent flipped back to open during collapse — loop will scale up.
            continue;
          }
          setSurfaceSafe("resting");
        }

        if (stopped) break;
        morphingRef.current = false;
        setIsMorphing(false);
      }

      morphingRef.current = false;
      if (!stopped) setIsMorphing(false);
    };

    kickMorphRef.current = () => {
      void syncSurfaceToIntent();
    };
    void syncSurfaceToIntent();

    return () => {
      stopped = true;
      kickMorphRef.current = null;
      morphAnimationRef.current?.cancel();
      morphingRef.current = false;
    };
  }, [alwaysShowInput]);

  // Kick the morph when open-intent changes (scroll / hover / Escape).
  useEffect(() => {
    if (!alwaysShowInput) {
      setSurfaceSafe(composeOpen ? "compose" : "resting");
      return;
    }
    kickMorphRef.current?.();
  }, [composeOpen, alwaysShowInput]);

  const pills = [
    ...chat.attachedComposerPills,
    ...(chat.composerAttachment
      ? [
          {
            id: "composer-attachment",
            label: chat.composerAttachment.name,
            subtitle: "Attachment",
          },
        ]
      : []),
  ];
  const isChatOpen = view === "chat";
  const shouldShow =
    showMode === "floating" &&
    !isChatOpen &&
    !isHomeRoute(pathname) &&
    !isSettingsRoute(pathname) &&
    !isWelcomeFocusRoute(pathname);

  // Always-show: open the input as soon as the floating entry is available.
  // Focus is applied by the morph effect after scale-up (avoids hitching the anim).
  useEffect(() => {
    if (!shouldShow || !alwaysShowInput) return;
    setComposeOpen(true);
  }, [shouldShow, alwaysShowInput]);

  // “Add to Copilot” while idle → open compose so chips are visible.
  useEffect(() => {
    if (!shouldShow) {
      prevPillCountRef.current = pills.length;
      return;
    }
    if (pills.length > prevPillCountRef.current) {
      setComposeOpen(true);
      if (!alwaysShowInput) {
        setFocusRequest((n) => n + 1);
      }
    }
    prevPillCountRef.current = pills.length;
  }, [pills.length, shouldShow, alwaysShowInput]);

  useEffect(() => {
    if (!composeOpen || !shouldShow || surface !== "compose") return;
    // Always-show: morph owns focus after expand — don’t steal it mid-scale.
    if (alwaysShowInput) return;
    setFocusRequest((n) => n + 1);
  }, [
    composeOpen,
    shouldShow,
    chat.focusComposerRequest,
    surface,
    alwaysShowInput,
  ]);

  useEffect(() => {
    if (!composeOpen || !shouldShow) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setComposeOpen(false);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [composeOpen, shouldShow]);

  // Empty compose — click outside collapses (manual mode only).
  useEffect(() => {
    if (!composeOpen || !shouldShow || alwaysShowInput) return;

    const onPointerDown = (event: PointerEvent) => {
      if (draft.trim().length > 0) return;
      const root = rootRef.current;
      const target = event.target;
      if (!(target instanceof Node) || !root || root.contains(target)) return;
      setComposeOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [composeOpen, shouldShow, draft, alwaysShowInput]);

  // Always-show: scroll down → icon; scroll up → input field.
  useEffect(() => {
    if (!shouldShow || !alwaysShowInput) return;

    const onScroll = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (rootRef.current?.contains(target)) return;

      const previousTop = scrollTopByTargetRef.current.get(target);
      const nextTop = target.scrollTop;
      scrollTopByTargetRef.current.set(target, nextTop);
      if (previousTop == null) return;

      const delta = nextTop - previousTop;
      if (Math.abs(delta) < 6) return;

      if (delta > 0) {
        setComposeOpen(false);
      } else {
        setComposeOpen(true);
      }
    };

    document.addEventListener("scroll", onScroll, true);
    return () => document.removeEventListener("scroll", onScroll, true);
  }, [shouldShow, alwaysShowInput]);

  if (!shouldShow) {
    return null;
  }

  const handleSend = () => {
    const text = draft.trim() || (pills.length > 0 ? "Help with this context." : "");
    if (!text) return;
    // Open the docked sidebar and continue the thread there.
    setCopilotPresentation("docked");
    sendPrompt(text);
    setDraft("");
    // Always-show keeps the field ready; manual mode returns to the resting pill.
    setComposeOpen(alwaysShowInput);
  };

  /** Open the docked sidebar without sending — carry any typed draft across. */
  const handleOpenSidebar = () => {
    const text = draft.trim();
    if (text) {
      chat.setQuestion(text);
      setDraft("");
    }
    setCopilotPresentation("docked");
    const hasPersistedSession = taskName != null || chat.messages.length > 0;
    if (hasPersistedSession) {
      reopenChat();
    } else {
      openNewChat();
    }
    setComposeOpen(alwaysShowInput);
  };

  const showCompose = surface === "compose";

  return (
    <div
      ref={rootRef}
      className={[
        "product-shell-copilot-float",
        showCompose
          ? "product-shell-copilot-float--compose"
          : "product-shell-copilot-float--resting",
        alwaysShowInput ? "product-shell-copilot-float--always-show" : "",
        isMorphing ? "product-shell-copilot-float--morphing" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        ref={shellRef}
        className="product-shell-copilot-float__shell"
        onPointerMove={showCompose ? undefined : handleRestingPointerMove}
        onPointerLeave={showCompose ? undefined : handleRestingPointerLeave}
      >
        {!showCompose ? (
          <button
            type="button"
            className="product-shell-copilot-float__resting"
            aria-label="Ask Copilot"
            onClick={() => setComposeOpen(true)}
            onPointerEnter={
              alwaysShowInput ? () => setComposeOpen(true) : undefined
            }
            onFocus={alwaysShowInput ? () => setComposeOpen(true) : undefined}
          >
            <span className="product-shell-copilot-float__resting-icon" aria-hidden="true">
              <ShellIcon icon={IconSparkles} size={16} />
            </span>
            {/* Always-show: hover opens the field — no “Ask Copilot” label reveal */}
            {!alwaysShowInput ? (
              <span className="product-shell-copilot-float__resting-label">Ask Copilot</span>
            ) : null}
          </button>
        ) : (
          <div className="product-shell-copilot-float__compose">
            {/* Same compact single-line composer as the docked sidebar */}
            <CopilotChatComposer
              question={draft}
              setQuestion={setDraft}
              onSend={handleSend}
              isWaitingForResponse={chat.isWaitingForResponse}
              textareaId={FLOATING_COMPOSER_TEXTAREA_ID}
              ariaLabel="Ask Copilot"
              placeholder="Ask Copilot"
              showFileUpload={false}
              showVoiceInput={false}
              composerPills={pills}
              onRemoveComposerPill={chat.removeComposerPill}
              composerPillsLabel="Item"
              composerPillsPlacement="cards"
              sendAlwaysEnabled
              // Hold focus until the scale-up finishes — mounting with a request
              // mid-morph was hitching the animation (caret + focus ring).
              focusAtEndRequest={alwaysShowInput && isMorphing ? 0 : focusRequest}
              onOpenSidebar={handleOpenSidebar}
            />
          </div>
        )}
      </div>
    </div>
  );
}
