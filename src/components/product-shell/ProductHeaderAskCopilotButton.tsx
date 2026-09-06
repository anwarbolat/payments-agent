import { useNavigate } from "react-router-dom";
import { IconSparkles } from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "./ShellIcon";

export default function ProductHeaderAskCopilotButton() {
  const navigate = useNavigate();
  const { openNewChat } = useAskSageCopilot();

  const handleOpenCopilot = () => {
    openNewChat();
    navigate(PRODUCT_SHELL_ROUTES.businessFeed);
  };

  return (
    <button
      type="button"
      className="product-shell-header__icon-btn"
      aria-label="Ask Copilot"
      onClick={handleOpenCopilot}
    >
      <ShellIcon icon={IconSparkles} size={18} />
    </button>
  );
}
