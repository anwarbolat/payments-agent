import { IconSparkles } from "@tabler/icons-react";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "./ShellIcon";

export default function ProductHeaderAskCopilotButton() {
  const { openNewChat } = useAskSageCopilot();

  return (
    <button
      type="button"
      className="product-shell-header__icon-btn"
      aria-label="Ask Copilot"
      data-compact-label="Ask Copilot"
      onClick={openNewChat}
    >
      <ShellIcon icon={IconSparkles} size={18} />
    </button>
  );
}
