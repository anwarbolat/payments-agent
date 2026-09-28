import { lazy, Suspense, useCallback, useState, type CSSProperties } from "react";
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

/**
 * Hosts Copilot as a resizable right dock beside any product route.
 * Welcome wizard routes keep their own embedded Copilot.
 * Business feed composer submit uses fullscreen in-page chat instead.
 */
export default function ProductShellCopilotWorkspace() {
  const { pathname } = useLocation();
  const { chat, view, taskName, closeChat, copilotPresentation } = useAskSageCopilot();
  const [dockWidthPx, setDockWidthPx] = useState(rememberedDockWidthPx);

  const handleDockWidthChange = useCallback((widthPx: number) => {
    rememberedDockWidthPx = widthPx;
    setDockWidthPx(widthPx);
  }, []);

  if (
    isWelcomeFocusRoute(pathname) ||
    view !== "chat" ||
    copilotPresentation !== "docked"
  ) {
    return null;
  }

  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;
  const isExpandableDock = !chat.canvasOpen && !chat.isFullScreen;

  return (
    <div
      className={`ask-sage ask-sage--feed-v2 ask-sage--feed-v3 ask-sage--feed-v4 ask-sage--external ask-sage--docked${
        chat.canvasOpen ? " ask-sage--canvas-open" : ""
      }${chat.isFullScreen ? " ask-sage--fullscreen" : ""}`}
      style={
        isExpandableDock
          ? ({ "--product-shell-copilot-dock-width": `${dockWidthPx}px` } as CSSProperties)
          : undefined
      }
    >
      {isExpandableDock ? (
        <CopilotDockResizeHandle
          widthPx={dockWidthPx}
          onWidthChange={handleDockWidthChange}
        />
      ) : null}
      <section className="ask-sage__workspace" aria-label="Sage Copilot chat">
        <Suspense fallback={<RouteFallback />}>
          <AskSageChatView chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
        </Suspense>
      </section>
    </div>
  );
}
