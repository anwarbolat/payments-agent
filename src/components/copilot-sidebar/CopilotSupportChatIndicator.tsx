import { useEffect, useState } from "react";
import { IconMessageCircle } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";

const SUPPORT_CHAT_STORAGE_KEY = "sage-prototype-active-support-chat";

function hasStoredSupportChat() {
  try {
    return window.sessionStorage.getItem(SUPPORT_CHAT_STORAGE_KEY) === "true";
  } catch {
    // PROTOTYPE: preserve the current interaction when browser storage is unavailable.
    return false;
  }
}

/** Reopens a live-support handover from the current Copilot conversation header. */
export default function CopilotSupportChatIndicator() {
  const [hasActiveSupportChat, setHasActiveSupportChat] = useState(hasStoredSupportChat);
  const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);

  useEffect(() => {
    const handleSupportOpen = (event: Event) => {
      const helpView = event instanceof CustomEvent ? event.detail?.view : undefined;
      if (helpView !== "chat") return;
      setHasActiveSupportChat(true);
      setIsSupportChatOpen(true);
      try {
        window.sessionStorage.setItem(SUPPORT_CHAT_STORAGE_KEY, "true");
      } catch {
        // PROTOTYPE: preserve the current interaction when browser storage is unavailable.
      }
    };
    const handleSupportClose = () => setIsSupportChatOpen(false);

    window.addEventListener("sage:open-help-support", handleSupportOpen);
    window.addEventListener("sage:support-chat-closed", handleSupportClose);
    return () => {
      window.removeEventListener("sage:open-help-support", handleSupportOpen);
      window.removeEventListener("sage:support-chat-closed", handleSupportClose);
    };
  }, []);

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
