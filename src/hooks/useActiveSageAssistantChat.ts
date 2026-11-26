import { useEffect, useState } from "react";

/** Tracks the in-memory support session independently of the Copilot conversation. */
export function useActiveSageAssistantChat() {
  const [hasActiveSupportChat, setHasActiveSupportChat] = useState(false);
  const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);

  useEffect(() => {
    const handleSupportOpen = (event: Event) => {
      if (!(event instanceof CustomEvent) || event.detail?.view !== "chat") return;
      setHasActiveSupportChat(true);
      setIsSupportChatOpen(true);
    };
    const handleSupportClose = () => setIsSupportChatOpen(false);
    const handleSupportEnd = () => {
      setHasActiveSupportChat(false);
      setIsSupportChatOpen(false);
    };
    const handleVariantChange = (event: StorageEvent) => {
      if (event.key === "uifork-component-HelpInCopilot") handleSupportEnd();
    };

    window.addEventListener("sage:open-help-support", handleSupportOpen);
    window.addEventListener("sage:close-help-support", handleSupportClose);
    window.addEventListener("sage:support-chat-closed", handleSupportClose);
    window.addEventListener("sage:support-chat-ended", handleSupportEnd);
    window.addEventListener("storage", handleVariantChange);
    return () => {
      window.removeEventListener("sage:open-help-support", handleSupportOpen);
      window.removeEventListener("sage:close-help-support", handleSupportClose);
      window.removeEventListener("sage:support-chat-closed", handleSupportClose);
      window.removeEventListener("sage:support-chat-ended", handleSupportEnd);
      window.removeEventListener("storage", handleVariantChange);
    };
  }, []);

  return { hasActiveSupportChat, isSupportChatOpen };
}
