import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { IconSparkles } from "@tabler/icons-react";
import { useLocation } from "react-router-dom";
import { getCopilotContextualPlaceholder } from "../../data/copilotContextualPlaceholder";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useCopilotFloatingAlwaysShowInput } from "../../hooks/useCopilotFloatingAlwaysShowInput";
import { useCopilotShowMode } from "../../hooks/useCopilotShowMode";
import { isWelcomeFocusRoute } from "../../pages/welcome/welcomeRoutes";
import { CopilotChatComposer } from "../copilot-sidebar/CopilotChatComposer";
import ShellIcon from "./ShellIcon";
import "./product-shell-floating-copilot.css";

const FLOATING_COMPOSER_TEXTAREA_ID = "copilot-floating-pill-input";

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
 * Floating Copilot — two options only:
 * 1. Always-visible input (accounting-modernisation-copilot field)
 * 2. Click the icon to open the input
 */
export default function CopilotFloatingPill() {
  const { pathname } = useLocation();
  const [showMode] = useCopilotShowMode("sidebar");
  const [alwaysShowInput] = useCopilotFloatingAlwaysShowInput(true);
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
  const [draft, setDraft] = useState("");
  const [focusRequest, setFocusRequest] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const restingShellRef = useRef<HTMLDivElement>(null);
  const prevPillCountRef = useRef(0);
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

    glowAngleRef.current = current + delta * GLOW_ANGLE_LERP;
    applyGlowCssVars(
      shell,
      glowAngleRef.current,
      glowSizeRef.current.width,
      glowSizeRef.current.height,
    );
    glowRafRef.current = requestAnimationFrame(tickGlowAngle);
  };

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
    !isSettingsRoute(pathname) &&
    !isWelcomeFocusRoute(pathname);

  // Click-icon mode: “Add to Copilot” while idle → open compose so chips are visible.
  useEffect(() => {
    if (!shouldShow || alwaysShowInput) {
      prevPillCountRef.current = pills.length;
      return;
    }
    if (pills.length > prevPillCountRef.current) {
      setComposeOpen(true);
      setFocusRequest((n) => n + 1);
    }
    prevPillCountRef.current = pills.length;
  }, [pills.length, shouldShow, alwaysShowInput]);

  useEffect(() => {
    if (!composeOpen || !shouldShow || alwaysShowInput) return;
    setFocusRequest((n) => n + 1);
  }, [composeOpen, shouldShow, chat.focusComposerRequest, alwaysShowInput]);

  useEffect(() => {
    if ((!composeOpen && !alwaysShowInput) || !shouldShow) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (alwaysShowInput) return;
      event.preventDefault();
      setComposeOpen(false);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [composeOpen, shouldShow, alwaysShowInput]);

  // Click-icon: empty compose — click outside collapses.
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

  if (!shouldShow) {
    return null;
  }

  const handleSend = () => {
    const text = draft.trim() || (pills.length > 0 ? "Help with this context." : "");
    if (!text) return;
    window.dispatchEvent(new Event("sage:close-help-support"));
    setCopilotPresentation("docked");
    sendPrompt(text);
    setDraft("");
    if (!alwaysShowInput) {
      setComposeOpen(false);
    }
  };

  const handleOpenSidebar = () => {
    window.dispatchEvent(new Event("sage:close-help-support"));
    const text = draft.trim();
    if (text) {
      chat.setQuestion(text);
    }
    setDraft("");
    setComposeOpen(false);
    // Same open path as the header Ask Copilot control.
    setCopilotPresentation("docked");
    const hasPersistedSession = taskName != null || chat.messages.length > 0;
    if (hasPersistedSession) {
      reopenChat();
    } else {
      openNewChat();
    }
  };

  // Page-aware prompt — e.g. Customers → “Talk through my customers”.
  const contextualPlaceholder = getCopilotContextualPlaceholder(pathname);

  const composer = (
    <CopilotChatComposer
      question={draft}
      setQuestion={setDraft}
      onSend={handleSend}
      isWaitingForResponse={chat.isWaitingForResponse}
      variant="feed-v3"
      textareaId={FLOATING_COMPOSER_TEXTAREA_ID}
      ariaLabel={contextualPlaceholder}
      placeholder={contextualPlaceholder}
      showFileUpload={false}
      showCopilotIcon
      showVoiceInput={false}
      composerPills={pills}
      onRemoveComposerPill={chat.removeComposerPill}
      composerPillsLabel="Item"
      composerPillsPlacement="cards"
      sendAlwaysEnabled
      focusAtEndRequest={alwaysShowInput ? 0 : focusRequest}
      onOpenSidebar={handleOpenSidebar}
    />
  );

  // ── Always-visible input (accounting-modernisation-copilot) ─────────────
  if (alwaysShowInput) {
    return (
      <div className="product-shell-floating-copilot" aria-label="Ask Copilot">
        <div className="product-shell-floating-copilot__inner ask-sage ask-sage--feed-v3 ask-sage__new-chat-composer">
          {composer}
        </div>
      </div>
    );
  }

  // ── Click the icon to open the input ────────────────────────────────────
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
          <div className="product-shell-copilot-float__compose">{composer}</div>
        )}
      </div>
    </div>
  );
}
