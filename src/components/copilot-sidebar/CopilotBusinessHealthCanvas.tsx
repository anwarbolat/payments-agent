import ButtonNext from "carbon-react/lib/components/button/__next__";
import { useMemo } from "react";
import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useCopilotSpeechSynthesis } from "../../hooks/useCopilotSpeechSynthesis";
import { buildBriefingSpeechScript } from "../../utils/buildBriefingSpeechScript";
import type { CopilotMessage } from "./types";
import { CopilotBusinessHealthCanvasSkeleton } from "./CopilotBusinessHealthCanvasSkeleton";
import { CanvasResizeHandle } from "./CanvasResizeHandle";
import { CanvasPanelHeader, CANVAS_ACTION_ICON_SIZE } from "./CanvasPanelHeader";
import { CanvasMobileBack } from "./CanvasMobileBack";
import { BusinessHealthBriefingContent } from "./BusinessHealthBriefingContent";
import { CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX } from "./constants";

type CopilotBusinessHealthCanvasProps = {
  message: CopilotMessage;
  isMobile: boolean;
  isFullScreen: boolean;
  chatPosition: "left" | "right";
  isCanvasLoading: boolean;
  onBackToChat: () => void;
  onMinimise: () => void;
  onExpand: () => void;
  onHide: () => void;
  chatColumnWidthPx?: number;
  onChatColumnWidthChange?: (widthPx: number) => void;
};

/**
 * Side-canvas wrapper for the daily business brief (when Copilot canvases are enabled).
 * Body content is shared with DailyBriefingWorkspace.
 */
export function CopilotBusinessHealthCanvas({
  message,
  isMobile,
  isFullScreen,
  chatPosition,
  isCanvasLoading,
  onBackToChat,
  onMinimise,
  onExpand,
  onHide,
  chatColumnWidthPx = CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX,
  onChatColumnWidthChange,
}: CopilotBusinessHealthCanvasProps) {
  const health = message.businessHealth;
  const briefingSpeechScript = useMemo(
    () => (health ? buildBriefingSpeechScript(health) : ""),
    [health],
  );
  const { isSupported: isSpeechSupported, isPlaying, isPaused, togglePlayback } =
    useCopilotSpeechSynthesis(briefingSpeechScript);

  if (!health) {
    return null;
  }

  return (
    <div
      className="sage-copilot-invoice-canvas sage-copilot-health-canvas"
      data-mobile={isMobile ? "true" : "false"}
    >
      {!isMobile && !isFullScreen && onChatColumnWidthChange ? (
        <CanvasResizeHandle
          chatColumnWidthPx={chatColumnWidthPx}
          onChatColumnWidthChange={onChatColumnWidthChange}
          edge={chatPosition === "right" ? "right" : "left"}
        />
      ) : null}
      {isMobile ? <CanvasMobileBack onBackToChat={onBackToChat} /> : null}
      <div
        className="sage-copilot-canvas sage-copilot-invoice-canvas__panel"
        data-mobile={isMobile ? "true" : "false"}
        data-fullscreen={isFullScreen ? "true" : "false"}
        data-chat-position={chatPosition}
      >
        {isCanvasLoading ? (
          <CopilotBusinessHealthCanvasSkeleton />
        ) : (
          <>
            <CanvasPanelHeader
              title={message.canvasTitle ?? ""}
              isMobile={isMobile}
              isFullScreen={isFullScreen}
              onMinimise={onMinimise}
              onExpand={onExpand}
              onHide={onHide}
              extraActions={
                isSpeechSupported ? (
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
                ) : null
              }
            />

            <div className="sage-copilot-invoice-canvas__body sage-copilot-health-canvas__body">
              <BusinessHealthBriefingContent
                health={health}
                ariaLabel={message.canvasTitle ?? `Briefing for ${health.briefDate}`}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
