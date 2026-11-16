import { useEffect, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import "./product-shell-floating-support.css";

/** Reopens an active live-support conversation after Copilot has been closed. */
export default function ProductFloatingSupportChatButton() {
  const { view } = useAskSageCopilot();
  const [hasActiveSupportChat, setHasActiveSupportChat] = useState(false);
  const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);

  useEffect(() => {
    const handleSupportOpen = (event: Event) => {
      const helpView = event instanceof CustomEvent ? event.detail?.view : undefined;
      if (helpView !== "chat") return;
      setHasActiveSupportChat(true);
      setIsSupportChatOpen(true);
    };
    const handleSupportClose = () => setIsSupportChatOpen(false);

    window.addEventListener("sage:open-help-support", handleSupportOpen);
    window.addEventListener("sage:support-chat-closed", handleSupportClose);
    window.addEventListener("sage:close-help-support", handleSupportClose);
    return () => {
      window.removeEventListener("sage:open-help-support", handleSupportOpen);
      window.removeEventListener("sage:support-chat-closed", handleSupportClose);
      window.removeEventListener("sage:close-help-support", handleSupportClose);
    };
  }, []);

  if (!hasActiveSupportChat || isSupportChatOpen || view === "chat") return null;

  return (
    <ButtonNext
      className="product-shell-floating-support"
      iconType="chat"
      iconPosition="after"
      aria-label="Return to Sage Assistant support chat — new activity"
      onClick={() => {
        window.dispatchEvent(
          new CustomEvent("sage:open-help-support", {
            detail: { view: "chat", resume: true, connectToAgent: false },
          }),
        );
      }}
    >
      Sage Assistant
    </ButtonNext>
  );
}
