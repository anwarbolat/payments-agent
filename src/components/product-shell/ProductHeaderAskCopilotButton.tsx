import { IconSparkles } from "@tabler/icons-react";
import { useActiveSageAssistantChat } from "../../hooks/useActiveSageAssistantChat";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useCopilotShowMode } from "../../hooks/useCopilotShowMode";
import ShellIcon from "./ShellIcon";

export default function ProductHeaderAskCopilotButton() {
  const [showMode] = useCopilotShowMode("sidebar");
  const { hasActiveSupportChat } = useActiveSageAssistantChat();
  const {
    view,
    taskName,
    chat,
    openNewChat,
    reopenChat,
    closeChat,
    setCopilotPresentation,
  } = useAskSageCopilot();
  const isOpen = view === "chat";
  // Soft-close keeps the thread in memory — reopen it instead of starting blank.
  const hasPersistedSession = taskName != null || chat.messages.length > 0;

  // Floating mode uses the on-page pill — hide the header entry point.
  if (showMode === "floating") {
    return null;
  }

  return (
    <button
      type="button"
      className={`product-shell-header__icon-btn product-shell-header__ask-copilot${
        hasActiveSupportChat ? " product-shell-header__ask-copilot--support-active" : ""
      }`}
      aria-label={isOpen ? "Close Copilot" : "Ask Copilot"}
      aria-pressed={isOpen}
      data-compact-label={isOpen ? "Close Copilot" : "Ask Copilot"}
      onClick={() => {
        if (isOpen) {
          closeChat();
          return;
        }
        window.dispatchEvent(new Event("sage:close-help-support"));
        // Dock beside the current screen; leave product nav in place.
        setCopilotPresentation("docked");
        if (hasPersistedSession) {
          reopenChat();
          return;
        }
        openNewChat();
      }}
    >
      <ShellIcon icon={IconSparkles} size={18} />
      {hasActiveSupportChat ? (
        <span className="product-shell-header__ask-copilot-badge" aria-hidden="true">
          1
        </span>
      ) : null}
    </button>
  );
}
