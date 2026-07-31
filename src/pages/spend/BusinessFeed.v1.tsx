import { lazy, Suspense, useMemo } from "react";
import { AgentHubContent } from "../../components/agent-hub/AgentHubContent";
import RouteFallback from "../../components/RouteFallback";
import { AGENT_HUB_FEED_V1_EXCLUDED_TASK_IDS } from "../../data/agentHubFeedTabsData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { PRODUCT_SHELL_BUSINESS_FEED } from "../../data/productShellNav";
import { omitAgentHubTasksFromSections } from "../../utils/agentHubFeedTabs";
import "../../components/agent-hub/agent-hub.css";
import "./ask-sage-copilot.css";

const AskSageChatView = lazy(() => import("./AskSageChatView"));

/**
 * Business feed — Agent Hub landing with task board; drills into Copilot chat on demand.
 * Uses the standard product shell sidebar and header like any other main nav page.
 */
export default function BusinessFeed() {
  const { chat, view, taskName, taskSections, sendPrompt, startAgentHubTask, toggleAgentHubTaskPin, closeChat } =
    useAskSageCopilot();

  const displayTaskSections = useMemo(
    () => omitAgentHubTasksFromSections(taskSections, AGENT_HUB_FEED_V1_EXCLUDED_TASK_IDS),
    [taskSections],
  );

  const showChatView = view === "chat";
  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;

  return (
    <div
      className={`ask-sage${showChatView && chat.canvasOpen ? " ask-sage--canvas-open" : ""}${
        showChatView && chat.isFullScreen ? " ask-sage--fullscreen" : ""
      }`}
    >
      <section
        className="ask-sage__workspace"
        aria-label={showChatView ? "Ask Sage Copilot chat" : "Business feed"}
      >
        {showChatView ? (
          <Suspense fallback={<RouteFallback />}>
            <AskSageChatView chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
          </Suspense>
        ) : (
          <div className="ask-sage__hub">
            <AgentHubContent
              className="agent-hub-page ask-sage__agent-hub"
              title={PRODUCT_SHELL_BUSINESS_FEED.label}
              taskSections={displayTaskSections}
              onSendPrompt={(prompt) => sendPrompt(prompt)}
              onStartTask={startAgentHubTask}
              onToggleTaskPin={toggleAgentHubTaskPin}
            />
          </div>
        )}
      </section>
    </div>
  );
}
