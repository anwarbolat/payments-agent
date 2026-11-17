import { IconHelpCircle } from "@tabler/icons-react";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "./ShellIcon";

/** Opens the shared Copilot panel in its help-only start state. */
export default function ProductHeaderHelpSupportButton() {
  const { openHelpChat, setCopilotPresentation } = useAskSageCopilot();

  return (
    <button
      type="button"
      className="product-shell-header__icon-btn"
      aria-label="Help"
      data-compact-label="Help"
      onClick={() => {
        window.dispatchEvent(new Event("sage:close-help-support"));
        setCopilotPresentation("docked");
        openHelpChat();
      }}
    >
      <ShellIcon icon={IconHelpCircle} size={18} />
    </button>
  );
}
