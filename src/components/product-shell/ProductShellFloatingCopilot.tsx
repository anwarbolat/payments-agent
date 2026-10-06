import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  AgentHubComposer,
  type AgentHubComposerSendMetadata,
} from "../agent-hub/AgentHubComposer";
import { AgentHubComposerProvider } from "../agent-hub/agentHubComposerContext";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { isWelcomeFocusRoute } from "../../pages/welcome/welcomeRoutes";
import "../agent-hub/agent-hub.css";
import "../../pages/spend/ask-sage-copilot.css";
import "./product-shell-floating-copilot.css";

function isSettingsRoute(pathname: string) {
  return (
    pathname === PRODUCT_SHELL_ROUTES.settings ||
    pathname.startsWith(`${PRODUCT_SHELL_ROUTES.settings}/`)
  );
}

function shouldShowFloatingCopilot(pathname: string) {
  const isHome =
    pathname === PRODUCT_SHELL_ROUTES.home ||
    pathname === PRODUCT_SHELL_ROUTES.v3Home;
  const ownsFullPageComposer = pathname === PRODUCT_SHELL_ROUTES.businessFeedFull;

  return (
    !isHome &&
    !isSettingsRoute(pathname) &&
    !ownsFullPageComposer &&
    !isWelcomeFocusRoute(pathname)
  );
}

/**
 * Compact Copilot entry point shared by product pages.
 * Home and Settings keep their existing, purpose-built layouts.
 */
export default function ProductShellFloatingCopilot() {
  const { pathname, key: routeKey } = useLocation();
  const { copilotAppearance } = useNavigationPreferences();
  const { view, chat, openNewChat, setCopilotPresentation, sendPrompt, runCopilotAction } = useAskSageCopilot();
  const handleExpandSidebar = (draft: string) => {
    setCopilotPresentation("docked");
    openNewChat();
    chat.setQuestion(draft);
  };
  const [readyRouteKey, setReadyRouteKey] = useState<string | null>(null);
  const eligible = copilotAppearance === "hover-menu" && view !== "chat" && shouldShowFloatingCopilot(pathname);

  useEffect(() => {
    if (!eligible) return;

    const content = document.querySelector(".product-shell__route-content");
    if (!content) return;

    let settleTimer: number | undefined;
    const checkPageReady = () => {
      if (
        content.querySelector('.route-fallback, [aria-busy="true"]')
      ) {
        window.clearTimeout(settleTimer);
        settleTimer = undefined;
        return;
      }
      if (settleTimer !== undefined) return;

      // Let the resolved route paint and settle before mounting the entry point.
      settleTimer = window.setTimeout(() => {
        observer.disconnect();
        setReadyRouteKey(routeKey);
      }, 180);
    };

    const observer = new MutationObserver(checkPageReady);
    observer.observe(content, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-busy"] });
    checkPageReady();

    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer);
    };
  }, [eligible, routeKey]);

  const handleSend = useCallback(
    (prompt: string, metadata?: AgentHubComposerSendMetadata) => {
      if (metadata?.actionId) {
        runCopilotAction(metadata.actionId, prompt);
        return;
      }

      sendPrompt(prompt);
    },
    [runCopilotAction, sendPrompt],
  );

  if (!eligible || readyRouteKey !== routeKey) {
    return null;
  }

  return (
    <div key={routeKey} className="product-shell-floating-copilot" aria-label="Ask Copilot">
      <AgentHubComposerProvider>
        <div className="product-shell-floating-copilot__inner ask-sage ask-sage--feed-v3 ask-sage__new-chat-composer">
          <AgentHubComposer
            onSend={handleSend}
            variant="feed-v3"
            defaultMultilineLayout={false}
            composerPillsPlacement="cards"
            placeholder="Work with Copilot"
            showVoiceInput={false}
            showCopilotIcon
            onExpandSidebar={handleExpandSidebar}
            showQuickActions={false}
          />
        </div>
      </AgentHubComposerProvider>
    </div>
  );
}
