import { IconSparkles } from "@tabler/icons-react";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "./ShellIcon";

export default function ProductHeaderAskCopilotButton() {
  const { view, openNewChat, closeChat, setCopilotPresentation } = useAskSageCopilot();
  const isOpen = view === "chat";

  return (
    <button
      type="button"
      className="product-shell-header__icon-btn"
      aria-label={isOpen ? "Close Copilot" : "Ask Copilot"}
      aria-pressed={isOpen}
      data-compact-label={isOpen ? "Close Copilot" : "Ask Copilot"}
      onClick={() => {
        if (isOpen) {
          closeChat();
          return;
        }
        // Dock beside the current screen; leave product nav in place.
        setCopilotPresentation("docked");
        openNewChat();
      }}
    >
      <ShellIcon icon={IconSparkles} size={18} />
    </button>
  );
}
