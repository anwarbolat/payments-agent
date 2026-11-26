import { IconHelpCircle } from "@tabler/icons-react";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useActiveSageAssistantChat } from "../../hooks/useActiveSageAssistantChat";
import ShellIcon from "./ShellIcon";

/** Global entry to Help, or back to the active Sage Assistant support chat. */
export default function ProductHeaderHelpSupportButton() {
  const { openHelpChat, setCopilotPresentation } = useAskSageCopilot();

  const { hasActiveSupportChat, isSupportChatOpen } = useActiveSageAssistantChat();

  return (
    <button
      type="button"
      className="product-shell-header__icon-btn product-shell-header__help"
      aria-label={hasActiveSupportChat ? "Help — return to active support chat" : "Help"}
      aria-pressed={isSupportChatOpen}
      data-compact-label="Help"
      onClick={() => {
        if (hasActiveSupportChat) {
          window.dispatchEvent(new CustomEvent("sage:open-help-support", {
            detail: { view: "chat", resume: true },
          }));
          return;
        }
        window.dispatchEvent(new Event("sage:close-help-support"));
        setCopilotPresentation("docked");
        openHelpChat();
      }}
    >
      <ShellIcon icon={IconHelpCircle} size={18} />
      {hasActiveSupportChat ? (
        <span className="product-shell-header__help-badge" aria-hidden="true">1</span>
      ) : null}
    </button>
  );
}
