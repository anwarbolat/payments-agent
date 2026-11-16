import { useEffect, useState } from "react";

const SUPPORT_CHAT_STORAGE_KEY = "sage-prototype-active-support-chat";

function hasStoredSupportChat() {
  try {
    return window.sessionStorage.getItem(SUPPORT_CHAT_STORAGE_KEY) === "true";
  } catch {
    // PROTOTYPE: preserve the current interaction when browser storage is unavailable.
    return false;
  }
}

/** Tracks the prototype's active live-support handover across Copilot surfaces. */
export function useActiveSageAssistantChat() {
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

  return { hasActiveSupportChat, isSupportChatOpen };
}
