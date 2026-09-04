import AskSageChatView from "../spend/AskSageChatView";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { WELCOME_ONBOARDING_RESPONSE_PRESET } from "../../components/copilot-sidebar/welcomeOnboardingChat";
import "../../pages/spend/ask-sage-copilot.css";

type WelcomeCopilotWorkspaceProps = {
  onReturnToWelcomeForm: () => void;
};

/** Embeds the shared Copilot chat workspace inside the welcome canvas. */
export default function WelcomeCopilotWorkspace({
  onReturnToWelcomeForm,
}: WelcomeCopilotWorkspaceProps) {
  const { chat, taskName, closeChat } = useAskSageCopilot();
  const taskTitle = taskName ?? chat.chatScenario?.title ?? null;
  const isWelcomeOnboarding =
    chat.chatScenario?.responsePreset === WELCOME_ONBOARDING_RESPONSE_PRESET;

  const handleUndoLastUserTurn = () => {
    const userMessageCount = chat.messages.filter((message) => message.role === "user").length;

    if (isWelcomeOnboarding && userMessageCount <= 1) {
      onReturnToWelcomeForm();
      return;
    }

    chat.undoLastUserTurn();
  };

  return (
    <div
      className={`ask-sage ask-sage--feed-v2 ask-sage--feed-v3 ask-sage--feed-v4 ask-sage--welcome-embedded${
        chat.canvasOpen ? " ask-sage--canvas-open" : ""
      }${chat.isFullScreen ? " ask-sage--fullscreen" : ""}`}
    >
      <section className="ask-sage__workspace" aria-label="Sage Copilot chat">
        <AskSageChatView
          chat={chat}
          taskTitle={taskTitle}
          onCloseChat={closeChat}
          onUndoLastUserTurn={handleUndoLastUserTurn}
        />
      </section>
    </div>
  );
}
