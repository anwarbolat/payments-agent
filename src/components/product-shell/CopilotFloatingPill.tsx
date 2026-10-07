import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { IconSparkles } from "@tabler/icons-react";
import { useLocation } from "react-router-dom";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useCopilotShowMode } from "../../hooks/useCopilotShowMode";
import { isWelcomeFocusRoute } from "../../pages/welcome/welcomeRoutes";
import { COPILOT_COMPOSER_TEXTAREA_MIN_HEIGHT_PX } from "../copilot-sidebar/constants";
import { CopilotChatComposer } from "../copilot-sidebar/CopilotChatComposer";
import ShellIcon from "./ShellIcon";

const FLOATING_COMPOSER_TEXTAREA_ID = "copilot-floating-pill-input";
/** Same start height as the Business feed homepage composer */
const FLOATING_COMPOSER_TEXTAREA_MIN_HEIGHT_PX =
  COPILOT_COMPOSER_TEXTAREA_MIN_HEIGHT_PX + 16;

/** How far past the rim the glow centre sits (px) */
const GLOW_OUTSIDE_NUDGE_PX = 10;
/** Catch-up per frame toward the target rim angle (higher = snappier spin) */
const GLOW_ANGLE_LERP = 0.42;

function isHomeRoute(pathname: string): boolean {
  return (
    pathname === PRODUCT_SHELL_ROUTES.businessFeed ||
    pathname === PRODUCT_SHELL_ROUTES.businessFeedLegacy ||
    pathname === PRODUCT_SHELL_ROUTES.businessFeedFull ||
    pathname === PRODUCT_SHELL_ROUTES.v3Home ||
    pathname === PRODUCT_SHELL_ROUTES.home
  );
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
 * Floating Copilot entry — resting pill on the page, expands to the same
 * feed composer as the homepage, then opens the docked sidebar on send.
 */
export default function CopilotFloatingPill() {
  const { pathname } = useLocation();
  const [showMode] = useCopilotShowMode("sidebar");
  const { view, chat, sendPrompt, setCopilotPresentation } = useAskSageCopilot();
  const [composeOpen, setComposeOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [focusRequest, setFocusRequest] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const restingShellRef = useRef<HTMLDivElement>(null);
  const prevPillCountRef = useRef(0);
  /** Live glow angle on the rim; lerps toward the pointer so top↔bottom spins, not jumps. */
  const glowAngleRef = useRef<number | null>(null);
  const glowTargetAngleRef = useRef(0);
  const glowSizeRef = useRef({ width: 0, height: 0 });
  const glowRafRef = useRef(0);

  const stopGlowAnimation = () => {
    if (glowRafRef.current) {
      cancelAnimationFrame(glowRafRef.current);
      glowRafRef.current = 0;
    }
  };

  const tickGlowAngle = () => {
    const shell = restingShellRef.current;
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
    const shell = restingShellRef.current;
    if (!shell) return;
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
    const shell = restingShellRef.current;
    if (!shell) return;
    shell.style.removeProperty("--copilot-float-mouse-x");
    shell.style.removeProperty("--copilot-float-mouse-y");
  };

  useEffect(() => () => stopGlowAnimation(), []);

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
    !isWelcomeFocusRoute(pathname);

  // “Add to Copilot” while idle → open compose so chips are visible.
  useEffect(() => {
    if (!shouldShow) {
      prevPillCountRef.current = pills.length;
      return;
    }
    if (pills.length > prevPillCountRef.current) {
      setComposeOpen(true);
      setFocusRequest((n) => n + 1);
    }
    prevPillCountRef.current = pills.length;
  }, [pills.length, shouldShow]);

  useEffect(() => {
    if (!composeOpen || !shouldShow) return;
    setFocusRequest((n) => n + 1);
  }, [composeOpen, shouldShow, chat.focusComposerRequest]);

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

  // Empty compose — click outside collapses back to the resting pill.
  useEffect(() => {
    if (!composeOpen || !shouldShow) return;

    const onPointerDown = (event: PointerEvent) => {
      if (draft.trim().length > 0) return;
      const root = rootRef.current;
      const target = event.target;
      if (!(target instanceof Node) || !root || root.contains(target)) return;
      setComposeOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [composeOpen, shouldShow, draft]);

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
    setComposeOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={[
        "product-shell-copilot-float",
        composeOpen
          ? "product-shell-copilot-float--compose"
          : "product-shell-copilot-float--resting",
      ].join(" ")}
    >
      <div
        ref={composeOpen ? undefined : restingShellRef}
        className="product-shell-copilot-float__shell"
        onPointerMove={composeOpen ? undefined : handleRestingPointerMove}
        onPointerLeave={composeOpen ? undefined : handleRestingPointerLeave}
      >
        {!composeOpen ? (
          <button
            type="button"
            className="product-shell-copilot-float__resting"
            aria-label="Ask Copilot"
            onClick={() => setComposeOpen(true)}
          >
            <span className="product-shell-copilot-float__resting-icon" aria-hidden="true">
              <ShellIcon icon={IconSparkles} size={16} />
            </span>
            <span className="product-shell-copilot-float__resting-label">Ask Copilot</span>
          </button>
        ) : (
          <div className="product-shell-copilot-float__compose">
            {/* Same feed-v3 composer shell as the Business feed homepage */}
            <CopilotChatComposer
              question={draft}
              setQuestion={setDraft}
              onSend={handleSend}
              isWaitingForResponse={chat.isWaitingForResponse}
              variant="feed-v3"
              textareaId={FLOATING_COMPOSER_TEXTAREA_ID}
              ariaLabel="Ask Copilot"
              placeholder="Message Sage Copilot"
              showFileUpload
              onFileSelect={chat.handleComposerFileSelect}
              composerPills={pills}
              onRemoveComposerPill={chat.removeComposerPill}
              composerPillsLabel="Item"
              composerPillsPlacement="cards"
              defaultMultilineLayout
              multilineActionsPlacement="inline"
              sendAlwaysEnabled
              textareaMinHeightPx={FLOATING_COMPOSER_TEXTAREA_MIN_HEIGHT_PX}
              focusAtEndRequest={focusRequest}
            />
          </div>
        )}
      </div>
    </div>
  );
}
