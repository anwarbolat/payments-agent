import { lazy, Suspense, useCallback } from "react";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import { AgentHubComposer } from "../../components/agent-hub/AgentHubComposer";
import { AgentHubComposerProvider } from "../../components/agent-hub/agentHubComposerContext";
import BusinessSnapshotPanel from "../../components/business-snapshot/BusinessSnapshotPanel";
import type { AgentHubComposerSendMetadata } from "../../components/agent-hub/AgentHubComposer";
import RouteFallback from "../../components/RouteFallback";
import AiOrbBackdrop from "../../components/ui/AiOrbBackdrop";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { PRODUCT_SHELL_USER } from "../../data/productShellNav";
import "../../components/agent-hub/agent-hub.css";
import "./ask-sage-copilot.css";
import "./business-feed-v2-layout.css";

const HelpInCopilot = lazy(() => import("./HelpInCopilot"));

/** Sage home keeps the established composer and opens its replies in the same Copilot workspace. */
export default function SageCopilotHome() {
  const {
    chat, view, taskName, sendPrompt, runCopilotAction,
    closeChat, copilotPresentation, setCopilotPresentation,
  } = useAskSageCopilot();
  const showChatView = view === "chat" && copilotPresentation === "fullscreen";
  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;
  const firstName = PRODUCT_SHELL_USER.name.split(" ")[0] ?? "there";

  const sendComposerPrompt = useCallback((prompt: string, metadata?: AgentHubComposerSendMetadata) => {
    setCopilotPresentation("fullscreen");
    if (metadata?.actionId) {
      runCopilotAction(metadata.actionId, prompt);
    } else {
      sendPrompt(prompt);
    }
  }, [runCopilotAction, sendPrompt, setCopilotPresentation]);

  return (
    <div className={`ask-sage ask-sage--feed-v2 ask-sage--feed-v3 ask-sage--feed-v4 ask-sage--feed-v2-rail${showChatView && chat.canvasOpen ? " ask-sage--canvas-open" : ""}${showChatView ? " ask-sage--fullscreen" : ""}`}>
      <section className="ask-sage__workspace" aria-label={showChatView ? "Sage Copilot chat" : "Sage home"}>
        {showChatView ? (
          <Suspense fallback={<RouteFallback />}>
            <HelpInCopilot chat={chat} taskTitle={taskTitle} onCloseChat={closeChat} />
          </Suspense>
        ) : (
          <div className="ask-sage__hub ask-sage__hub--loaded">
            <AgentHubComposerProvider>
              <AiOrbBackdrop
                showConstellationGrid
                constellationGridClassName="constellation-grid--feed-v2-hero"
                constellationGridVisibility="strong"
                motionProfile="organic"
                className="agent-hub-page agent-hub-page--feed-v3 agent-hub-page--feed-v4 business-feed-v2-layout business-feed-v2-layout__canvas ask-sage__agent-hub"
              >
                <div className="business-feed-v2-layout__content">
                  <div className="business-feed-v2-layout__copilot-stack">
                    <div className="business-feed-v2-layout__zone business-feed-v2-layout__zone--hero">
                      <Box className="agent-hub-page__hero">
                        <Box className="agent-hub-page__intro">
                          <div className="agent-hub-page__title-block">
                            <Typography variant="h1" as="h1">What can I help with, {firstName}?</Typography>
                          </div>
                        </Box>
                      </Box>
                    </div>
                    <div className="business-feed-v2-layout__zone business-feed-v2-layout__zone--composer">
                      <div className="business-feed-v2-layout__composer">
                        <AgentHubComposer onSend={sendComposerPrompt} variant="feed-v3" composerPillsPlacement="cards" placeholder="Message Sage Copilot" />
                      </div>
                    </div>
                  </div>
                  <section className="business-feed-v2-layout__zone business-feed-v2-layout__zone--snapshot business-feed-v2-layout__snapshot" aria-label="Business snapshot">
                    <BusinessSnapshotPanel layoutVariant="feed-v2" />
                  </section>
                </div>
              </AiOrbBackdrop>
            </AgentHubComposerProvider>
          </div>
        )}
      </section>
    </div>
  );
}
