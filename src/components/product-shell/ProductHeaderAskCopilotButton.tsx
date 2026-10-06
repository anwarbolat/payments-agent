import { IconSparkles } from "@tabler/icons-react";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import ShellIcon from "./ShellIcon";

export default function ProductHeaderAskCopilotButton() {
  const { copilotAppearance } = useNavigationPreferences();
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

  if (copilotAppearance === "hover-menu") return null;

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
        if (hasPersistedSession) {
          reopenChat();
          return;
        }
        openNewChat();
      }}
    >
      <ShellIcon icon={IconSparkles} size={18} />
    </button>
  );
}
