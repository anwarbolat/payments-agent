import { useCallback, useEffect, useId, useMemo, useRef, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { IconPlayerPause, IconPlayerPlay, IconX } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../product-shell/ShellIcon";
import { useCopilotSpeechSynthesis } from "../../hooks/useCopilotSpeechSynthesis";
import { buildBriefingSpeechScript } from "../../utils/buildBriefingSpeechScript";
import {
  BUSINESS_HEALTH_BRIEFING_TITLE,
  ROSE_AND_RYE_BUSINESS_HEALTH,
  type BusinessHealthDocument,
} from "../../data/businessHealthData";
import { BusinessHealthBriefingContent } from "./BusinessHealthBriefingContent";
import { CANVAS_ACTION_ICON_SIZE } from "./CanvasPanelHeader";
import "./copilot-sidebar.css";
import "../../pages/spend/ask-sage-copilot.css";
import "../../pages/spend/bank-accounts.css";

type DailyBriefingWorkspaceProps = {
  onClose: () => void;
  health?: BusinessHealthDocument;
  title?: string;
};

/**
 * Page-level daily briefing — same route-content overlay pattern as Split.
 * Covers the product canvas beside Copilot; does not cover the chat rail.
 */
export default function DailyBriefingWorkspace({
  onClose,
  health = ROSE_AND_RYE_BUSINESS_HEALTH,
  title = BUSINESS_HEALTH_BRIEFING_TITLE,
}: DailyBriefingWorkspaceProps) {
  const headingId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const briefingSpeechScript = useMemo(
    () => buildBriefingSpeechScript(health),
    [health],
  );
  const { isSupported: isSpeechSupported, isPlaying, isPaused, togglePlayback, stop } =
    useCopilotSpeechSynthesis(briefingSpeechScript);
  const stopRef = useRef(stop);
  stopRef.current = stop;

  const handleCloseClick = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    stopRef.current();
    onCloseRef.current();
  }, []);

  // Inert the page behind the briefing once on open. Do not re-focus Close when
  // the parent re-renders after a Copilot reply — that steals keyboard focus.
  useEffect(() => {
    const workspace = closeButtonRef.current?.closest<HTMLElement>(".bank-match-workspace");
    const workspaceHost = workspace?.parentElement;
    const backgroundChildren = workspaceHost
      ? Array.from(workspaceHost.children).filter(
          (child): child is HTMLElement =>
            child instanceof HTMLElement && child !== workspace,
        )
      : [];
    const previousInertStates = backgroundChildren.map((child) => child.inert);

    backgroundChildren.forEach((child) => {
      child.inert = true;
    });

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      stopRef.current();
      onCloseRef.current();
    };

    // Capture so the briefing closes before docked Copilot handles Escape.
    window.addEventListener("keydown", closeOnEscape, true);
    return () => {
      window.removeEventListener("keydown", closeOnEscape, true);
      backgroundChildren.forEach((child, index) => {
        child.inert = previousInertStates[index];
      });
      stopRef.current();
    };
  }, []);

  const workspaceHost =
    typeof document === "undefined"
      ? null
      : document.querySelector<HTMLElement>(".product-shell__route-content")
        ?? document.querySelector<HTMLElement>(".product-shell__panel");

  if (!workspaceHost) return null;

  return createPortal(
    <div className="ask-sage ask-sage--feed-v2 bank-match-workspace bank-match-workspace--briefing">
      <section className="ask-sage__workspace" aria-labelledby={headingId}>
        <div className="ask-sage__chat-panel">
          <header className="ask-sage__task-header">
            <div className="ask-sage__task-header-leading">
              <h2 id={headingId} className="ask-sage__task-header-title">
                {title}
              </h2>
            </div>
            <div className="ask-sage__task-header-actions">
              {isSpeechSupported ? (
                <ButtonNext
                  variant="default"
                  variantType="subtle"
                  size="small"
                  onClick={togglePlayback}
                  aria-label={
                    isPlaying && !isPaused
                      ? "Pause the audio business brief"
                      : isPaused
                        ? "Resume the audio business brief"
                        : "Play the audio business brief"
                  }
                  aria-pressed={isPlaying && !isPaused}
                >
                  {isPlaying && !isPaused ? "Pause" : isPaused ? "Resume" : "Listen"}
                  <ShellIcon
                    icon={isPlaying && !isPaused ? IconPlayerPause : IconPlayerPlay}
                    size={CANVAS_ACTION_ICON_SIZE}
                  />
                </ButtonNext>
              ) : null}
              <button
                ref={closeButtonRef}
                type="button"
                className="ask-sage__task-header-close"
                aria-label="Close daily briefing"
                data-compact-label="Close"
                onClick={handleCloseClick}
              >
                <ShellIcon icon={IconX} size={18} />
              </button>
            </div>
          </header>

          <div className="ask-sage__chat-row bank-match-workspace__body bank-match-workspace__body--briefing">
            <div className="bank-match-workspace__briefing-scroll">
              <BusinessHealthBriefingContent health={health} ariaLabel={title} />
            </div>
          </div>
        </div>
      </section>
    </div>,
    workspaceHost,
  );
}
