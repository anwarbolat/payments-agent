import { lazy, Suspense } from "react";
import { useLocation } from "react-router-dom";
import RouteFallback from "../RouteFallback";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { isAccountantGlobalV2Home } from "../../data/globalNavigation";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { isWelcomeFocusRoute } from "../../pages/welcome/welcomeRoutes";
import "../../pages/spend/ask-sage-copilot.css";

const AskSageChatView = lazy(() => import("../../pages/spend/AskSageChatView"));

function isBusinessFeedRoute(pathname: string) {
  return (
    pathname === PRODUCT_SHELL_ROUTES.businessFeed ||
    pathname === PRODUCT_SHELL_ROUTES.businessFeedLegacy
  );
}

/**
 * Hosts the shared Copilot chat-and-canvas workspace over a product route.
 * The route remains mounted underneath so closing Copilot preserves page state.
 */
export default function ProductShellCopilotWorkspace() {
  const { pathname } = useLocation();
  const { mode, audience } = useNavigationPreferences();
  const { chat, view, taskName, closeChat } = useAskSageCopilot();

  const businessFeedHandlesChat =
    isBusinessFeedRoute(pathname) &&
    !isAccountantGlobalV2Home({ mode, audience });

  if (isWelcomeFocusRoute(pathname) || view !== "chat" || businessFeedHandlesChat) {
    return null;
  }

  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;

  return (
    <div
      className={`ask-sage ask-sage--feed-v2 ask-sage--feed-v3 ask-sage--feed-v4 ask-sage--external${
        chat.canvasOpen ? " ask-sage--canvas-open" : ""
      }${chat.isFullScreen ? " ask-sage--fullscreen" : ""}`}
    >
      <section className="ask-sage__workspace" aria-label="Sage Copilot chat">
        <Suspense fallback={<RouteFallback />}>
          <AskSageChatView chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
        </Suspense>
      </section>
    </div>
  );
}
