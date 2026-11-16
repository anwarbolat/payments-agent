import { IconMessageCircle } from "@tabler/icons-react";
import { useActiveSageAssistantChat } from "../../hooks/useActiveSageAssistantChat";
import ShellIcon from "../product-shell/ShellIcon";

/** Reopens a live-support handover from the current Copilot conversation header. */
export default function CopilotSupportChatIndicator() {
  const { hasActiveSupportChat, isSupportChatOpen } = useActiveSageAssistantChat();

  if (!hasActiveSupportChat || isSupportChatOpen) return null;

  return (
    <button
      type="button"
      className="ask-sage__task-header-action ask-sage__support-chat-indicator"
      aria-label="Return to Sage Assistant support chat — 1 new activity"
      title="Sage Assistant"
      onClick={() => {
        window.dispatchEvent(
          new CustomEvent("sage:open-help-support", {
            detail: { view: "chat", resume: true, connectToAgent: false },
          }),
        );
      }}
    >
      <ShellIcon icon={IconMessageCircle} size={18} />
    </button>
  );
}
