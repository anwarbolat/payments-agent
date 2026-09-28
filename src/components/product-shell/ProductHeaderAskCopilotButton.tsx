import { IconSparkles } from "@tabler/icons-react";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "./ShellIcon";

export default function ProductHeaderAskCopilotButton() {
  const {
    view,
    copilotNavOpen,
    openNewChat,
    openCopilotNav,
    closeChat,
    setCopilotPresentation,
  } = useAskSageCopilot();
  const isOpen = copilotNavOpen || view === "chat";

  return (
    <button
      type="button"
      className="product-shell-header__icon-btn"
      aria-label={isOpen ? "Close Copilot" : "Ask Copilot"}
      aria-pressed={isOpen}
      data-compact-label={isOpen ? "Close Copilot" : "Ask Copilot"}
      onClick={() => {
        if (isOpen) {
          // Toggle off — close the dock and restore primary nav.
          closeChat();
          return;
        }
        // Always dock beside the current screen; switch left rail to recents.
        setCopilotPresentation("docked");
        openCopilotNav();
        openNewChat();
      }}
    >
      <ShellIcon icon={IconSparkles} size={18} />
    </button>
  );
}
