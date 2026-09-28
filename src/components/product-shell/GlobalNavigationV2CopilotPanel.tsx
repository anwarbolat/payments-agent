import { IconArrowLeft } from "@tabler/icons-react";
import GlobalNavigationV2ChatsSection from "./GlobalNavigationV2ChatsSection";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2CopilotPanelProps = {
  disabled?: boolean;
  onBack: () => void;
};

/**
 * Flat-nav Copilot view — back control, title, and recent chats.
 * Shown when Ask Copilot is opened from the header; replaces primary nav + setup guide.
 */
export default function GlobalNavigationV2CopilotPanel({
  disabled = false,
  onBack,
}: GlobalNavigationV2CopilotPanelProps) {
  return (
    <div className="global-navigation-v2__client-actions global-navigation-v2__copilot-panel">
      <header className="global-navigation-v2__client-context">
        <button
          type="button"
          className="global-navigation-v2__client-context-back"
          onClick={onBack}
          disabled={disabled}
        >
          <ShellIcon icon={IconArrowLeft} size={14} />
          Back
        </button>
      </header>

      <div className="global-navigation-v2__copilot-panel-body">
        <GlobalNavigationV2ChatsSection disabled={disabled} />
      </div>
    </div>
  );
}
