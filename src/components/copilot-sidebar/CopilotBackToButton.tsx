import { IconArrowLeft } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import "./copilot-back-to-button.css";

type CopilotBackToButtonProps = {
  onClick: () => void;
  label?: string;
};

/** Shared navigation control for returning from a Copilot-related sub-view. */
export function CopilotBackToButton({
  onClick,
  label = "Back to Copilot",
}: CopilotBackToButtonProps) {
  return (
    <button type="button" className="copilot-back-to-button" onClick={onClick}>
      <ShellIcon icon={IconArrowLeft} size={18} />
      {label}
    </button>
  );
}
